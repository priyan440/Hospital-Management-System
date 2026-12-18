package com.sphospitals.hms.controller;

import com.sphospitals.hms.model.*;
import com.sphospitals.hms.repository.*;
import com.sphospitals.hms.service.HospitalService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.Principal;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    @Value("${razorpay.key.id:rzp_test_sphospitals_sandbox}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret:sphospitals_sandbox_secret_key_2026}")
    private String razorpayKeySecret;

    @Autowired
    private PaymentTransactionRepository transactionRepository;

    @Autowired
    private BillingRecordRepository billingRecordRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private HospitalService hospitalService;

    private String hmacSha256(String data, String secret) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        SecretKeySpec secretKey = new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
        mac.init(secretKey);
        byte[] hash = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
        StringBuilder hex = new StringBuilder();
        for (byte b : hash) {
            String h = Integer.toHexString(0xff & b);
            if (h.length() == 1) hex.append('0');
            hex.append(h);
        }
        return hex.toString();
    }

    @PostMapping("/create-order")
    @PreAuthorize("hasAnyRole('PATIENT', 'CASHIER', 'RECEPTIONIST', 'ADMIN')")
    public ResponseEntity<?> createOrder(@RequestBody Map<String, Object> req, Principal principal) {
        try {
            User actor = userRepository.findByHospitalId(principal.getName())
                    .orElseThrow(() -> new RuntimeException("User not found"));

            Long billingId = req.get("billingRecordId") != null ? Long.valueOf(req.get("billingRecordId").toString()) : null;
            Long appointmentId = req.get("appointmentId") != null ? Long.valueOf(req.get("appointmentId").toString()) : null;
            String paymentType = req.getOrDefault("paymentType", billingId != null ? "INVOICE" : "CONSULTATION").toString();

            double baseAmount = 0.0;
            double taxRate = 0.0;
            String description = req.getOrDefault("description", "SP Hospitals Medical Payment").toString();
            User patient = actor;

            BillingRecord bill = null;
            Appointment app = null;

            if (billingId != null) {
                bill = billingRecordRepository.findById(billingId)
                        .orElseThrow(() -> new RuntimeException("Invoice not found"));
                if ("PAID".equalsIgnoreCase(bill.getStatus()) || transactionRepository.existsByBillingRecordAndStatus(bill, "SUCCESS")) {
                    return ResponseEntity.badRequest().body(Map.of("message", "Invoice " + bill.getInvoiceNumber() + " is already paid."));
                }
                baseAmount = bill.getTotalAmount() != null ? bill.getTotalAmount() : 0.0;
                patient = bill.getPatient();
                description = "Invoice " + bill.getInvoiceNumber() + " Payment";
            } else if (appointmentId != null) {
                app = appointmentRepository.findById(appointmentId)
                        .orElseThrow(() -> new RuntimeException("Appointment not found"));
                if ("PAID".equalsIgnoreCase(app.getPaymentStatus()) || transactionRepository.existsByAppointmentAndStatus(app, "SUCCESS")) {
                    return ResponseEntity.badRequest().body(Map.of("message", "Consultation fee for Token " + app.getTokenNumber() + " is already paid."));
                }
                baseAmount = app.getConsultationFee() != null ? app.getConsultationFee() : 500.0;
                patient = app.getPatient();
                description = "Consultation Fee - Dr. " + app.getDoctor().getFullName() + " (" + app.getTokenNumber() + ")";
            } else if (req.get("amount") != null) {
                baseAmount = Double.parseDouble(req.get("amount").toString());
            }

            if (baseAmount <= 0) {
                return ResponseEntity.badRequest().body(Map.of("message", "Payable amount must be greater than zero."));
            }

            // 5% healthcare service tax on non-consultation items if applicable
            double taxAmount = "CONSULTATION".equalsIgnoreCase(paymentType) ? 0.0 : Math.round(baseAmount * 0.05 * 100.0) / 100.0;
            double totalAmount = Math.round((baseAmount + taxAmount) * 100.0) / 100.0;

            String orderId = "order_SPH_" + System.currentTimeMillis();
            String txnId = "TXN" + (10000 + transactionRepository.count() + 1);

            PaymentTransaction tx = new PaymentTransaction();
            tx.setTransactionId(txnId);
            tx.setRazorpayOrderId(orderId);
            tx.setPatient(patient);
            tx.setBillingRecord(bill);
            tx.setAppointment(app);
            tx.setAmount(baseAmount);
            tx.setTaxAmount(taxAmount);
            tx.setTotalAmount(totalAmount);
            tx.setCurrency("INR");
            tx.setDescription(description);
            tx.setPaymentType(paymentType);
            tx.setStatus("PENDING");
            tx.setRefundStatus("NONE");
            transactionRepository.save(tx);

            boolean isSandbox = razorpayKeyId.contains("sandbox") || razorpayKeyId.isBlank();
            Map<String, Object> resp = new LinkedHashMap<>();
            resp.put("transactionId", txnId);
            resp.put("orderId", orderId);
            resp.put("amount", totalAmount);
            resp.put("amountInPaise", Math.round(totalAmount * 100));
            resp.put("baseAmount", baseAmount);
            resp.put("taxAmount", taxAmount);
            resp.put("currency", "INR");
            resp.put("keyId", razorpayKeyId);
            resp.put("sandboxMode", isSandbox);
            resp.put("description", description);
            resp.put("patientName", patient.getFullName());
            resp.put("patientId", patient.getHospitalId());
            resp.put("patientEmail", patient.getEmail() != null ? patient.getEmail() : "patient@sphospitals.com");
            resp.put("patientPhone", patient.getPhone() != null ? patient.getPhone() : "9999999999");

            // In sandbox mode, provide a signed test token helper so the checkout modal can simulate Razorpay's callback signature
            if (isSandbox) {
                String simPaymentId = "pay_SPH_" + System.currentTimeMillis();
                resp.put("sandboxPaymentId", simPaymentId);
                resp.put("sandboxSignature", hmacSha256(orderId + "|" + simPaymentId, razorpayKeySecret));
            }

            return ResponseEntity.ok(resp);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/verify")
    @PreAuthorize("hasAnyRole('PATIENT', 'CASHIER', 'RECEPTIONIST', 'ADMIN')")
    public ResponseEntity<?> verifyPayment(@RequestBody Map<String, String> req) {
        try {
            String orderId = req.get("razorpayOrderId");
            String paymentId = req.get("razorpayPaymentId");
            String signature = req.get("razorpaySignature");
            String paymentMethod = req.getOrDefault("paymentMethod", "RAZORPAY");

            if (orderId == null || paymentId == null || signature == null) {
                return ResponseEntity.badRequest().body(Map.of("message", "Missing payment verification parameters."));
            }

            PaymentTransaction tx = transactionRepository.findByRazorpayOrderId(orderId)
                    .orElseThrow(() -> new RuntimeException("Order not found: " + orderId));

            if ("SUCCESS".equalsIgnoreCase(tx.getStatus())) {
                return ResponseEntity.badRequest().body(Map.of("message", "Duplicate payment detected. Transaction already verified."));
            }

            String expectedSignature = hmacSha256(orderId + "|" + paymentId, razorpayKeySecret);
            if (!expectedSignature.equals(signature)) {
                tx.setStatus("FAILED");
                tx.setFailureReason("Signature verification failed");
                tx.setUpdatedAt(LocalDateTime.now());
                transactionRepository.save(tx);
                return ResponseEntity.status(400).body(Map.of("message", "Payment signature verification failed."));
            }

            tx.setRazorpayPaymentId(paymentId);
            tx.setRazorpaySignature(signature);
            tx.setPaymentMethod(paymentMethod);
            tx.setStatus("SUCCESS");
            tx.setUpdatedAt(LocalDateTime.now());
            transactionRepository.save(tx);

            if (tx.getBillingRecord() != null) {
                BillingRecord bill = tx.getBillingRecord();
                bill.setStatus("PAID");
                bill.setPaymentMethod(paymentMethod);
                billingRecordRepository.save(bill);
            }
            if (tx.getAppointment() != null) {
                Appointment app = tx.getAppointment();
                app.setPaymentStatus("PAID");
                app.setBillingStatus("BILLED");
                app.setRazorpayOrderId(orderId);
                app.setRazorpayPaymentId(paymentId);
                if ("PENDING".equalsIgnoreCase(app.getStatus())) {
                    app.setStatus("CONFIRMED");
                }
                appointmentRepository.save(app);
            }

            hospitalService.logUserActivity("Verified online payment " + tx.getTransactionId() + " (₹" + tx.getTotalAmount() + ") for " + tx.getPatient().getHospitalId(), "BILLING");
            hospitalService.createNotification(tx.getPatient(), "Payment Successful",
                    "Payment of ₹" + tx.getTotalAmount() + " (" + tx.getTransactionId() + ") for " + tx.getDescription() + " was verified.",
                    "PAYMENT", "/patient/bills");

            return ResponseEntity.ok(tx);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/fail")
    @PreAuthorize("hasAnyRole('PATIENT', 'CASHIER', 'RECEPTIONIST', 'ADMIN')")
    public ResponseEntity<?> markFailed(@RequestBody Map<String, String> req) {
        String orderId = req.get("razorpayOrderId");
        String reason = req.getOrDefault("reason", "Payment cancelled or declined by user");
        return transactionRepository.findByRazorpayOrderId(orderId)
                .map(tx -> {
                    if (!"SUCCESS".equalsIgnoreCase(tx.getStatus())) {
                        tx.setStatus("FAILED");
                        tx.setFailureReason(reason);
                        tx.setUpdatedAt(LocalDateTime.now());
                        transactionRepository.save(tx);
                    }
                    return ResponseEntity.ok(tx);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/webhook")
    public ResponseEntity<?> handleWebhook(@RequestHeader(value = "X-Razorpay-Signature", required = false) String sig, @RequestBody String payload) {
        try {
            if (sig == null || sig.isBlank()) {
                return ResponseEntity.status(401).body(Map.of("message", "Missing webhook signature"));
            }
            String expected = hmacSha256(payload, razorpayKeySecret);
            if (!expected.equals(sig)) {
                return ResponseEntity.status(401).body(Map.of("message", "Invalid webhook signature"));
            }
            return ResponseEntity.ok(Map.of("status", "acknowledged"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/history")
    @PreAuthorize("hasAnyRole('PATIENT', 'CASHIER', 'RECEPTIONIST', 'ADMIN')")
    public ResponseEntity<List<PaymentTransaction>> getHistory(Principal principal) {
        User actor = userRepository.findByHospitalId(principal.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
        if (actor.getRole() == Role.PATIENT) {
            return ResponseEntity.ok(transactionRepository.findByPatientOrderByCreatedAtDesc(actor));
        }
        return ResponseEntity.ok(transactionRepository.findAllByOrderByCreatedAtDesc());
    }
}

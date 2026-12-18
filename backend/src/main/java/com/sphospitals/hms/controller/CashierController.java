package com.sphospitals.hms.controller;

import com.sphospitals.hms.model.*;
import com.sphospitals.hms.repository.*;
import com.sphospitals.hms.service.HospitalService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/cashier")
@PreAuthorize("hasAnyRole('CASHIER', 'ADMIN', 'RECEPTIONIST')")
public class CashierController {

    @Autowired
    private BillingRecordRepository billingRecordRepository;

    @Autowired
    private PaymentTransactionRepository transactionRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private HospitalService hospitalService;

    @GetMapping("/dashboard")
    public ResponseEntity<?> getDashboardSummary() {
        List<BillingRecord> bills = billingRecordRepository.findAll();
        List<PaymentTransaction> txs = transactionRepository.findAllByOrderByCreatedAtDesc();

        double totalRevenue = bills.stream()
                .filter(b -> "PAID".equalsIgnoreCase(b.getStatus()))
                .mapToDouble(b -> b.getTotalAmount() != null ? b.getTotalAmount() : 0.0)
                .sum();
        double pendingAmount = bills.stream()
                .filter(b -> !"PAID".equalsIgnoreCase(b.getStatus()))
                .mapToDouble(b -> b.getTotalAmount() != null ? b.getTotalAmount() : 0.0)
                .sum();
        long pendingCount = bills.stream().filter(b -> !"PAID".equalsIgnoreCase(b.getStatus())).count();
        long paidCount = bills.stream().filter(b -> "PAID".equalsIgnoreCase(b.getStatus())).count();
        long refundCount = txs.stream().filter(t -> "REFUNDED".equalsIgnoreCase(t.getStatus())).count();

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("totalRevenue", totalRevenue);
        summary.put("pendingAmount", pendingAmount);
        summary.put("pendingInvoicesCount", pendingCount);
        summary.put("paidInvoicesCount", paidCount);
        summary.put("refundsCount", refundCount);
        summary.put("recentTransactions", txs.stream().limit(10).toList());
        return ResponseEntity.ok(summary);
    }

    @GetMapping("/invoices")
    public ResponseEntity<List<BillingRecord>> getAllInvoices() {
        return ResponseEntity.ok(billingRecordRepository.findAll());
    }

    @PostMapping("/invoices")
    public ResponseEntity<?> createInvoice(@RequestBody Map<String, Object> req) {
        try {
            String patientId = req.get("patientHospitalId").toString();
            String doctorId = req.getOrDefault("doctorHospitalId", "D101").toString();
            User patient = userRepository.findByHospitalId(patientId)
                    .orElseThrow(() -> new RuntimeException("Patient not found: " + patientId));
            User doctor = userRepository.findByHospitalId(doctorId)
                    .orElseGet(() -> userRepository.findByRole(Role.DOCTOR).stream().findFirst().orElse(patient));

            double consult = Double.parseDouble(req.getOrDefault("consultationFee", 0).toString());
            double hospital = Double.parseDouble(req.getOrDefault("hospitalCharges", 0).toString());
            double lab = Double.parseDouble(req.getOrDefault("labCharges", 0).toString());
            double medicine = Double.parseDouble(req.getOrDefault("medicineCharges", 0).toString());
            double other = Double.parseDouble(req.getOrDefault("otherCharges", 0).toString());

            BillingRecord bill = new BillingRecord();
            bill.setInvoiceNumber("INV" + (10001 + billingRecordRepository.count()));
            bill.setPatient(patient);
            bill.setDoctor(doctor);
            bill.setConsultationFee(consult);
            bill.setHospitalCharges(hospital);
            bill.setLabCharges(lab);
            bill.setMedicineCharges(medicine);
            bill.setOtherCharges(other);
            bill.setTotalAmount(consult + hospital + lab + medicine + other);
            bill.setStatus("PENDING");

            BillingRecord saved = billingRecordRepository.save(bill);
            hospitalService.logUserActivity("Generated invoice " + saved.getInvoiceNumber() + " for " + patient.getFullName(), "BILLING");
            hospitalService.createNotification(patient, "New Invoice Generated",
                    "Invoice " + saved.getInvoiceNumber() + " for ₹" + saved.getTotalAmount() + " is ready for payment.",
                    "PAYMENT", "/patient/bills");
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/invoices/{id}/collect")
    public ResponseEntity<?> collectPayment(@PathVariable Long id, @RequestBody Map<String, String> req) {
        try {
            String method = req.getOrDefault("paymentMethod", "CASH");
            BillingRecord bill = hospitalService.checkoutInvoice(id, method, req.get("signature"));

            PaymentTransaction tx = new PaymentTransaction();
            tx.setTransactionId("TXN" + (10000 + transactionRepository.count() + 1));
            tx.setPatient(bill.getPatient());
            tx.setBillingRecord(bill);
            tx.setAmount(bill.getTotalAmount());
            tx.setTaxAmount(0.0);
            tx.setTotalAmount(bill.getTotalAmount());
            tx.setCurrency("INR");
            tx.setDescription("Cashier Counter Payment - " + bill.getInvoiceNumber());
            tx.setPaymentType("INVOICE");
            tx.setPaymentMethod(method);
            tx.setStatus("SUCCESS");
            tx.setRefundStatus("NONE");
            transactionRepository.save(tx);

            return ResponseEntity.ok(bill);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/transactions")
    public ResponseEntity<List<PaymentTransaction>> getTransactions() {
        return ResponseEntity.ok(transactionRepository.findAllByOrderByCreatedAtDesc());
    }

    @PostMapping("/transactions/{transactionId}/refund")
    public ResponseEntity<?> processRefund(@PathVariable String transactionId, @RequestBody(required = false) Map<String, String> req) {
        PaymentTransaction tx = transactionRepository.findByTransactionId(transactionId)
                .orElseThrow(() -> new RuntimeException("Transaction not found"));
        if (!"SUCCESS".equalsIgnoreCase(tx.getStatus())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Only successful transactions can be refunded."));
        }
        tx.setStatus("REFUNDED");
        tx.setRefundStatus("PROCESSED");
        tx.setRefundId("RFND-" + System.currentTimeMillis());
        tx.setUpdatedAt(LocalDateTime.now());
        transactionRepository.save(tx);

        hospitalService.logUserActivity("Processed refund " + tx.getRefundId() + " for " + tx.getTransactionId(), "BILLING");
        hospitalService.createNotification(tx.getPatient(), "Refund Processed",
                "A refund of ₹" + tx.getTotalAmount() + " (" + tx.getRefundId() + ") has been processed.",
                "PAYMENT", "/patient/bills");
        return ResponseEntity.ok(tx);
    }
}

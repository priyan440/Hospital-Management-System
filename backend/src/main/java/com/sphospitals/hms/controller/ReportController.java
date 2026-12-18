package com.sphospitals.hms.controller;

import com.sphospitals.hms.model.Appointment;
import com.sphospitals.hms.model.BillingRecord;
import com.sphospitals.hms.model.HospitalSetting;
import com.sphospitals.hms.model.LabRequest;
import com.sphospitals.hms.model.PaymentTransaction;
import com.sphospitals.hms.repository.AppointmentRepository;
import com.sphospitals.hms.repository.BillingRecordRepository;
import com.sphospitals.hms.repository.LabRequestRepository;
import com.sphospitals.hms.repository.PaymentTransactionRepository;
import com.sphospitals.hms.service.HospitalService;
import com.sphospitals.hms.util.PdfGenerator;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/public/reports")
public class ReportController {

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private LabRequestRepository labRequestRepository;

    @Autowired
    private BillingRecordRepository billingRecordRepository;

    @Autowired
    private PaymentTransactionRepository paymentTransactionRepository;

    @Autowired
    private HospitalService hospitalService;

    @GetMapping("/prescription/{appId}")
    public ResponseEntity<byte[]> downloadPrescription(@PathVariable Long appId) {
        Appointment app = appointmentRepository.findById(appId)
                .orElseThrow(() -> new RuntimeException("Prescription not found"));
        HospitalSetting setting = hospitalService.getHospitalSetting();

        byte[] pdfBytes = PdfGenerator.generatePrescriptionPdf(app, setting);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=prescription_" + app.getPatient().getHospitalId() + "_" + appId + ".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdfBytes);
    }

    @GetMapping("/lab/{labId}")
    public ResponseEntity<byte[]> downloadLabReport(@PathVariable Long labId) {
        LabRequest req = labRequestRepository.findById(labId)
                .orElseThrow(() -> new RuntimeException("Lab Request not found"));
        HospitalSetting setting = hospitalService.getHospitalSetting();

        byte[] pdfBytes = PdfGenerator.generateLabReportPdf(req, setting);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=labreport_" + req.getPatient().getHospitalId() + "_" + labId + ".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdfBytes);
    }

    @GetMapping("/invoice/{billId}")
    public ResponseEntity<byte[]> downloadInvoice(@PathVariable Long billId) {
        BillingRecord bill = billingRecordRepository.findById(billId)
                .orElseThrow(() -> new RuntimeException("Invoice not found"));
        HospitalSetting setting = hospitalService.getHospitalSetting();

        byte[] pdfBytes = PdfGenerator.generateBillingInvoicePdf(bill, setting);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=invoice_" + bill.getInvoiceNumber() + ".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdfBytes);
    }

    @GetMapping("/appointment/{appId}")
    public ResponseEntity<byte[]> downloadAppointmentConfirmation(@PathVariable Long appId) {
        Appointment app = appointmentRepository.findById(appId)
                .orElseThrow(() -> new RuntimeException("Appointment not found"));
        HospitalSetting setting = hospitalService.getHospitalSetting();

        byte[] pdfBytes = PdfGenerator.generateAppointmentConfirmationPdf(app, setting);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=appointment_" + app.getPatient().getHospitalId() + "_" + appId + ".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdfBytes);
    }

    @GetMapping("/medical-certificate/{appId}")
    public ResponseEntity<byte[]> downloadMedicalCertificate(@PathVariable Long appId) {
        Appointment app = appointmentRepository.findById(appId)
                .orElseThrow(() -> new RuntimeException("Appointment not found"));
        HospitalSetting setting = hospitalService.getHospitalSetting();

        byte[] pdfBytes = PdfGenerator.generateMedicalCertificatePdf(app, setting);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=medical_certificate_" + app.getPatient().getHospitalId() + "_" + appId + ".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdfBytes);
    }

    @GetMapping("/referral/{appId}")
    public ResponseEntity<byte[]> downloadReferralLetter(@PathVariable Long appId) {
        Appointment app = appointmentRepository.findById(appId)
                .orElseThrow(() -> new RuntimeException("Appointment not found"));
        HospitalSetting setting = hospitalService.getHospitalSetting();

        byte[] pdfBytes = PdfGenerator.generateReferralLetterPdf(app, setting);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=referral_letter_" + app.getPatient().getHospitalId() + "_" + appId + ".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdfBytes);
    }

    @GetMapping("/discharge/{appId}")
    public ResponseEntity<byte[]> downloadDischargeSummary(@PathVariable Long appId) {
        Appointment app = appointmentRepository.findById(appId)
                .orElseThrow(() -> new RuntimeException("Appointment not found"));
        HospitalSetting setting = hospitalService.getHospitalSetting();

        byte[] pdfBytes = PdfGenerator.generateDischargeSummaryPdf(app, setting);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=discharge_summary_" + app.getPatient().getHospitalId() + "_" + appId + ".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdfBytes);
    }

    @GetMapping("/receipt/{transactionId}")
    public ResponseEntity<byte[]> downloadPaymentReceipt(@PathVariable String transactionId) {
        PaymentTransaction tx = paymentTransactionRepository.findByTransactionId(transactionId)
                .orElseThrow(() -> new RuntimeException("Transaction not found: " + transactionId));
        HospitalSetting setting = hospitalService.getHospitalSetting();

        try (java.io.ByteArrayOutputStream out = new java.io.ByteArrayOutputStream()) {
            com.lowagie.text.Document doc = new com.lowagie.text.Document(com.lowagie.text.PageSize.A4, 40, 40, 40, 40);
            com.lowagie.text.pdf.PdfWriter.getInstance(doc, out);
            doc.open();

            com.lowagie.text.Font titleFont = new com.lowagie.text.Font(com.lowagie.text.Font.HELVETICA, 18, com.lowagie.text.Font.BOLD, new java.awt.Color(10, 77, 140));
            com.lowagie.text.Font subFont = new com.lowagie.text.Font(com.lowagie.text.Font.HELVETICA, 10, com.lowagie.text.Font.NORMAL, java.awt.Color.DARK_GRAY);
            com.lowagie.text.Font boldFont = new com.lowagie.text.Font(com.lowagie.text.Font.HELVETICA, 11, com.lowagie.text.Font.BOLD);
            com.lowagie.text.Font normFont = new com.lowagie.text.Font(com.lowagie.text.Font.HELVETICA, 11, com.lowagie.text.Font.NORMAL);

            String hospName = (setting != null && setting.getHospitalName() != null) ? setting.getHospitalName() : "SP HOSPITALS";
            doc.add(new com.lowagie.text.Paragraph(hospName, titleFont));
            doc.add(new com.lowagie.text.Paragraph("Official Payment Receipt", subFont));
            doc.add(new com.lowagie.text.Paragraph("----------------------------------------------------------------------------------------------------", subFont));
            doc.add(new com.lowagie.text.Paragraph(" "));

            com.lowagie.text.pdf.PdfPTable table = new com.lowagie.text.pdf.PdfPTable(2);
            table.setWidthPercentage(100);
            table.setSpacingBefore(10);

            String[][] rows = {
                {"Transaction ID", tx.getTransactionId()},
                {"Razorpay Order ID", tx.getRazorpayOrderId() != null ? tx.getRazorpayOrderId() : "Counter"},
                {"Razorpay Payment ID", tx.getRazorpayPaymentId() != null ? tx.getRazorpayPaymentId() : "N/A"},
                {"Patient Name", tx.getPatient().getFullName()},
                {"Patient Hospital ID", tx.getPatient().getHospitalId()},
                {"Description", tx.getDescription() != null ? tx.getDescription() : "Medical Services"},
                {"Payment Method", tx.getPaymentMethod() != null ? tx.getPaymentMethod() : "Online"},
                {"Status", tx.getStatus()},
                {"Base Amount", String.format("INR %.2f", tx.getAmount() != null ? tx.getAmount() : 0.0)},
                {"Taxes", String.format("INR %.2f", tx.getTaxAmount() != null ? tx.getTaxAmount() : 0.0)},
                {"Total Paid", String.format("INR %.2f", tx.getTotalAmount() != null ? tx.getTotalAmount() : 0.0)},
                {"Date", tx.getCreatedAt() != null ? tx.getCreatedAt().toString() : ""}
            };
            for (String[] row : rows) {
                com.lowagie.text.pdf.PdfPCell c1 = new com.lowagie.text.pdf.PdfPCell(new com.lowagie.text.Phrase(row[0], boldFont));
                com.lowagie.text.pdf.PdfPCell c2 = new com.lowagie.text.pdf.PdfPCell(new com.lowagie.text.Phrase(row[1], normFont));
                c1.setPadding(8);
                c2.setPadding(8);
                table.addCell(c1);
                table.addCell(c2);
            }
            doc.add(table);
            doc.add(new com.lowagie.text.Paragraph(" "));
            doc.add(new com.lowagie.text.Paragraph("Thank you for choosing " + hospName + ". This is a computer-generated receipt.", subFont));
            doc.close();

            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=receipt_" + tx.getTransactionId() + ".pdf")
                    .contentType(MediaType.APPLICATION_PDF)
                    .body(out.toByteArray());
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate receipt PDF", e);
        }
    }
}

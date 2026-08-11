package com.sphospitals.hms.controller;

import com.sphospitals.hms.model.Appointment;
import com.sphospitals.hms.model.BillingRecord;
import com.sphospitals.hms.model.HospitalSetting;
import com.sphospitals.hms.model.LabRequest;
import com.sphospitals.hms.repository.AppointmentRepository;
import com.sphospitals.hms.repository.BillingRecordRepository;
import com.sphospitals.hms.repository.LabRequestRepository;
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
}

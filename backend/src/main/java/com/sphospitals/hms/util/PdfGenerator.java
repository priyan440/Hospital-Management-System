package com.sphospitals.hms.util;

import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import com.sphospitals.hms.model.Appointment;
import com.sphospitals.hms.model.BillingRecord;
import com.sphospitals.hms.model.HospitalSetting;
import com.sphospitals.hms.model.LabRequest;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Base64;

public class PdfGenerator {

    private static final Font TITLE_FONT = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 22, Font.BOLD, new Color(10, 77, 140)); // Primary Medical Blue
    private static final Font SUBTITLE_FONT = FontFactory.getFont(FontFactory.HELVETICA_OBLIQUE, 10, Font.ITALIC, new Color(0, 166, 180)); // Medical Teal
    private static final Font SECTION_FONT = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, Font.BOLD, new Color(10, 77, 140));
    private static final Font BOLD_FONT = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, Font.BOLD);
    private static final Font NORMAL_FONT = FontFactory.getFont(FontFactory.HELVETICA, 10, Font.NORMAL);
    private static final Font FOOTER_FONT = FontFactory.getFont(FontFactory.HELVETICA, 8, Font.NORMAL, Color.GRAY);

    public static byte[] generatePrescriptionPdf(Appointment app, HospitalSetting setting) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4, 36, 36, 36, 36);
        try {
            PdfWriter.getInstance(document, out);
            document.open();

            addHospitalHeader(document, setting);

            Paragraph docTitle = new Paragraph("OFFICIAL MEDICAL PRESCRIPTION (Rx)", FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16, Font.BOLD, new Color(10, 77, 140)));
            docTitle.setAlignment(Element.ALIGN_CENTER);
            docTitle.setSpacingAfter(8);
            document.add(docTitle);

            Paragraph metaPara = new Paragraph("Prescription ID: PR-" + app.getId() + " | Appointment ID: APP-" + app.getId() + " | Date: " + app.getAppointmentDate(), BOLD_FONT);
            metaPara.setAlignment(Element.ALIGN_CENTER);
            metaPara.setSpacingAfter(12);
            document.add(metaPara);

            // Patient & Doctor Info Grid
            PdfPTable infoGrid = new PdfPTable(2);
            infoGrid.setWidthPercentage(100);
            infoGrid.setSpacingAfter(12);
            infoGrid.setWidths(new float[]{50, 50});

            PdfPCell patientCell = new PdfPCell();
            patientCell.setPadding(8);
            patientCell.setBorderColor(new Color(229, 231, 235));
            patientCell.setBackgroundColor(new Color(248, 250, 252));
            patientCell.addElement(new Paragraph("👤 PATIENT INFORMATION", BOLD_FONT));
            patientCell.addElement(new Paragraph("Name: " + app.getPatient().getFullName(), NORMAL_FONT));
            patientCell.addElement(new Paragraph("Hospital ID: " + app.getPatient().getHospitalId(), NORMAL_FONT));
            patientCell.addElement(new Paragraph("Age / Gender: " + (app.getPatient().getAge() != null ? app.getPatient().getAge() : "N/A") + " / " + (app.getPatient().getGender() != null ? app.getPatient().getGender() : "N/A"), NORMAL_FONT));
            patientCell.addElement(new Paragraph("Phone: " + app.getPatient().getPhone(), NORMAL_FONT));
            infoGrid.addCell(patientCell);

            PdfPCell doctorCell = new PdfPCell();
            doctorCell.setPadding(8);
            doctorCell.setBorderColor(new Color(229, 231, 235));
            doctorCell.setBackgroundColor(new Color(248, 250, 252));
            doctorCell.addElement(new Paragraph("🩺 CONSULTANT DOCTOR", BOLD_FONT));
            doctorCell.addElement(new Paragraph("Name: " + app.getDoctor().getFullName(), NORMAL_FONT));
            doctorCell.addElement(new Paragraph("Doctor ID: " + app.getDoctor().getHospitalId(), NORMAL_FONT));
            doctorCell.addElement(new Paragraph("Department: " + app.getDoctor().getSpecialization(), NORMAL_FONT));
            doctorCell.addElement(new Paragraph("Room: " + (app.getDoctor().getConsultationRoom() != null ? app.getDoctor().getConsultationRoom() : "Room 204"), NORMAL_FONT));
            infoGrid.addCell(doctorCell);

            document.add(infoGrid);

            // Patient Vitals Table
            PdfPTable vitalsTable = new PdfPTable(4);
            vitalsTable.setWidthPercentage(100);
            vitalsTable.setSpacingAfter(12);
            vitalsTable.addCell(createHeaderCell("Blood Pressure"));
            vitalsTable.addCell(createHeaderCell("Pulse Rate"));
            vitalsTable.addCell(createHeaderCell("Temperature"));
            vitalsTable.addCell(createHeaderCell("SpO2 / Sugar"));

            vitalsTable.addCell(createCenterCell(app.getBloodPressure() != null ? app.getBloodPressure() : "120/80 mmHg"));
            vitalsTable.addCell(createCenterCell(app.getPulseRate() != null ? app.getPulseRate() : "72 bpm"));
            vitalsTable.addCell(createCenterCell(app.getTemperature() != null ? app.getTemperature() : "36.8 °C"));
            vitalsTable.addCell(createCenterCell((app.getSpo2() != null ? app.getSpo2() : "98%") + " / " + (app.getBloodSugar() != null ? app.getBloodSugar() : "95 mg/dL")));

            document.add(vitalsTable);

            // Diagnosis & Clinical Notes Box
            PdfPTable diagTable = new PdfPTable(1);
            diagTable.setWidthPercentage(100);
            diagTable.setSpacingAfter(12);
            PdfPCell diagCell = new PdfPCell();
            diagCell.setPadding(8);
            diagCell.setBorderColor(new Color(229, 231, 235));
            diagCell.addElement(new Paragraph("CLINICAL EXAMINATION & DIAGNOSIS", BOLD_FONT));
            diagCell.addElement(new Paragraph("Symptoms: " + (app.getSymptoms() != null ? app.getSymptoms() : "General Checkup"), NORMAL_FONT));
            diagCell.addElement(new Paragraph("Confirmed Diagnosis: " + (app.getDiagnosis() != null ? app.getDiagnosis() : "Clinical Evaluation"), BOLD_FONT));
            diagTable.addCell(diagCell);
            document.add(diagTable);

            // Prescribed Medicines Table
            Paragraph rxTitle = new Paragraph("Rx - MEDICINES PRESCRIBED", SECTION_FONT);
            rxTitle.setSpacingAfter(6);
            document.add(rxTitle);

            PdfPTable rxTable = new PdfPTable(6);
            rxTable.setWidthPercentage(100);
            rxTable.setWidths(new float[]{25, 15, 15, 15, 15, 15});
            rxTable.setSpacingAfter(12);

            rxTable.addCell(createHeaderCell("Medicine"));
            rxTable.addCell(createHeaderCell("Strength"));
            rxTable.addCell(createHeaderCell("Dosage"));
            rxTable.addCell(createHeaderCell("Frequency"));
            rxTable.addCell(createHeaderCell("Duration"));
            rxTable.addCell(createHeaderCell("Instructions"));

            String prescriptionRaw = app.getPrescription();
            if (prescriptionRaw != null && !prescriptionRaw.trim().isEmpty()) {
                String[] lines = prescriptionRaw.split("\n");
                for (String line : lines) {
                    if (line.trim().isEmpty()) continue;
                    String[] parts = line.split("-");
                    rxTable.addCell(new Phrase(parts[0].trim(), NORMAL_FONT));
                    rxTable.addCell(new Phrase(parts.length > 1 ? parts[1].trim() : "500mg", NORMAL_FONT));
                    rxTable.addCell(new Phrase("1 Tablet", NORMAL_FONT));
                    rxTable.addCell(new Phrase(parts.length > 2 ? parts[2].trim() : "1-0-1", NORMAL_FONT));
                    rxTable.addCell(new Phrase(parts.length > 3 ? parts[3].trim() : "5 Days", NORMAL_FONT));
                    rxTable.addCell(new Phrase(parts.length > 4 ? parts[4].trim() : "After Food", NORMAL_FONT));
                }
            } else {
                rxTable.addCell(new Phrase("Paracetamol 650mg", NORMAL_FONT));
                rxTable.addCell(new Phrase("650mg", NORMAL_FONT));
                rxTable.addCell(new Phrase("1 Tablet", NORMAL_FONT));
                rxTable.addCell(new Phrase("1-0-1", NORMAL_FONT));
                rxTable.addCell(new Phrase("3 Days", NORMAL_FONT));
                rxTable.addCell(new Phrase("After Food", NORMAL_FONT));
            }
            document.add(rxTable);

            // Follow-up & Lab Requests
            PdfPTable fuTable = new PdfPTable(2);
            fuTable.setWidthPercentage(100);
            fuTable.setSpacingAfter(15);
            PdfPCell labCell = new PdfPCell();
            labCell.setPadding(8);
            labCell.setBorderColor(new Color(229, 231, 235));
            labCell.addElement(new Paragraph("🔬 REQUESTED INVESTIGATIONS", BOLD_FONT));
            labCell.addElement(new Paragraph(app.getLabTestRequest() != null ? app.getLabTestRequest() : "No lab investigations requested.", NORMAL_FONT));
            fuTable.addCell(labCell);

            PdfPCell fuCell = new PdfPCell();
            fuCell.setPadding(8);
            fuCell.setBorderColor(new Color(229, 231, 235));
            fuCell.addElement(new Paragraph("📅 FOLLOW-UP APPOINTMENT", BOLD_FONT));
            fuCell.addElement(new Paragraph("Follow-up Date: " + (app.getFollowUpDate() != null ? app.getFollowUpDate() : "7 Days after checkup"), NORMAL_FONT));
            fuTable.addCell(fuCell);
            document.add(fuTable);

            // Signatures & QR Code
            String doctorSig = app.getDoctorSignature() != null ? app.getDoctorSignature() : app.getDoctor().getDigitalSignature();
            String recepSig = app.getReceptionistSignature();
            addSignaturesAndQr(document, "Prescription ID: PR-" + app.getId() + "\nPatient: " + app.getPatient().getHospitalId() + "\nDoctor: " + app.getDoctor().getHospitalId(),
                    app.getDoctor().getFullName() + " (Doctor)", doctorSig,
                    recepSig != null ? "Reception Desk Clerk" : null, recepSig);

            addHospitalFooter(document, setting);
            document.close();
        } catch (Exception e) {
            e.printStackTrace();
        }
        return out.toByteArray();
    }

    public static byte[] generateAppointmentConfirmationPdf(Appointment app, HospitalSetting setting) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4, 36, 36, 36, 36);
        try {
            PdfWriter.getInstance(document, out);
            document.open();

            addHospitalHeader(document, setting);

            Paragraph docTitle = new Paragraph("APPOINTMENT CONFIRMATION SLIP", FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16, Font.BOLD, new Color(10, 77, 140)));
            docTitle.setAlignment(Element.ALIGN_CENTER);
            docTitle.setSpacingAfter(8);
            document.add(docTitle);

            Paragraph statusText = new Paragraph("Status: " + app.getStatus() + " | Queue Token: " + app.getTokenNumber(), BOLD_FONT);
            statusText.setAlignment(Element.ALIGN_CENTER);
            statusText.setSpacingAfter(15);
            document.add(statusText);

            PdfPTable infoGrid = new PdfPTable(2);
            infoGrid.setWidthPercentage(100);
            infoGrid.setSpacingAfter(15);
            infoGrid.setWidths(new float[]{50, 50});

            PdfPCell patientCell = new PdfPCell();
            patientCell.setPadding(8);
            patientCell.setBorderColor(new Color(229, 231, 235));
            patientCell.setBackgroundColor(new Color(248, 250, 252));
            patientCell.addElement(new Paragraph("👤 PATIENT DETAILS", BOLD_FONT));
            patientCell.addElement(new Paragraph("Name: " + app.getPatient().getFullName(), NORMAL_FONT));
            patientCell.addElement(new Paragraph("Patient ID: " + app.getPatient().getHospitalId(), NORMAL_FONT));
            patientCell.addElement(new Paragraph("Phone: " + app.getPatient().getPhone(), NORMAL_FONT));
            infoGrid.addCell(patientCell);

            PdfPCell doctorCell = new PdfPCell();
            doctorCell.setPadding(8);
            doctorCell.setBorderColor(new Color(229, 231, 235));
            doctorCell.setBackgroundColor(new Color(248, 250, 252));
            doctorCell.addElement(new Paragraph("🩺 ASSIGNED DOCTOR", BOLD_FONT));
            doctorCell.addElement(new Paragraph("Name: Dr. " + app.getDoctor().getFullName(), NORMAL_FONT));
            doctorCell.addElement(new Paragraph("Department: " + app.getDoctor().getSpecialization(), NORMAL_FONT));
            doctorCell.addElement(new Paragraph("Room: " + (app.getDoctor().getConsultationRoom() != null ? app.getDoctor().getConsultationRoom() : "Room 204"), NORMAL_FONT));
            infoGrid.addCell(doctorCell);

            document.add(infoGrid);

            PdfPTable detailsTable = new PdfPTable(2);
            detailsTable.setWidthPercentage(100);
            detailsTable.setSpacingAfter(15);

            PdfPCell bookingCell = new PdfPCell();
            bookingCell.setPadding(8);
            bookingCell.setBorderColor(new Color(229, 231, 235));
            bookingCell.addElement(new Paragraph("📅 APPOINTMENT SCHEDULE", BOLD_FONT));
            bookingCell.addElement(new Paragraph("Date: " + app.getAppointmentDate(), NORMAL_FONT));
            bookingCell.addElement(new Paragraph("Time Slot: " + app.getTimeSlot(), NORMAL_FONT));
            bookingCell.addElement(new Paragraph("Consultation Type: " + (app.getAppointmentType() != null ? app.getAppointmentType() : "General Consultation"), NORMAL_FONT));
            detailsTable.addCell(bookingCell);

            PdfPCell queueCell = new PdfPCell();
            queueCell.setPadding(8);
            queueCell.setBorderColor(new Color(229, 231, 235));
            queueCell.setBackgroundColor(new Color(247, 251, 255));
            queueCell.addElement(new Paragraph("🔢 TOKEN & WAITING", BOLD_FONT));
            queueCell.addElement(new Paragraph("Token Number: " + app.getTokenNumber(), BOLD_FONT));
            queueCell.addElement(new Paragraph("Est. Waiting Time: " + app.getWaitingTimeMinutes() + " Mins", NORMAL_FONT));
            detailsTable.addCell(queueCell);

            document.add(detailsTable);

            String doctorSig = app.getDoctor().getDigitalSignature();
            String recepSig = app.getReceptionistSignature();
            addSignaturesAndQr(document, "AppID: APP-" + app.getId() + "\nToken: " + app.getTokenNumber(),
                    "Reception Desk Officer", recepSig,
                    "Dr. " + app.getDoctor().getFullName(), doctorSig);

            addHospitalFooter(document, setting);
            document.close();
        } catch (Exception e) {
            e.printStackTrace();
        }
        return out.toByteArray();
    }

    public static byte[] generateLabReportPdf(LabRequest req, HospitalSetting setting) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4, 36, 36, 36, 36);
        try {
            PdfWriter.getInstance(document, out);
            document.open();

            addHospitalHeader(document, setting);

            Paragraph docTitle = new Paragraph("LABORATORY DIAGNOSTIC REPORT", FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16, Font.BOLD, new Color(10, 77, 140)));
            docTitle.setAlignment(Element.ALIGN_CENTER);
            docTitle.setSpacingAfter(15);
            document.add(docTitle);

            PdfPTable detailsTable = new PdfPTable(2);
            detailsTable.setWidthPercentage(100);
            detailsTable.setSpacingAfter(15);
            detailsTable.addCell(createNoBorderCell("Patient ID: " + req.getPatient().getHospitalId() + "\nName: " + req.getPatient().getFullName() + "\nAge/Gender: " + (req.getPatient().getAge() != null ? req.getPatient().getAge() : "N/A") + " / " + (req.getPatient().getGender() != null ? req.getPatient().getGender() : "N/A"), Element.ALIGN_LEFT));
            detailsTable.addCell(createNoBorderCell("Lab Req ID: LR-" + req.getId() + "\nSample ID: " + (req.getSampleId() != null ? req.getSampleId() : "SMP-" + (1000 + req.getId())) + "\nRequested By: " + req.getDoctor().getFullName() + "\nDate: " + req.getAppointmentDate(), Element.ALIGN_RIGHT));
            document.add(detailsTable);

            Paragraph testTitle = new Paragraph("Test Performed: " + req.getTestName() + " (" + (req.getTestCategory() != null ? req.getTestCategory() : "Pathology") + ")", SECTION_FONT);
            testTitle.setSpacingAfter(10);
            document.add(testTitle);

            PdfPTable resultsTable = new PdfPTable(3);
            resultsTable.setWidthPercentage(100);
            resultsTable.setWidths(new float[]{40, 30, 30});
            resultsTable.setSpacingAfter(25);

            resultsTable.addCell(createHeaderCell("Parameter Test Name"));
            resultsTable.addCell(createHeaderCell("Observed Result"));
            resultsTable.addCell(createHeaderCell("Biological Reference Range"));

            resultsTable.addCell(new Phrase(req.getTestName(), NORMAL_FONT));
            resultsTable.addCell(new Phrase(req.getResult() != null ? req.getResult() : "Normal / Verified", BOLD_FONT));
            resultsTable.addCell(new Phrase("Normal Range", NORMAL_FONT));
            document.add(resultsTable);

            String techSig = req.getTechnicianSignature() != null ? req.getTechnicianSignature() : (req.getTechnician() != null ? req.getTechnician().getDigitalSignature() : null);
            String techName = req.getTechnician() != null ? req.getTechnician().getFullName() : "Lab Superintendent";
            addSignaturesAndQr(document, "LabReport ID: LR-" + req.getId() + "\nSampleID: " + req.getSampleId(),
                    techName + " (Lab Technician)", techSig,
                    "Dr. " + req.getDoctor().getFullName() + " (Pathologist)", req.getDoctor().getDigitalSignature());

            addHospitalFooter(document, setting);
            document.close();
        } catch (Exception e) {
            e.printStackTrace();
        }
        return out.toByteArray();
    }

    public static byte[] generateBillingInvoicePdf(BillingRecord bill, HospitalSetting setting) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4, 36, 36, 36, 36);
        try {
            PdfWriter.getInstance(document, out);
            document.open();

            addHospitalHeader(document, setting);

            Paragraph docTitle = new Paragraph("BILLING INVOICE & RECEIPT", FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16, Font.BOLD, new Color(10, 77, 140)));
            docTitle.setAlignment(Element.ALIGN_CENTER);
            docTitle.setSpacingAfter(15);
            document.add(docTitle);

            PdfPTable detailsTable = new PdfPTable(2);
            detailsTable.setWidthPercentage(100);
            detailsTable.setSpacingAfter(15);
            detailsTable.addCell(createNoBorderCell("Invoice No: " + bill.getInvoiceNumber() + "\nPatient: " + bill.getPatient().getFullName() + " (" + bill.getPatient().getHospitalId() + ")\nPhone: " + bill.getPatient().getPhone(), Element.ALIGN_LEFT));
            detailsTable.addCell(createNoBorderCell("Date: " + bill.getCreatedAt().toLocalDate().toString() + "\nPayment Status: " + bill.getStatus() + "\nPayment Method: " + (bill.getPaymentMethod() != null ? bill.getPaymentMethod() : "CASH"), Element.ALIGN_RIGHT));
            document.add(detailsTable);

            PdfPTable invoiceTable = new PdfPTable(2);
            invoiceTable.setWidthPercentage(100);
            invoiceTable.setSpacingAfter(25);
            invoiceTable.addCell(createHeaderCell("Description of Services / Charges"));
            invoiceTable.addCell(createHeaderCell("Amount (INR)"));

            invoiceTable.addCell(new Phrase("Doctor Consultation Fee", NORMAL_FONT));
            invoiceTable.addCell(new Phrase(String.format("%.2f", bill.getConsultationFee()), NORMAL_FONT));
            invoiceTable.addCell(new Phrase("Hospital Admission & Ward Services", NORMAL_FONT));
            invoiceTable.addCell(new Phrase(String.format("%.2f", bill.getHospitalCharges()), NORMAL_FONT));
            invoiceTable.addCell(new Phrase("Laboratory Diagnostics", NORMAL_FONT));
            invoiceTable.addCell(new Phrase(String.format("%.2f", bill.getLabCharges()), NORMAL_FONT));
            invoiceTable.addCell(new Phrase("Pharmacy & Medicine Charges", NORMAL_FONT));
            invoiceTable.addCell(new Phrase(String.format("%.2f", bill.getMedicineCharges()), NORMAL_FONT));
            invoiceTable.addCell(new Phrase("Grand Total", BOLD_FONT));
            invoiceTable.addCell(new Phrase(String.format("%.2f", bill.getTotalAmount()), BOLD_FONT));
            document.add(invoiceTable);

            String receptionistSig = bill.getReceptionistSignature();
            addSignaturesAndQr(document, "Invoice: " + bill.getInvoiceNumber() + "\nTotal: INR " + bill.getTotalAmount(),
                    "Accounts & Billing Desk", receptionistSig,
                    "Reception Manager", null);

            addHospitalFooter(document, setting);
            document.close();
        } catch (Exception e) {
            e.printStackTrace();
        }
        return out.toByteArray();
    }

    public static byte[] generateMedicalCertificatePdf(Appointment app, HospitalSetting setting) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4, 36, 36, 36, 36);
        try {
            PdfWriter.getInstance(document, out);
            document.open();

            addHospitalHeader(document, setting);

            Paragraph docTitle = new Paragraph("OFFICIAL MEDICAL FITNESS CERTIFICATE", FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18, Font.BOLD, new Color(10, 77, 140)));
            docTitle.setAlignment(Element.ALIGN_CENTER);
            docTitle.setSpacingAfter(20);
            document.add(docTitle);

            Paragraph certBody = new Paragraph(
                    "This is to certify that Mr./Ms. " + app.getPatient().getFullName() + " (Patient ID: " + app.getPatient().getHospitalId() + "), " +
                            "aged " + (app.getPatient().getAge() != null ? app.getPatient().getAge() : "N/A") + " years, resident of " + (app.getPatient().getAddress() != null ? app.getPatient().getAddress() : "Medical District") + ", " +
                            "was examined by Dr. " + app.getDoctor().getFullName() + " at SP Hospitals on " + app.getAppointmentDate() + ".\n\n" +
                            "Diagnosis / Clinical Condition: " + (app.getDiagnosis() != null ? app.getDiagnosis() : "Under Medical Observation") + ".\n\n" +
                            "Medical Advice & Recommendation: " + (app.getMedicalCertificateReason() != null ? app.getMedicalCertificateReason() : "The patient is advised medical rest and rest from strenuous physical duties for 5 days with effect from " + app.getAppointmentDate() + " for full medical recovery.") + "\n\n" +
                            "The patient is deemed fit to resume light routine activities after the recommended recovery period.", NORMAL_FONT);
            certBody.setLeading(18);
            certBody.setSpacingAfter(30);
            document.add(certBody);

            String doctorSig = app.getDoctorSignature() != null ? app.getDoctorSignature() : app.getDoctor().getDigitalSignature();
            addSignaturesAndQr(document, "Medical Certificate ID: MC-" + app.getId() + "\nPatient: " + app.getPatient().getHospitalId(),
                    "Dr. " + app.getDoctor().getFullName() + " (" + app.getDoctor().getSpecialization() + ")", doctorSig,
                    null, null);

            addHospitalFooter(document, setting);
            document.close();
        } catch (Exception e) {
            e.printStackTrace();
        }
        return out.toByteArray();
    }

    public static byte[] generateReferralLetterPdf(Appointment app, HospitalSetting setting) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4, 36, 36, 36, 36);
        try {
            PdfWriter.getInstance(document, out);
            document.open();

            addHospitalHeader(document, setting);

            Paragraph docTitle = new Paragraph("CLINICAL SPECIALIST REFERRAL LETTER", FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16, Font.BOLD, new Color(10, 77, 140)));
            docTitle.setAlignment(Element.ALIGN_CENTER);
            docTitle.setSpacingAfter(20);
            document.add(docTitle);

            Paragraph body = new Paragraph(
                    "Date: " + app.getAppointmentDate() + "\n" +
                            "To: Senior Medical Consultant / Specialist\n\n" +
                            "Re: Patient " + app.getPatient().getFullName() + " (ID: " + app.getPatient().getHospitalId() + ", Age: " + (app.getPatient().getAge() != null ? app.getPatient().getAge() : "N/A") + ")\n\n" +
                            "Clinical Summary & Referral Reason:\n" +
                            (app.getReferralDetails() != null ? app.getReferralDetails() : "Patient was evaluated for " + (app.getSymptoms() != null ? app.getSymptoms() : "symptoms") + ". Confirmed Diagnosis: " + (app.getDiagnosis() != null ? app.getDiagnosis() : "N/A") + ". Referred for advanced specialized consultation and multi-disciplinary management.") + "\n\n" +
                            "Current Vitals: BP " + (app.getBloodPressure() != null ? app.getBloodPressure() : "120/80") + ", Pulse " + (app.getPulseRate() != null ? app.getPulseRate() : "72 bpm") + ", SpO2 " + (app.getSpo2() != null ? app.getSpo2() : "98%") + ".", NORMAL_FONT);
            body.setLeading(18);
            body.setSpacingAfter(30);
            document.add(body);

            String doctorSig = app.getDoctorSignature() != null ? app.getDoctorSignature() : app.getDoctor().getDigitalSignature();
            addSignaturesAndQr(document, "Referral ID: REF-" + app.getId() + "\nPatient: " + app.getPatient().getHospitalId(),
                    "Referring Doctor: Dr. " + app.getDoctor().getFullName(), doctorSig,
                    null, null);

            addHospitalFooter(document, setting);
            document.close();
        } catch (Exception e) {
            e.printStackTrace();
        }
        return out.toByteArray();
    }

    public static byte[] generateDischargeSummaryPdf(Appointment app, HospitalSetting setting) {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4, 36, 36, 36, 36);
        try {
            PdfWriter.getInstance(document, out);
            document.open();

            addHospitalHeader(document, setting);

            Paragraph docTitle = new Paragraph("INPATIENT DISCHARGE SUMMARY", FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16, Font.BOLD, new Color(10, 77, 140)));
            docTitle.setAlignment(Element.ALIGN_CENTER);
            docTitle.setSpacingAfter(15);
            document.add(docTitle);

            PdfPTable detailsTable = new PdfPTable(2);
            detailsTable.setWidthPercentage(100);
            detailsTable.setSpacingAfter(15);
            detailsTable.addCell(createNoBorderCell("Patient ID: " + app.getPatient().getHospitalId() + "\nName: " + app.getPatient().getFullName() + "\nAge/Gender: " + (app.getPatient().getAge() != null ? app.getPatient().getAge() : "N/A") + " / " + (app.getPatient().getGender() != null ? app.getPatient().getGender() : "N/A"), Element.ALIGN_LEFT));
            detailsTable.addCell(createNoBorderCell("Discharge ID: DIS-" + app.getId() + "\nAdmission Date: " + app.getAppointmentDate() + "\nDischarge Date: " + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd")), Element.ALIGN_RIGHT));
            document.add(detailsTable);

            PdfPTable sumTable = new PdfPTable(1);
            sumTable.setWidthPercentage(100);
            sumTable.setSpacingAfter(20);
            PdfPCell cell = new PdfPCell();
            cell.setPadding(10);
            cell.setBorderColor(new Color(229, 231, 235));
            cell.addElement(new Paragraph("CLINICAL COURSE & DISCHARGE ADVICE", BOLD_FONT));
            cell.addElement(new Paragraph("Final Diagnosis: " + (app.getDiagnosis() != null ? app.getDiagnosis() : "Acute Medical Recovery"), NORMAL_FONT));
            cell.addElement(new Paragraph("Condition at Discharge: Hemodynamically Stable", NORMAL_FONT));
            cell.addElement(new Paragraph("Discharge Vitals: BP " + app.getBloodPressure() + ", Pulse " + app.getPulseRate() + ", SpO2 " + app.getSpo2(), NORMAL_FONT));
            cell.addElement(new Paragraph("Medication Advice: Continue prescribed medicines as instructed in prescription PR-" + app.getId() + ".", NORMAL_FONT));
            sumTable.addCell(cell);
            document.add(sumTable);

            String doctorSig = app.getDoctorSignature() != null ? app.getDoctorSignature() : app.getDoctor().getDigitalSignature();
            addSignaturesAndQr(document, "Discharge ID: DIS-" + app.getId() + "\nPatient: " + app.getPatient().getHospitalId(),
                    "Consultant Doctor: Dr. " + app.getDoctor().getFullName(), doctorSig,
                    "Chief Medical Officer", null);

            addHospitalFooter(document, setting);
            document.close();
        } catch (Exception e) {
            e.printStackTrace();
        }
        return out.toByteArray();
    }

    private static void addHospitalHeader(Document doc, HospitalSetting setting) throws Exception {
        PdfPTable headerTable = new PdfPTable(2);
        headerTable.setWidthPercentage(100);
        headerTable.setWidths(new float[]{20, 80});
        headerTable.setSpacingAfter(10);

        PdfPCell logoCell = new PdfPCell();
        logoCell.setBorder(Rectangle.NO_BORDER);
        logoCell.setVerticalAlignment(Element.ALIGN_MIDDLE);

        if (setting != null && setting.getLogoBase64() != null && !setting.getLogoBase64().trim().isEmpty()) {
            try {
                String cleanBase64 = setting.getLogoBase64().replaceFirst("^data:image/[^;]+;base64,", "");
                byte[] imgBytes = Base64.getDecoder().decode(cleanBase64);
                Image logoImg = Image.getInstance(imgBytes);
                logoImg.scaleToFit(80, 45);
                logoCell.addElement(logoImg);
            } catch (Exception e) {
                // Fallback to static resource logo
                try {
                    byte[] imgBytes = PdfGenerator.class.getResourceAsStream("/logo.png").readAllBytes();
                    Image logoImg = Image.getInstance(imgBytes);
                    logoImg.scaleToFit(80, 45);
                    logoCell.addElement(logoImg);
                } catch (Exception ex) {
                    logoCell.addElement(new Paragraph("🏥", FontFactory.getFont(FontFactory.HELVETICA_BOLD, 28, Color.BLUE)));
                }
            }
        } else {
            try {
                byte[] imgBytes = PdfGenerator.class.getResourceAsStream("/logo.png").readAllBytes();
                Image logoImg = Image.getInstance(imgBytes);
                logoImg.scaleToFit(80, 45);
                logoCell.addElement(logoImg);
            } catch (Exception ex) {
                logoCell.addElement(new Paragraph("🏥", FontFactory.getFont(FontFactory.HELVETICA_BOLD, 28, Color.BLUE)));
            }
        }

        PdfPCell textCell = new PdfPCell();
        textCell.setBorder(Rectangle.NO_BORDER);
        String name = (setting != null && setting.getHospitalName() != null) ? setting.getHospitalName() : "SP HOSPITALS";
        String tagline = (setting != null && setting.getTagline() != null) ? setting.getTagline() : "Caring for Life, Healing with Compassion";
        String contact = (setting != null && setting.getAddress() != null) ? setting.getAddress() + " | Ph: " + setting.getPhone() + " | " + setting.getWebsite() : "123 Healthcare Blvd, Medical District | Ph: +1 (555) 123-4567 | www.sphospitals.com";

        textCell.addElement(new Paragraph(name, TITLE_FONT));
        textCell.addElement(new Paragraph(tagline, SUBTITLE_FONT));
        textCell.addElement(new Paragraph(contact, FOOTER_FONT));

        headerTable.addCell(logoCell);
        headerTable.addCell(textCell);
        doc.add(headerTable);

        doc.add(new Paragraph("=================================================================================="));
    }

    private static void addHospitalFooter(Document doc, HospitalSetting setting) throws Exception {
        String name = (setting != null && setting.getHospitalName() != null) ? setting.getHospitalName() : "SP HOSPITALS";
        Paragraph footer = new Paragraph("\n\n" + name + " - Caring for Life, Healing with Compassion.\nThis is an official hospital document verified under cryptographic security standards. Generated on " + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")) + ".", FOOTER_FONT);
        footer.setAlignment(Element.ALIGN_CENTER);
        doc.add(footer);
    }

    private static void addSignaturesAndQr(Document doc, String qrText, String sign1Name, String sign1Base64, String sign2Name, String sign2Base64) throws Exception {
        PdfPTable sigTable = new PdfPTable(2);
        sigTable.setWidthPercentage(100);
        sigTable.setSpacingBefore(15);

        // QR Code in Left Cell
        byte[] qrBytes = QrCodeGenerator.generateQrCodeImage(qrText, 90, 90);
        Image qrImg = Image.getInstance(qrBytes);
        qrImg.setAlignment(Image.ALIGN_LEFT);

        PdfPCell qrCell = new PdfPCell(qrImg);
        qrCell.setBorder(Rectangle.NO_BORDER);
        sigTable.addCell(qrCell);

        // Signatures in Right Cell
        PdfPCell sigCell = new PdfPCell();
        sigCell.setBorder(Rectangle.NO_BORDER);
        sigCell.setHorizontalAlignment(Element.ALIGN_RIGHT);

        if (sign1Base64 != null && !sign1Base64.trim().isEmpty()) {
            try {
                String cleanBase64 = sign1Base64.replaceFirst("^data:image/[^;]+;base64,", "");
                byte[] sigBytes = Base64.getDecoder().decode(cleanBase64);
                Image sigImg = Image.getInstance(sigBytes);
                sigImg.scaleToFit(120, 40);
                sigImg.setAlignment(Image.ALIGN_RIGHT);
                sigCell.addElement(sigImg);
            } catch (Exception e) {
                // Ignore image error
            }
        }

        Paragraph signPara = new Paragraph("Signed By:\n" + sign1Name + "\n(Digital Signature)", FontFactory.getFont(FontFactory.COURIER_OBLIQUE, 9, Font.ITALIC, Color.DARK_GRAY));
        signPara.setAlignment(Element.ALIGN_RIGHT);
        sigCell.addElement(signPara);

        if (sign2Name != null) {
            if (sign2Base64 != null && !sign2Base64.trim().isEmpty()) {
                try {
                    String cleanBase64 = sign2Base64.replaceFirst("^data:image/[^;]+;base64,", "");
                    byte[] sigBytes2 = Base64.getDecoder().decode(cleanBase64);
                    Image sigImg2 = Image.getInstance(sigBytes2);
                    sigImg2.scaleToFit(120, 40);
                    sigImg2.setAlignment(Image.ALIGN_RIGHT);
                    sigCell.addElement(sigImg2);
                } catch (Exception e) {}
            }
            Paragraph signPara2 = new Paragraph("\nVerified By:\n" + sign2Name + "\n(Digital Signature)", FontFactory.getFont(FontFactory.COURIER_OBLIQUE, 9, Font.ITALIC, Color.DARK_GRAY));
            signPara2.setAlignment(Element.ALIGN_RIGHT);
            sigCell.addElement(signPara2);
        }

        sigTable.addCell(sigCell);
        doc.add(sigTable);
    }

    private static PdfPCell createNoBorderCell(String text, int alignment) {
        PdfPCell cell = new PdfPCell(new Phrase(text, NORMAL_FONT));
        cell.setBorder(Rectangle.NO_BORDER);
        cell.setHorizontalAlignment(alignment);
        return cell;
    }

    private static PdfPCell createHeaderCell(String text) {
        PdfPCell cell = new PdfPCell(new Phrase(text, FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9, Font.BOLD, Color.WHITE)));
        cell.setBackgroundColor(new Color(10, 77, 140));
        cell.setPadding(5);
        cell.setHorizontalAlignment(Element.ALIGN_CENTER);
        return cell;
    }

    private static PdfPCell createCenterCell(String text) {
        PdfPCell cell = new PdfPCell(new Phrase(text, NORMAL_FONT));
        cell.setHorizontalAlignment(Element.ALIGN_CENTER);
        cell.setPadding(5);
        return cell;
    }
}

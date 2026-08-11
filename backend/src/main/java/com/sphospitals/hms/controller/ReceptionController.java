package com.sphospitals.hms.controller;

import com.sphospitals.hms.model.*;
import com.sphospitals.hms.repository.*;
import com.sphospitals.hms.service.HospitalService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reception")
@PreAuthorize("hasAnyRole('RECEPTIONIST', 'NURSE', 'ADMIN')")
public class ReceptionController {

    @Autowired
    private HospitalService hospitalService;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private BedRepository bedRepository;

    @Autowired
    private BillingRecordRepository billingRecordRepository;

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/appointments")
    public ResponseEntity<List<Appointment>> getAllAppointments() {
        return ResponseEntity.ok(appointmentRepository.findAll());
    }

    @PostMapping("/appointments")
    public ResponseEntity<?> bookAppointment(@RequestBody AppointmentRequest request, Principal principal) {
        try {
            User patient = userRepository.findByHospitalId(request.getPatientHospitalId())
                    .orElseThrow(() -> new RuntimeException("Patient ID " + request.getPatientHospitalId() + " not found"));
            User doctor = userRepository.findByHospitalId(request.getDoctorHospitalId())
                    .orElseThrow(() -> new RuntimeException("Doctor ID " + request.getDoctorHospitalId() + " not found"));

            Appointment app = new Appointment();
            app.setPatient(patient);
            app.setDoctor(doctor);
            app.setAppointmentDate(request.getAppointmentDate());
            app.setTimeSlot(request.getTimeSlot());
            app.setSymptoms(request.getSymptoms());

            if (principal != null) {
                User rec = userRepository.findByHospitalId(principal.getName()).orElse(null);
                if (rec != null && rec.getDigitalSignature() != null) {
                    app.setReceptionistSignature(rec.getDigitalSignature());
                }
            }

            Appointment saved = hospitalService.bookAppointment(app);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/appointments/{id}/checkin")
    public ResponseEntity<?> checkinAppointment(@PathVariable Long id, Principal principal) {
        try {
            Appointment app = appointmentRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Appointment not found"));
            app.setStatus("ACTIVE");

            if (principal != null) {
                User rec = userRepository.findByHospitalId(principal.getName()).orElse(null);
                if (rec != null && rec.getDigitalSignature() != null) {
                    app.setReceptionistSignature(rec.getDigitalSignature());
                }
            }

            Appointment saved = appointmentRepository.save(app);
            hospitalService.logUserActivity("Patient " + app.getPatient().getFullName() + " checked in at Reception desk for Token " + app.getTokenNumber(), "APPOINTMENT");
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/patients")
    public ResponseEntity<?> registerPatient(@RequestBody User patient) {
        try {
            patient.setRole(Role.PATIENT);
            if (patient.getPassword() == null || patient.getPassword().isEmpty()) {
                patient.setPassword("password");
            }
            User saved = hospitalService.registerUser(patient);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/patients/{hospitalId}")
    public ResponseEntity<?> updatePatient(@PathVariable String hospitalId, @RequestBody Map<String, Object> updates) {
        try {
            User updated = hospitalService.updateUserProfile(hospitalId, updates);
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/beds")
    public ResponseEntity<List<Bed>> getBeds() {
        return ResponseEntity.ok(bedRepository.findAll());
    }

    @PostMapping("/beds/allocate")
    public ResponseEntity<?> allocateBed(@RequestBody Map<String, String> request) {
        try {
            String wardType = request.get("wardType");
            String patientId = request.get("patientHospitalId");
            Bed bed = hospitalService.allocateBed(wardType, patientId);
            return ResponseEntity.ok(bed);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/beds/discharge")
    public ResponseEntity<?> dischargeBed(@RequestBody Map<String, String> request) {
        try {
            String bedNum = request.get("bedNumber");
            Bed bed = hospitalService.dischargeInpatient(bedNum);
            return ResponseEntity.ok(bed);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/bills")
    public ResponseEntity<List<BillingRecord>> getBills() {
        return ResponseEntity.ok(billingRecordRepository.findAll());
    }

    @PostMapping("/bills/checkout")
    public ResponseEntity<?> checkout(@RequestBody Map<String, String> request) {
        try {
            Long billId = Long.parseLong(request.get("billId"));
            String paymentMethod = request.get("paymentMethod");
            String receptionistSignature = request.get("receptionistSignature");
            BillingRecord paidBill = hospitalService.checkoutInvoice(billId, paymentMethod, receptionistSignature);
            return ResponseEntity.ok(paidBill);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    public static class AppointmentRequest {
        private String patientHospitalId;
        private String doctorHospitalId;
        private String appointmentDate;
        private String timeSlot;
        private String symptoms;

        public AppointmentRequest() {}

        public String getPatientHospitalId() { return patientHospitalId; }
        public void setPatientHospitalId(String patientHospitalId) { this.patientHospitalId = patientHospitalId; }

        public String getDoctorHospitalId() { return doctorHospitalId; }
        public void setDoctorHospitalId(String doctorHospitalId) { this.doctorHospitalId = doctorHospitalId; }

        public String getAppointmentDate() { return appointmentDate; }
        public void setAppointmentDate(String appointmentDate) { this.appointmentDate = appointmentDate; }

        public String getTimeSlot() { return timeSlot; }
        public void setTimeSlot(String timeSlot) { this.timeSlot = timeSlot; }

        public String getSymptoms() { return symptoms; }
        public void setSymptoms(String symptoms) { this.symptoms = symptoms; }
    }
}

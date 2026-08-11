package com.sphospitals.hms.controller;

import com.sphospitals.hms.model.*;
import com.sphospitals.hms.repository.*;
import com.sphospitals.hms.service.HospitalService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/patient")
@PreAuthorize("hasAnyRole('PATIENT', 'ADMIN')")
public class PatientController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private LabRequestRepository labRequestRepository;

    @Autowired
    private BillingRecordRepository billingRecordRepository;

    @GetMapping("/profile")
    public ResponseEntity<User> getProfile(Principal principal) {
        User patient = userRepository.findByHospitalId(principal.getName())
                .orElseThrow(() -> new RuntimeException("Patient not found"));
        return ResponseEntity.ok(patient);
    }

    @GetMapping("/appointments")
    public ResponseEntity<List<Appointment>> getAppointments(Principal principal) {
        User patient = userRepository.findByHospitalId(principal.getName())
                .orElseThrow(() -> new RuntimeException("Patient not found"));
        return ResponseEntity.ok(appointmentRepository.findByPatient(patient));
    }

    @GetMapping("/lab-requests")
    public ResponseEntity<List<LabRequest>> getLabRequests(Principal principal) {
        User patient = userRepository.findByHospitalId(principal.getName())
                .orElseThrow(() -> new RuntimeException("Patient not found"));
        return ResponseEntity.ok(labRequestRepository.findByPatient(patient));
    }

    @GetMapping("/bills")
    public ResponseEntity<List<BillingRecord>> getBills(Principal principal) {
        User patient = userRepository.findByHospitalId(principal.getName())
                .orElseThrow(() -> new RuntimeException("Patient not found"));
        return ResponseEntity.ok(billingRecordRepository.findByPatient(patient));
    }

    @GetMapping("/qr")
    public ResponseEntity<?> getQrPayload(Principal principal) {
        User patient = userRepository.findByHospitalId(principal.getName())
                .orElseThrow(() -> new RuntimeException("Patient not found"));
        
        Map<String, String> payload = new HashMap<>();
        payload.put("hospitalId", patient.getHospitalId());
        payload.put("fullName", patient.getFullName());
        payload.put("role", "PATIENT");
        payload.put("phone", patient.getPhone());
        return ResponseEntity.ok(payload);
    }

    @Autowired
    private HospitalService hospitalService;

    @PostMapping("/appointments")
    public ResponseEntity<?> bookAppointment(@RequestBody Map<String, String> request, Principal principal) {
        try {
            User patient = userRepository.findByHospitalId(principal.getName())
                    .orElseThrow(() -> new RuntimeException("Patient not found"));
            String doctorId = request.get("doctorHospitalId");
            User doctor = userRepository.findByHospitalId(doctorId)
                    .orElseThrow(() -> new RuntimeException("Doctor " + doctorId + " not found"));

            Appointment app = new Appointment();
            app.setPatient(patient);
            app.setDoctor(doctor);
            app.setAppointmentDate(request.get("appointmentDate"));
            app.setTimeSlot(request.get("timeSlot"));
            app.setSymptoms(request.get("symptoms"));
            app.setAppointmentType(request.get("appointmentType"));
            app.setPriority(request.get("priority"));

            Appointment saved = hospitalService.bookAppointment(app);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/bills/{billId}/pay")
    public ResponseEntity<?> payBill(@PathVariable Long billId, @RequestBody Map<String, String> request) {
        try {
            String paymentMethod = request.getOrDefault("paymentMethod", "UPI");
            String receptionistSignature = request.get("receptionistSignature");
            BillingRecord paidBill = hospitalService.checkoutInvoice(billId, paymentMethod, receptionistSignature);
            return ResponseEntity.ok(paidBill);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
}

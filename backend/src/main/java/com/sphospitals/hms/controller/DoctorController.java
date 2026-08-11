package com.sphospitals.hms.controller;

import com.sphospitals.hms.model.Appointment;
import com.sphospitals.hms.model.Role;
import com.sphospitals.hms.model.User;
import com.sphospitals.hms.repository.AppointmentRepository;
import com.sphospitals.hms.repository.UserRepository;
import com.sphospitals.hms.service.HospitalService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.sphospitals.hms.repository.LabRequestRepository;
import com.sphospitals.hms.model.LabRequest;
import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/doctor")
@PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN')")
public class DoctorController {

    @Autowired
    private HospitalService hospitalService;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private LabRequestRepository labRequestRepository;

    @PostMapping("/lab-request")
    public ResponseEntity<?> raiseLabRequest(@RequestBody Map<String, String> request, Principal principal) {
        try {
            if (principal == null) {
                return ResponseEntity.status(401).body(Map.of("message", "Unauthorized"));
            }
            User doctor = userRepository.findByHospitalId(principal.getName())
                    .orElseThrow(() -> new RuntimeException("Doctor not found"));
            String patientId = request.get("patientHospitalId");
            User patient = userRepository.findByHospitalId(patientId)
                    .orElseThrow(() -> new RuntimeException("Patient " + patientId + " not found"));

            LabRequest labReq = new LabRequest();
            labReq.setPatient(patient);
            labReq.setDoctor(doctor);
            labReq.setTestName(request.get("testName"));
            labReq.setStatus("PENDING");
            labReq.setAppointmentDate(java.time.LocalDate.now().toString());
            labReq.setAppointmentTime(java.time.LocalTime.now().toString().substring(0, 5));
            labReq.setUrgency(request.getOrDefault("urgency", "ROUTINE"));
            
            LabRequest saved = labRequestRepository.save(labReq);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/appointments")
    public ResponseEntity<List<Appointment>> getDoctorAppointments(Principal principal) {
        if (principal != null) {
            User doc = userRepository.findByHospitalId(principal.getName()).orElse(null);
            if (doc != null && doc.getRole() == Role.DOCTOR) {
                return ResponseEntity.ok(appointmentRepository.findByDoctor(doc));
            }
        }
        return ResponseEntity.ok(appointmentRepository.findAll());
    }

    @PostMapping("/consultation")
    public ResponseEntity<?> completeConsultation(@RequestBody Map<String, Object> request, Principal principal) {
        try {
            Long appId = Long.parseLong(request.get("appointmentId").toString());
            Appointment app = appointmentRepository.findById(appId)
                    .orElseThrow(() -> new RuntimeException("Appointment not found: " + appId));

            if (request.containsKey("diagnosis")) app.setDiagnosis((String) request.get("diagnosis"));
            if (request.containsKey("prescription")) app.setPrescription((String) request.get("prescription"));
            if (request.containsKey("labTestRequest")) app.setLabTestRequest((String) request.get("labTestRequest"));
            if (request.containsKey("bloodPressure")) app.setBloodPressure((String) request.get("bloodPressure"));
            if (request.containsKey("pulseRate")) app.setPulseRate((String) request.get("pulseRate"));
            if (request.containsKey("temperature")) app.setTemperature((String) request.get("temperature"));
            if (request.containsKey("spo2")) app.setSpo2((String) request.get("spo2"));
            if (request.containsKey("bloodSugar")) app.setBloodSugar((String) request.get("bloodSugar"));
            if (request.containsKey("weight")) app.setWeight((String) request.get("weight"));
            if (request.containsKey("height")) app.setHeight((String) request.get("height"));
            if (request.containsKey("followUpDate")) app.setFollowUpDate((String) request.get("followUpDate"));
            if (request.containsKey("prescriptionDetailsJson")) app.setPrescriptionDetailsJson((String) request.get("prescriptionDetailsJson"));
            if (request.containsKey("referralDetails")) app.setReferralDetails((String) request.get("referralDetails"));
            if (request.containsKey("medicalCertificateReason")) app.setMedicalCertificateReason((String) request.get("medicalCertificateReason"));

            // Attach Doctor's signature from user profile if not passed explicitly
            if (principal != null) {
                User doc = userRepository.findByHospitalId(principal.getName()).orElse(null);
                if (doc != null && doc.getDigitalSignature() != null) {
                    app.setDoctorSignature(doc.getDigitalSignature());
                }
            }
            if (request.containsKey("doctorSignature") && request.get("doctorSignature") != null) {
                app.setDoctorSignature((String) request.get("doctorSignature"));
            }

            app.setStatus("COMPLETED");
            Appointment saved = appointmentRepository.save(app);

            // Execute automated lab request and inventory trigger via hospitalService
            hospitalService.completeConsultation(
                    saved.getId(),
                    saved.getDiagnosis(),
                    saved.getPrescription(),
                    saved.getLabTestRequest()
            );

            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/patients")
    public ResponseEntity<List<User>> getAllPatients() {
        return ResponseEntity.ok(userRepository.findByRole(Role.PATIENT));
    }
}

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

    @Autowired
    private PatientHealthMetricRepository healthMetricRepository;

    @Autowired
    private FamilyMemberRepository familyMemberRepository;

    @Autowired
    private MedicineReminderRepository medicineReminderRepository;

    @Autowired
    private PatientFeedbackRepository feedbackRepository;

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

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(@RequestBody Map<String, Object> req, Principal principal) {
        User patient = userRepository.findByHospitalId(principal.getName())
                .orElseThrow(() -> new RuntimeException("Patient not found"));
        if (req.containsKey("fullName") && req.get("fullName") != null) patient.setFullName(req.get("fullName").toString());
        if (req.containsKey("email")) patient.setEmail(req.get("email") != null ? req.get("email").toString() : null);
        if (req.containsKey("phone")) patient.setPhone(req.get("phone") != null ? req.get("phone").toString() : null);
        if (req.containsKey("address")) patient.setAddress(req.get("address") != null ? req.get("address").toString() : null);
        if (req.containsKey("gender")) patient.setGender(req.get("gender") != null ? req.get("gender").toString() : null);
        if (req.containsKey("age") && req.get("age") != null && !req.get("age").toString().isBlank()) {
            patient.setAge(Integer.valueOf(req.get("age").toString()));
        }
        if (req.containsKey("bloodGroup")) patient.setBloodGroup(req.get("bloodGroup") != null ? req.get("bloodGroup").toString() : null);
        if (req.containsKey("allergies")) patient.setAllergies(req.get("allergies") != null ? req.get("allergies").toString() : null);
        if (req.containsKey("medicalConditions")) patient.setMedicalConditions(req.get("medicalConditions") != null ? req.get("medicalConditions").toString() : null);
        if (req.containsKey("emergencyContactName")) patient.setEmergencyContactName(req.get("emergencyContactName") != null ? req.get("emergencyContactName").toString() : null);
        if (req.containsKey("emergencyContactPhone")) patient.setEmergencyContactPhone(req.get("emergencyContactPhone") != null ? req.get("emergencyContactPhone").toString() : null);
        if (req.containsKey("dateOfBirth")) patient.setDateOfBirth(req.get("dateOfBirth") != null ? req.get("dateOfBirth").toString() : null);
        if (req.containsKey("insuranceProvider")) patient.setInsuranceProvider(req.get("insuranceProvider") != null ? req.get("insuranceProvider").toString() : null);
        if (req.containsKey("insurancePolicyNumber")) patient.setInsurancePolicyNumber(req.get("insurancePolicyNumber") != null ? req.get("insurancePolicyNumber").toString() : null);
        return ResponseEntity.ok(userRepository.save(patient));
    }

    @PostMapping("/appointments/{id}/cancel")
    public ResponseEntity<?> cancelAppointment(@PathVariable Long id, @RequestBody(required = false) Map<String, String> req, Principal principal) {
        try {
            User patient = userRepository.findByHospitalId(principal.getName())
                    .orElseThrow(() -> new RuntimeException("Patient not found"));
            String reason = req != null ? req.get("reason") : "Cancelled by patient";
            return ResponseEntity.ok(hospitalService.cancelAppointment(id, reason, patient));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/appointments/{id}/reschedule")
    public ResponseEntity<?> rescheduleAppointment(@PathVariable Long id, @RequestBody Map<String, String> req) {
        try {
            String newDate = req.get("appointmentDate");
            String newSlot = req.get("timeSlot");
            if (newDate == null || newSlot == null) {
                return ResponseEntity.badRequest().body(Map.of("message", "New date and time slot are required."));
            }
            return ResponseEntity.ok(hospitalService.rescheduleAppointment(id, newDate, newSlot));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/health-metrics")
    public ResponseEntity<List<PatientHealthMetric>> getHealthMetrics(Principal principal) {
        User patient = userRepository.findByHospitalId(principal.getName()).orElseThrow();
        return ResponseEntity.ok(healthMetricRepository.findByPatientOrderByCreatedAtDesc(patient));
    }

    @PostMapping("/health-metrics")
    public ResponseEntity<PatientHealthMetric> addHealthMetric(@RequestBody PatientHealthMetric metric, Principal principal) {
        User patient = userRepository.findByHospitalId(principal.getName()).orElseThrow();
        metric.setPatient(patient);
        if (metric.getWeightKg() != null && metric.getHeightCm() != null && metric.getHeightCm() > 0) {
            double hM = metric.getHeightCm() / 100.0;
            metric.setBmi(Math.round((metric.getWeightKg() / (hM * hM)) * 10.0) / 10.0);
        }
        return ResponseEntity.ok(healthMetricRepository.save(metric));
    }

    @GetMapping("/family")
    public ResponseEntity<List<FamilyMember>> getFamilyMembers(Principal principal) {
        User patient = userRepository.findByHospitalId(principal.getName()).orElseThrow();
        return ResponseEntity.ok(familyMemberRepository.findByPrimaryPatientOrderByCreatedAtDesc(patient));
    }

    @PostMapping("/family")
    public ResponseEntity<FamilyMember> addFamilyMember(@RequestBody FamilyMember member, Principal principal) {
        User patient = userRepository.findByHospitalId(principal.getName()).orElseThrow();
        member.setPrimaryPatient(patient);
        return ResponseEntity.ok(familyMemberRepository.save(member));
    }

    @DeleteMapping("/family/{id}")
    public ResponseEntity<?> deleteFamilyMember(@PathVariable Long id) {
        familyMemberRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Removed"));
    }

    @GetMapping("/reminders")
    public ResponseEntity<List<MedicineReminder>> getReminders(Principal principal) {
        User patient = userRepository.findByHospitalId(principal.getName()).orElseThrow();
        return ResponseEntity.ok(medicineReminderRepository.findByPatientOrderByCreatedAtDesc(patient));
    }

    @PostMapping("/reminders")
    public ResponseEntity<MedicineReminder> addReminder(@RequestBody MedicineReminder reminder, Principal principal) {
        User patient = userRepository.findByHospitalId(principal.getName()).orElseThrow();
        reminder.setPatient(patient);
        return ResponseEntity.ok(medicineReminderRepository.save(reminder));
    }

    @PutMapping("/reminders/{id}/toggle")
    public ResponseEntity<?> toggleReminder(@PathVariable Long id) {
        return medicineReminderRepository.findById(id).map(r -> {
            r.setActive(!r.isActive());
            return ResponseEntity.ok(medicineReminderRepository.save(r));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/reminders/{id}")
    public ResponseEntity<?> deleteReminder(@PathVariable Long id) {
        medicineReminderRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Deleted"));
    }

    @GetMapping("/feedback")
    public ResponseEntity<List<PatientFeedback>> getFeedback(Principal principal) {
        User patient = userRepository.findByHospitalId(principal.getName()).orElseThrow();
        return ResponseEntity.ok(feedbackRepository.findByPatientOrderByCreatedAtDesc(patient));
    }

    @PostMapping("/feedback")
    public ResponseEntity<PatientFeedback> submitFeedback(@RequestBody PatientFeedback fb, Principal principal) {
        User patient = userRepository.findByHospitalId(principal.getName()).orElseThrow();
        fb.setPatient(patient);
        return ResponseEntity.ok(feedbackRepository.save(fb));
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

package com.sphospitals.hms.controller;

import com.sphospitals.hms.model.*;
import com.sphospitals.hms.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.*;

@RestController
@RequestMapping("/api/medikiosk")
@PreAuthorize("hasAnyRole('PATIENT', 'ADMIN', 'DOCTOR')")
public class MediKioskController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private LabRequestRepository labRequestRepository;

    @PostMapping("/chat")
    public ResponseEntity<?> chat(@RequestBody Map<String, Object> req, Principal principal) {
        String message = req.getOrDefault("message", "").toString().trim();
        boolean shareRecords = Boolean.parseBoolean(req.getOrDefault("authorized", "true").toString());
        User user = userRepository.findByHospitalId(principal.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        String lower = message.toLowerCase();
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("disclaimer", "MediKiosk AI provides general health navigation and hospital assistance only. It does not confirm diagnoses or prescribe medication.");

        // 1. Emergency escalation check
        List<String> redFlags = List.of("chest pain", "can't breathe", "cannot breathe", "shortness of breath", "severe bleeding", "unconscious", "stroke", "seizure", "heart attack", "suicide");
        boolean isEmergency = redFlags.stream().anyMatch(lower::contains);
        if (isEmergency) {
            response.put("emergency", true);
            response.put("recommendedDepartment", "Emergency & Trauma Care");
            response.put("reply", "URGENT ALERT: Your message mentions symptoms that may require immediate medical attention. Please call SP Hospitals Emergency Helpline (+91 1800-108-911) or proceed to the Emergency Department immediately. Do not wait for an online consultation.");
            response.put("followUpQuestions", List.of("Do you need directions to SP Hospitals Emergency Wing?", "Should we alert your emergency contact?"));
            response.put("suggestedAction", Map.of("label", "Open Emergency Assistance", "path", "/patient/emergency"));
            return ResponseEntity.ok(response);
        }

        // 2. Medical record / prescription / appointment summarization with authorization
        if (lower.contains("summary") || lower.contains("record") || lower.contains("appointment") || lower.contains("prescription") || lower.contains("lab")) {
            if (!shareRecords) {
                response.put("reply", "Please enable 'Authorize Medical Record Access' in MediKiosk to let me summarize your appointments, prescriptions, and lab reports.");
                return ResponseEntity.ok(response);
            }
            List<Appointment> apps = appointmentRepository.findByPatient(user);
            List<LabRequest> labs = labRequestRepository.findByPatient(user);

            long upcoming = apps.stream().filter(a -> !List.of("COMPLETED", "CANCELLED", "REJECTED").contains(a.getStatus())).count();
            Optional<Appointment> latestCompleted = apps.stream()
                    .filter(a -> "COMPLETED".equalsIgnoreCase(a.getStatus()))
                    .reduce((first, second) -> second);

            StringBuilder sb = new StringBuilder();
            sb.append("Here is your authorized SP Hospitals summary for ").append(user.getFullName()).append(" (").append(user.getHospitalId()).append("):\n");
            sb.append("• Active/Upcoming Appointments: ").append(upcoming).append("\n");
            sb.append("• Total Lab Requests: ").append(labs.size()).append("\n");
            if (latestCompleted.isPresent()) {
                Appointment a = latestCompleted.get();
                sb.append("• Last Consultation: Dr. ").append(a.getDoctor().getFullName())
                  .append(" (").append(a.getAppointmentDate()).append(")\n");
                if (a.getDiagnosis() != null) sb.append("  Recorded Notes/Diagnosis: ").append(a.getDiagnosis()).append("\n");
                if (a.getPrescription() != null) sb.append("  Prescribed Medicines: ").append(a.getPrescription()).append("\n");
            } else {
                sb.append("• No completed consultations recorded yet.\n");
            }
            sb.append("For any changes to your medication or symptoms, please consult your doctor.");

            response.put("emergency", false);
            response.put("reply", sb.toString());
            response.put("followUpQuestions", List.of("Would you like to book a follow-up appointment?", "Do you want to view your lab reports?"));
            response.put("suggestedAction", Map.of("label", "View Medical Records", "path", "/patient/records"));
            return ResponseEntity.ok(response);
        }

        // 3. Symptom & Department Routing
        String dept = "General Medicine";
        List<String> followUps = List.of("How long have you experienced these symptoms?", "Are you currently taking any medications?", "Would you like to book a consultation?");
        if (lower.contains("heart") || lower.contains("palpitation") || lower.contains("bp") || lower.contains("blood pressure")) {
            dept = "Cardiology";
            followUps = List.of("Have you noticed dizziness or swelling in your ankles?", "What was your most recent blood pressure reading?");
        } else if (lower.contains("skin") || lower.contains("rash") || lower.contains("itch") || lower.contains("acne")) {
            dept = "Dermatology";
            followUps = List.of("Is the rash spreading or accompanied by fever?", "Have you started any new skincare products or foods?");
        } else if (lower.contains("bone") || lower.contains("joint") || lower.contains("knee") || lower.contains("back pain") || lower.contains("fracture")) {
            dept = "Orthopedics";
            followUps = List.of("Did the pain start after an injury or fall?", "Does rest or movement affect the pain?");
        } else if (lower.contains("child") || lower.contains("baby") || lower.contains("pediatric")) {
            dept = "Pediatrics";
            followUps = List.of("What is the child's age and current temperature?", "Is the child eating and drinking fluids normally?");
        } else if (lower.contains("headache") || lower.contains("migraine") || lower.contains("dizzy") || lower.contains("numbness")) {
            dept = "Neurology";
            followUps = List.of("Is the headache sudden or throbbing on one side?", "Are you experiencing any vision changes or nausea?");
        }

        final String targetDept = dept;
        List<User> matchingDoctors = userRepository.findByRole(Role.DOCTOR).stream()
                .filter(d -> {
                    String spec = ((d.getSpecialization() != null ? d.getSpecialization() : "") + " " + (d.getDepartment() != null ? d.getDepartment() : "")).toLowerCase();
                    return spec.contains(targetDept.toLowerCase()) || "General Medicine".equals(targetDept);
                })
                .limit(3)
                .toList();

        List<Map<String, Object>> docCards = new ArrayList<>();
        for (User d : matchingDoctors) {
            docCards.add(Map.of(
                    "hospitalId", d.getHospitalId(),
                    "fullName", d.getFullName(),
                    "specialization", d.getSpecialization() != null ? d.getSpecialization() : dept,
                    "consultationFee", d.getConsultationFee() != null ? d.getConsultationFee() : 500.0
            ));
        }

        response.put("emergency", false);
        response.put("recommendedDepartment", dept);
        response.put("recommendedDoctors", docCards);
        response.put("followUpQuestions", followUps);
        response.put("reply", "Based on what you shared, the **" + dept + "** department at SP Hospitals is the most appropriate starting point for an evaluation. A licensed physician can review your symptoms in detail and advise next steps.");
        response.put("suggestedAction", Map.of("label", "Book with " + dept, "path", "/patient/appointments"));
        return ResponseEntity.ok(response);
    }
}

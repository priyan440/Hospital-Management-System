package com.sphospitals.hms.controller;

import com.sphospitals.hms.model.*;
import com.sphospitals.hms.repository.*;
import com.sphospitals.hms.service.HospitalService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
public class DoctorsController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private LabRequestRepository labRequestRepository;

    @Autowired
    private BillingRecordRepository billingRecordRepository;

    @Autowired
    private HospitalService hospitalService;

    @GetMapping("/doctors")
    public ResponseEntity<List<User>> getAllDoctors() {
        List<User> doctors = userRepository.findByRole(Role.DOCTOR).stream()
                .filter(u -> "ACTIVE".equalsIgnoreCase(u.getStatus()))
                .collect(Collectors.toList());
        return ResponseEntity.ok(doctors);
    }

    @GetMapping("/doctors/available")
    public ResponseEntity<List<User>> getAvailableDoctors() {
        List<User> doctors = userRepository.findByRole(Role.DOCTOR).stream()
                .filter(u -> "ACTIVE".equalsIgnoreCase(u.getStatus()) && "Available".equalsIgnoreCase(u.getStatusAvailability()))
                .collect(Collectors.toList());
        return ResponseEntity.ok(doctors);
    }

    @GetMapping("/doctors/{hospitalId}/slots")
    public ResponseEntity<?> getDoctorSlots(@PathVariable String hospitalId, @RequestParam String date) {
        User doctor = userRepository.findByHospitalId(hospitalId)
                .orElseThrow(() -> new RuntimeException("Doctor not found: " + hospitalId));
        return ResponseEntity.ok(hospitalService.getDoctorAvailableSlots(doctor, date));
    }

    @GetMapping("/departments")
    public ResponseEntity<List<String>> getDepartments() {
        Set<String> depts = new LinkedHashSet<>(List.of("Cardiology", "Neurology", "Orthopedics", "Pediatrics", "Dermatology", "General Medicine"));
        userRepository.findByRole(Role.DOCTOR).forEach(d -> {
            if (d.getDepartment() != null && !d.getDepartment().isBlank()) depts.add(d.getDepartment());
            if (d.getSpecialization() != null && !d.getSpecialization().isBlank()) depts.add(d.getSpecialization());
        });
        return ResponseEntity.ok(new ArrayList<>(depts));
    }

    @GetMapping("/appointments")
    public ResponseEntity<List<Appointment>> getAppointments(Principal principal) {
        if (principal == null) {
            return ResponseEntity.ok(appointmentRepository.findAll());
        }
        User user = userRepository.findByHospitalId(principal.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
        if (user.getRole() == Role.PATIENT) {
            return ResponseEntity.ok(appointmentRepository.findByPatient(user));
        } else if (user.getRole() == Role.DOCTOR) {
            return ResponseEntity.ok(appointmentRepository.findByDoctor(user));
        } else {
            return ResponseEntity.ok(appointmentRepository.findAll());
        }
    }

    @PostMapping("/appointments")
    public ResponseEntity<?> bookAppointment(@RequestBody Map<String, String> request, Principal principal) {
        try {
            String patientId = request.get("patientHospitalId");
            if (patientId == null && principal != null) {
                patientId = principal.getName();
            }
            User patient = userRepository.findByHospitalId(patientId)
                    .orElseThrow(() -> new RuntimeException("Patient ID not found"));
            String doctorId = request.get("doctorHospitalId");
            User doctor = userRepository.findByHospitalId(doctorId)
                    .orElseThrow(() -> new RuntimeException("Doctor ID not found"));

            Appointment app = new Appointment();
            app.setPatient(patient);
            app.setDoctor(doctor);
            app.setAppointmentDate(request.get("appointmentDate"));
            app.setTimeSlot(request.get("timeSlot"));
            app.setSymptoms(request.get("symptoms"));
            app.setAppointmentType(request.getOrDefault("appointmentType", "General Consultation"));
            app.setPriority(request.getOrDefault("priority", "Low"));

            Appointment saved = hospitalService.bookAppointment(app);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/appointments/{id}")
    public ResponseEntity<?> updateAppointment(@PathVariable Long id, @RequestBody Map<String, String> request) {
        try {
            Appointment app = appointmentRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Appointment not found"));
            if (request.containsKey("appointmentDate")) {
                app.setAppointmentDate(request.get("appointmentDate"));
            }
            if (request.containsKey("timeSlot")) {
                app.setTimeSlot(request.get("timeSlot"));
            }
            if (request.containsKey("symptoms")) {
                app.setSymptoms(request.get("symptoms"));
            }
            if (request.containsKey("status")) {
                app.setStatus(request.get("status"));
            }
            Appointment saved = appointmentRepository.save(app);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @DeleteMapping("/appointments/{id}")
    public ResponseEntity<?> cancelAppointment(@PathVariable Long id) {
        try {
            Appointment app = appointmentRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Appointment not found"));
            app.setStatus("CANCELLED");
            Appointment saved = appointmentRepository.save(app);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/prescriptions")
    public ResponseEntity<List<Appointment>> getPrescriptions(Principal principal) {
        List<Appointment> completed = appointmentRepository.findAll().stream()
                .filter(a -> a.getPrescription() != null && !a.getPrescription().trim().isEmpty())
                .collect(Collectors.toList());
        if (principal != null) {
            User user = userRepository.findByHospitalId(principal.getName())
                    .orElseThrow(() -> new RuntimeException("User not found"));
            if (user.getRole() == Role.PATIENT) {
                completed = completed.stream().filter(a -> a.getPatient().getId().equals(user.getId())).collect(Collectors.toList());
            } else if (user.getRole() == Role.DOCTOR) {
                completed = completed.stream().filter(a -> a.getDoctor().getId().equals(user.getId())).collect(Collectors.toList());
            }
        }
        return ResponseEntity.ok(completed);
    }

    @GetMapping("/labreports")
    public ResponseEntity<List<LabRequest>> getLabReports(Principal principal) {
        List<LabRequest> reports = labRequestRepository.findAll();
        if (principal != null) {
            User user = userRepository.findByHospitalId(principal.getName())
                    .orElseThrow(() -> new RuntimeException("User not found"));
            if (user.getRole() == Role.PATIENT) {
                reports = reports.stream().filter(r -> r.getPatient().getId().equals(user.getId())).collect(Collectors.toList());
            }
        }
        return ResponseEntity.ok(reports);
    }

    @GetMapping("/bills")
    public ResponseEntity<List<BillingRecord>> getBills(Principal principal) {
        List<BillingRecord> bills = billingRecordRepository.findAll();
        if (principal != null) {
            User user = userRepository.findByHospitalId(principal.getName())
                    .orElseThrow(() -> new RuntimeException("User not found"));
            if (user.getRole() == Role.PATIENT) {
                bills = bills.stream().filter(b -> b.getPatient().getId().equals(user.getId())).collect(Collectors.toList());
            }
        }
        return ResponseEntity.ok(bills);
    }
}

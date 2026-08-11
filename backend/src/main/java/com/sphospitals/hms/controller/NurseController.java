package com.sphospitals.hms.controller;

import com.sphospitals.hms.model.NursingRecord;
import com.sphospitals.hms.model.User;
import com.sphospitals.hms.repository.UserRepository;
import com.sphospitals.hms.service.HospitalService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/nurse")
@PreAuthorize("hasAnyRole('NURSE', 'DOCTOR', 'ADMIN')")
public class NurseController {

    @Autowired
    private HospitalService hospitalService;

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/vitals")
    public ResponseEntity<?> recordVitals(@RequestBody Map<String, Object> request, Principal principal) {
        try {
            String patientId = (String) request.get("patientHospitalId");
            User patient = userRepository.findByHospitalId(patientId)
                    .orElseThrow(() -> new RuntimeException("Patient ID " + patientId + " not found"));

            User nurse = null;
            if (principal != null) {
                nurse = userRepository.findByHospitalId(principal.getName()).orElse(null);
            }

            NursingRecord record = new NursingRecord();
            record.setPatient(patient);
            record.setNurse(nurse);
            record.setBloodPressure((String) request.getOrDefault("bloodPressure", "120/80 mmHg"));
            record.setPulseRate((String) request.getOrDefault("pulseRate", "72 bpm"));
            record.setTemperature((String) request.getOrDefault("temperature", "36.8 °C"));
            record.setSpo2((String) request.getOrDefault("spo2", "98%"));
            record.setBloodSugar((String) request.getOrDefault("bloodSugar", "95 mg/dL"));
            record.setHeight((String) request.getOrDefault("height", "172 cm"));
            record.setWeight((String) request.getOrDefault("weight", "70 kg"));
            if (request.containsKey("painLevel") && request.get("painLevel") != null) {
                record.setPainLevel(Integer.parseInt(request.get("painLevel").toString()));
            }

            record.setMarDetails((String) request.get("marDetails"));
            record.setInjectionSchedule((String) request.get("injectionSchedule"));
            record.setIvFluidMonitoring((String) request.get("ivFluidMonitoring"));
            record.setDressingRecord((String) request.get("dressingRecord"));
            record.setNursingNotes((String) request.get("nursingNotes"));
            record.setShiftReport((String) request.get("shiftReport"));
            record.setBedNumber((String) request.get("bedNumber"));
            record.setWardType((String) request.get("wardType"));

            NursingRecord saved = hospitalService.saveNursingRecord(record);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/vitals/{patientHospitalId}")
    public ResponseEntity<List<NursingRecord>> getPatientVitals(@PathVariable String patientHospitalId) {
        return ResponseEntity.ok(hospitalService.getPatientNursingRecords(patientHospitalId));
    }
}

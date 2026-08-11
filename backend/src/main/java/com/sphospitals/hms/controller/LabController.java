package com.sphospitals.hms.controller;

import com.sphospitals.hms.model.LabRequest;
import com.sphospitals.hms.model.User;
import com.sphospitals.hms.repository.LabRequestRepository;
import com.sphospitals.hms.repository.UserRepository;
import com.sphospitals.hms.service.HospitalService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/lab")
@PreAuthorize("hasAnyRole('LABORATORY', 'DOCTOR', 'ADMIN')")
public class LabController {

    @Autowired
    private HospitalService hospitalService;

    @Autowired
    private LabRequestRepository labRequestRepository;

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/requests")
    public ResponseEntity<List<LabRequest>> getLabRequests(@RequestParam(required = false) String status) {
        if (status != null && !status.trim().isEmpty()) {
            return ResponseEntity.ok(labRequestRepository.findByStatus(status));
        }
        return ResponseEntity.ok(labRequestRepository.findAll());
    }

    @PostMapping("/schedule")
    public ResponseEntity<?> scheduleLabRequest(@RequestBody ScheduleRequest request) {
        try {
            LabRequest scheduled = hospitalService.assignTechnicianAndSchedule(
                    request.getLabReqId(),
                    request.getTechnicianId(),
                    request.getAppointmentDate(),
                    request.getAppointmentTime(),
                    request.getRoomNumber()
            );
            return ResponseEntity.ok(scheduled);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/update-status")
    public ResponseEntity<?> updateLabStatus(@RequestBody Map<String, String> request) {
        try {
            Long reqId = Long.parseLong(request.get("labReqId"));
            String status = request.get("status");
            LabRequest labReq = labRequestRepository.findById(reqId)
                    .orElseThrow(() -> new RuntimeException("Lab Request not found"));

            if ("COLLECTED".equalsIgnoreCase(status) || "SCHEDULED".equalsIgnoreCase(status)) {
                if (labReq.getSampleId() == null) {
                    labReq.setSampleId("SMP-" + (1000 + reqId));
                }
                labReq.setSampleCollectedAt(LocalDateTime.now().toString());
            }

            labReq.setStatus(status.toUpperCase());
            LabRequest updated = labRequestRepository.save(labReq);
            hospitalService.logUserActivity("Lab Request LR-" + reqId + " status updated to " + status, "LAB");
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/upload-result")
    public ResponseEntity<?> uploadResult(@RequestBody Map<String, Object> request, Principal principal) {
        try {
            Long reqId = Long.parseLong(request.get("labReqId").toString());
            LabRequest labReq = labRequestRepository.findById(reqId)
                    .orElseThrow(() -> new RuntimeException("Lab Request not found: " + reqId));

            if (request.containsKey("result")) labReq.setResult((String) request.get("result"));
            if (request.containsKey("normalRangesJson")) labReq.setNormalRangesJson((String) request.get("normalRangesJson"));
            if (request.containsKey("doctorNotes")) labReq.setDoctorNotes((String) request.get("doctorNotes"));

            labReq.setStatus("COMPLETED");
            labReq.setCompletedAt(LocalDateTime.now().toString());

            if (principal != null) {
                User tech = userRepository.findByHospitalId(principal.getName()).orElse(null);
                if (tech != null) {
                    labReq.setTechnician(tech);
                    if (tech.getDigitalSignature() != null) {
                        labReq.setTechnicianSignature(tech.getDigitalSignature());
                    }
                }
            }

            LabRequest updated = labRequestRepository.save(labReq);
            hospitalService.logUserActivity("Diagnostic test results uploaded and verified for Lab Request LR-" + reqId, "LAB");
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    public static class ScheduleRequest {
        private Long labReqId;
        private String technicianId;
        private String appointmentDate;
        private String appointmentTime;
        private String roomNumber;

        public ScheduleRequest() {}

        public Long getLabReqId() { return labReqId; }
        public void setLabReqId(Long labReqId) { this.labReqId = labReqId; }

        public String getTechnicianId() { return technicianId; }
        public void setTechnicianId(String technicianId) { this.technicianId = technicianId; }

        public String getAppointmentDate() { return appointmentDate; }
        public void setAppointmentDate(String appointmentDate) { this.appointmentDate = appointmentDate; }

        public String getAppointmentTime() { return appointmentTime; }
        public void setAppointmentTime(String appointmentTime) { this.appointmentTime = appointmentTime; }

        public String getRoomNumber() { return roomNumber; }
        public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }
    }
}

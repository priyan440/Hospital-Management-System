package com.sphospitals.hms.controller;

import com.sphospitals.hms.model.HospitalSetting;
import com.sphospitals.hms.service.HospitalService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class SettingsController {

    @Autowired
    private HospitalService hospitalService;

    @GetMapping("/public/settings")
    public ResponseEntity<HospitalSetting> getPublicSettings() {
        return ResponseEntity.ok(hospitalService.getHospitalSetting());
    }

    @PutMapping("/admin/settings")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateSettings(@RequestBody HospitalSetting setting) {
        try {
            HospitalSetting updated = hospitalService.updateHospitalSetting(setting);
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
}

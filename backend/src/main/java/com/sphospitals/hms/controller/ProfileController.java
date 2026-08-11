package com.sphospitals.hms.controller;

import com.sphospitals.hms.model.User;
import com.sphospitals.hms.repository.UserRepository;
import com.sphospitals.hms.service.HospitalService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.Map;

@RestController
@RequestMapping("/api/profile")
@PreAuthorize("isAuthenticated()")
public class ProfileController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private HospitalService hospitalService;

    @GetMapping
    public ResponseEntity<?> getMyProfile(Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).body(Map.of("message", "Unauthorized"));
        }
        User user = userRepository.findByHospitalId(principal.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(user);
    }

    @PutMapping
    public ResponseEntity<?> updateProfile(@RequestBody Map<String, Object> updates, Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).body(Map.of("message", "Unauthorized"));
        }
        try {
            User updated = hospitalService.updateUserProfile(principal.getName(), updates);
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/photo")
    public ResponseEntity<?> updatePhoto(@RequestBody Map<String, String> request, Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).body(Map.of("message", "Unauthorized"));
        }
        try {
            String photoBase64 = request.get("photo");
            if (photoBase64 == null || photoBase64.trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("message", "Photograph data cannot be empty"));
            }
            User updated = hospitalService.updateProfilePhoto(principal.getName(), photoBase64);
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/signature")
    public ResponseEntity<?> updateSignature(@RequestBody Map<String, String> request, Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).body(Map.of("message", "Unauthorized"));
        }
        try {
            String signatureBase64 = request.get("signature");
            if (signatureBase64 == null || signatureBase64.trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("message", "Signature data cannot be empty"));
            }
            User updated = hospitalService.updateDigitalSignature(principal.getName(), signatureBase64);
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
}

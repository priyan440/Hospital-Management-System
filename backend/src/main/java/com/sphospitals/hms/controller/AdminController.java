package com.sphospitals.hms.controller;

import com.sphospitals.hms.model.User;
import com.sphospitals.hms.repository.UserRepository;
import com.sphospitals.hms.service.HospitalService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    @Autowired
    private HospitalService hospitalService;

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/stats")
    public ResponseEntity<?> getStats() {
        return ResponseEntity.ok(hospitalService.getAdminDashboardStats());
    }

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userRepository.findAll());
    }

    @PostMapping("/users")
    public ResponseEntity<?> createUser(@RequestBody User user) {
        try {
            User registered = hospitalService.registerUser(user);
            return ResponseEntity.ok(registered);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/logs")
    public ResponseEntity<?> getLogs() {
        return ResponseEntity.ok(hospitalService.getRecentLogs());
    }

    @GetMapping("/counters")
    public ResponseEntity<?> getCounters() {
        return ResponseEntity.ok(hospitalService.getAllCounters());
    }

    @PutMapping("/users/{hospitalId}/status")
    public ResponseEntity<?> updateUserStatus(@PathVariable String hospitalId, @RequestBody Map<String, String> request) {
        try {
            String status = request.get("status");
            hospitalService.updateUserStatus(hospitalId, status);
            return ResponseEntity.ok(Map.of("message", "User status updated successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @DeleteMapping("/users/{hospitalId}")
    public ResponseEntity<?> deleteUser(@PathVariable String hospitalId) {
        try {
            hospitalService.deleteUser(hospitalId);
            return ResponseEntity.ok(Map.of("message", "User deleted successfully"));
        } catch (org.springframework.dao.DataIntegrityViolationException e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Cannot delete user. This account has associated medical records, appointments, or billing history. Please disable the account instead."));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/users/{hospitalId}/reset-password")
    public ResponseEntity<?> resetPassword(@PathVariable String hospitalId, @RequestBody Map<String, String> request) {
        try {
            String newPassword = request.get("password");
            if (newPassword == null || newPassword.trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("message", "Password cannot be empty"));
            }
            hospitalService.resetPassword(hospitalId, newPassword);
            return ResponseEntity.ok(Map.of("message", "Password reset successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
}

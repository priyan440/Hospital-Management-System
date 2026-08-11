package com.sphospitals.hms.controller;

import com.sphospitals.hms.config.JwtService;
import com.sphospitals.hms.model.User;
import com.sphospitals.hms.service.HospitalService;
import com.sphospitals.hms.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private HospitalService hospitalService;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getHospitalId(), request.getPassword())
            );
        } catch (org.springframework.security.authentication.DisabledException e) {
            return ResponseEntity.status(403).body(Map.of("message", "Your account has been disabled. Please contact the administrator."));
        } catch (Exception e) {
            return ResponseEntity.status(401).body(Map.of("message", "Invalid Hospital ID or Password"));
        }

        User user = userRepository.findByHospitalId(request.getHospitalId())
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        hospitalService.logUserActivity("User " + user.getFullName() + " (" + user.getHospitalId() + ") logged in successfully", "LOGIN");

        String token = jwtService.generateToken(user);
        
        Map<String, Object> response = new HashMap<>();
        response.put("token", token);
        response.put("hospitalId", user.getHospitalId());
        response.put("fullName", user.getFullName());
        response.put("role", user.getRole().name());
        response.put("email", user.getEmail());
        response.put("phone", user.getPhone());
        response.put("specialization", user.getSpecialization());

        return ResponseEntity.ok(response);
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user) {
        try {
            if (userRepository.findByHospitalId(user.getHospitalId()).isPresent()) {
                return ResponseEntity.badRequest().body(Map.of("message", "User with Hospital ID already exists"));
            }
            User saved = hospitalService.registerUser(user);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @Autowired
    private org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;

    @PostMapping("/forgot-password/verify")
    public ResponseEntity<?> verifyForgotPassword(@RequestBody Map<String, String> request) {
        String hospitalId = request.get("hospitalId");
        String phone = request.get("phone");
        if (hospitalId == null || phone == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Hospital ID and Phone number are required"));
        }
        java.util.Optional<User> userOpt = userRepository.findByHospitalId(hospitalId);
        if (userOpt.isPresent() && phone.equals(userOpt.get().getPhone())) {
            String otp = "123456";
            return ResponseEntity.ok(Map.of(
                "message", "OTP sent successfully to " + phone,
                "otp", otp
            ));
        } else {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid Hospital ID or registered mobile number."));
        }
    }

    @PostMapping("/forgot-password/reset")
    public ResponseEntity<?> resetForgotPassword(@RequestBody Map<String, String> request) {
        String hospitalId = request.get("hospitalId");
        String phone = request.get("phone");
        String password = request.get("password");
        if (hospitalId == null || phone == null || password == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Missing required fields"));
        }
        java.util.Optional<User> userOpt = userRepository.findByHospitalId(hospitalId);
        if (userOpt.isPresent() && phone.equals(userOpt.get().getPhone())) {
            User user = userOpt.get();
            user.setPassword(passwordEncoder.encode(password));
            userRepository.save(user);
            hospitalService.logUserActivity("Reset password via Forgot Password flow for user " + user.getFullName() + " (" + user.getHospitalId() + ")", "SYSTEM");
            return ResponseEntity.ok(Map.of("message", "Password reset successfully. You can now login with your new password."));
        } else {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid request details."));
        }
    }

    public static class LoginRequest {
        private String hospitalId;
        private String password;

        public LoginRequest() {}

        public String getHospitalId() { return hospitalId; }
        public void setHospitalId(String hospitalId) { this.hospitalId = hospitalId; }

        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }
}

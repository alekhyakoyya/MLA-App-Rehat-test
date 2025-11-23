package com.authservice.auth.controller;

import com.authservice.auth.model.User;
import com.authservice.auth.repository.UserRepository;

import java.util.Map;
import java.util.Random;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

@RestController
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private Map<String, String> tokenStore = new ConcurrentHashMap<>();

    @Autowired
    private RestTemplate restTemplate;
    
    @Value("${NOTIFICATION_SERVICE_URL}")
    private String notificationServiceUrl;

    @PostMapping("/signup")
    public ResponseEntity<?> registerUser(@RequestBody User user) {
        if (userRepository.existsByUsername(user.getUsername())) {
            return ResponseEntity.badRequest().body("User already exists - please log in");
        }
        if (userRepository.existsByContact(user.getContact())) {
            return ResponseEntity.badRequest().body("Email or mobile number already registered");
        }
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        userRepository.save(user);
        return ResponseEntity.ok("User registered successfully!");
    }

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@RequestBody User user) {
        User existingUser = userRepository.findByUsername(user.getUsername());

        if (existingUser != null && passwordEncoder.matches(user.getPassword(), existingUser.getPassword())) {
            return ResponseEntity.ok("User authenticated");
        } else {
            return ResponseEntity.status(401).body("Invalid credentials");
        }
    }

    @PostMapping("/send-reset-token")
    public ResponseEntity<?> sendResetToken(@RequestBody Map<String, String> payload) {
        String username = payload.get("username");
        User user = userRepository.findByUsername(username);
        if (user == null) {
            return ResponseEntity.badRequest().body("User not found");
        }
        String contact = user.getContact();
        String token = String.valueOf(new Random().nextInt(900000) + 100000); // 6-digit token
        tokenStore.put(username, token);
        String masked = maskContact(contact);

        String messageBody = "Your password reset token for Fitzy is: " + token;

        try {
            if (contact.contains("@")) {
                String subject = "Your Fitzy Password Reset Token";
                sendNotification(notificationServiceUrl + "/send-email", Map.of("to_email", contact, "subject", subject, "message", messageBody));
                System.out.println("Password reset email initiated for: " + contact);
            } else {
                sendNotification(notificationServiceUrl + "/send-sms", Map.of("to_number", contact, "message", messageBody));
                System.out.println("Password reset SMS initiated for: " + contact);
            }
        } catch (Exception e) {
            System.err.println("Failed to send notification for user " + username + ". Error: " + e.getMessage());
            // Depending on policy, you might want to return an error to the user.
            // For now, we'll proceed so the user can still see the masked contact.
        }

        return ResponseEntity.ok(masked);
    }

    private void sendNotification(String url, Map<String, String> body) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, String>> entity = new HttpEntity<>(body, headers);
        restTemplate.postForEntity(url, entity, String.class);
    }

    @PostMapping("/verify-reset-token")
    public ResponseEntity<?> verifyToken(@RequestBody Map<String, String> payload) {
        String username = payload.get("username");
        String token = payload.get("token");
        String storedToken = tokenStore.get(username);
        if (storedToken != null && storedToken.equals(token)) {
            return ResponseEntity.ok("valid");
        } else {
            return ResponseEntity.status(400).body("invalid");
        }
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> payload) {
        String username = payload.get("username");
        String token = payload.get("token");
        String newPassword = payload.get("newPassword");
        String storedToken = tokenStore.get(username);
        if (storedToken == null || !storedToken.equals(token)) {
            return ResponseEntity.badRequest().body("Invalid or expired token");
        }
        User user = userRepository.findByUsername(username);
        if (user == null) {
            return ResponseEntity.badRequest().body("User not found");
        }
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
        tokenStore.remove(username);
        return ResponseEntity.ok("Password reset successful");
    }

    private String maskContact(String contact) {
        if (contact.contains("@")) {
            return contact.replaceAll("(?<=.{3}).(?=.*@)", "*");
        } else {
            return contact.replaceAll("(?<=\\d{2})\\d(?=\\d{2})", "*");
        }
    }


}

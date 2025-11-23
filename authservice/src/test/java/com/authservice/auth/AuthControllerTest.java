package com.authservice.auth;

import com.authservice.auth.controller.AuthController;
import com.authservice.auth.model.User;
import com.authservice.auth.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.client.RestTemplate;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@AutoConfigureMockMvc(addFilters = false)
@WebMvcTest(AuthController.class)
@TestPropertySource(properties = {"NOTIFICATION_SERVICE_URL=http://localhost:5001"})
public class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private UserRepository userRepository;

    @MockBean
    private PasswordEncoder passwordEncoder;

    @MockBean
    private RestTemplate restTemplate; // Mock RestTemplate to avoid actual HTTP calls

    @MockBean
    private Map<String, String> tokenStore;

    @Autowired
    private ObjectMapper objectMapper;
    private User user;

    @BeforeEach
    void setUp() {
        user = new User();
        user.setUsername("testuser");
        user.setPassword("password");
        user.setContact("test@example.com");

        // Configure the mocked RestTemplate to return a successful response
        when(restTemplate.postForEntity(eq("http://localhost:5001/send-email"), any(), eq(String.class)))
                .thenReturn(new ResponseEntity<>("Notification sent", HttpStatus.OK));
        when(restTemplate.postForEntity(eq("http://localhost:5001/send-sms"), any(), eq(String.class)))
                .thenReturn(new ResponseEntity<>("Notification sent", HttpStatus.OK));
    }

    @AfterEach
    void tearDown() {
        reset(tokenStore); // Reset the mock after each test
    }

    @Test
    void registerUser_Success() throws Exception {
        when(userRepository.existsByUsername(user.getUsername())).thenReturn(false);
        when(userRepository.existsByContact(user.getContact())).thenReturn(false);
        when(passwordEncoder.encode(user.getPassword())).thenReturn("encodedPassword");
        when(userRepository.save(any(User.class))).thenReturn(user);

        mockMvc.perform(post("/api/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(user)))
                .andExpect(status().isOk())
                .andExpect(content().string("User registered successfully!"));
    }

    @Test
    void registerUser_UsernameAlreadyExists() throws Exception {
        when(userRepository.existsByUsername(user.getUsername())).thenReturn(true);

        mockMvc.perform(post("/api/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(user)))
                .andExpect(status().isBadRequest())
                .andExpect(content().string("User already exists - please log in"));
    }

    @Test
    void registerUser_ContactAlreadyExists() throws Exception {
        when(userRepository.existsByUsername(user.getUsername())).thenReturn(false);
        when(userRepository.existsByContact(user.getContact())).thenReturn(true);

        mockMvc.perform(post("/api/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(user)))
                .andExpect(status().isBadRequest())
                .andExpect(content().string("Email or mobile number already registered"));
    }

    @Test
    void authenticateUser_Success() throws Exception {
        User existingUser = new User();
        existingUser.setUsername("testuser");
        existingUser.setPassword("encodedPassword");

        when(userRepository.findByUsername("testuser")).thenReturn(existingUser);
        when(passwordEncoder.matches("password", "encodedPassword")).thenReturn(true);

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(user)))
                .andExpect(status().isOk())
                .andExpect(content().string("User authenticated"));
    }

    @Test
    void authenticateUser_InvalidCredentials() throws Exception {
        when(userRepository.findByUsername("testuser")).thenReturn(null);

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(user)))
                .andExpect(status().isUnauthorized())
                .andExpect(content().string("Invalid credentials"));
    }

    @Test
    void sendResetToken_UserFound() throws Exception {
        when(userRepository.findByUsername(user.getUsername())).thenReturn(user);

        mockMvc.perform(post("/api/auth/send-reset-token")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("username", user.getUsername()))))
                .andExpect(status().isOk())
                .andExpect(content().string("tes*@example.com"));
    }

    @Test
    void sendResetToken_UserNotFound() throws Exception {
        when(userRepository.findByUsername("nouser")).thenReturn(null);

        mockMvc.perform(post("/api/auth/send-reset-token")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("username", "nouser"))))
                .andExpect(status().isBadRequest())
                .andExpect(content().string("User not found"));
    }

    @Test
    void verifyToken_InvalidToken() throws Exception {
        // Setup: mock the token store to return a different token
        when(tokenStore.get(user.getUsername())).thenReturn("123456");
        Map<String, String> payload = Map.of("username", user.getUsername(), "token", "wrongtoken");

        mockMvc.perform(post("/api/auth/verify-reset-token")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isBadRequest())
                .andExpect(content().string("invalid"));
    }

    @Test
    void verifyToken_Valid() throws Exception {
        // Setup: mock the token store to return the correct token
        String validToken = "123456";
        when(tokenStore.get(user.getUsername())).thenReturn(validToken);

        Map<String, String> payload = Map.of("username", user.getUsername(), "token", validToken);

        // Execute and Assert
        mockMvc.perform(post("/api/auth/verify-reset-token")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isOk())
                .andExpect(content().string("valid"));
    }

    @Test
    void resetPassword_InvalidToken() throws Exception {
        // Setup: mock the token store to return null (or a different token)
        when(tokenStore.get(user.getUsername())).thenReturn(null);
        Map<String, String> payload = Map.of(
                "username", user.getUsername(),
                "token", "invalidtoken",
                "newPassword", "newPassword123"
        );

        mockMvc.perform(post("/api/auth/reset-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isBadRequest())
                .andExpect(content().string("Invalid or expired token"));
    }

    @Test
    void resetPassword_UserNotFound() throws Exception {
        // Setup: Token is valid, but user will not be found
        String validToken = "123456";
        when(tokenStore.get(user.getUsername())).thenReturn(validToken);
        when(userRepository.findByUsername(user.getUsername())).thenReturn(null);

        Map<String, String> payload = Map.of(
                "username", user.getUsername(),
                "token", validToken,
                "newPassword", "newPassword123"
        );
        mockMvc.perform(post("/api/auth/reset-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isBadRequest())
                .andExpect(content().string("User not found"));
    }

    @Test
    void resetPassword_Success() throws Exception {
        // Setup: Token is valid and user exists
        String validToken = "654321";
        when(tokenStore.get(user.getUsername())).thenReturn(validToken);
        when(userRepository.findByUsername(user.getUsername())).thenReturn(user);
        when(passwordEncoder.encode("newPassword123")).thenReturn("newEncodedPassword");

        Map<String, String> payload = Map.of(
                "username", user.getUsername(),
                "token", validToken,
                "newPassword", "newPassword123"
        );

        // Execute and Assert
        mockMvc.perform(post("/api/auth/reset-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isOk())
                .andExpect(content().string("Password reset successful"));
    }
}

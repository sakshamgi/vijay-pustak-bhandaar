package com.vijaypustak.backend;

import com.vijaypustak.backend.entity.User;
import com.vijaypustak.backend.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class AuthSecurityTests extends BackendIntegrationTestBase {

    @Autowired
    private UserRepository userRepository;

    @Test
    void registersHashesPasswordWithBcryptAndLogsIn() throws Exception {
        String email = "student-auth@example.com";
        String rawPassword = "StrongPassword123";

        String token = registerCustomerAndGetToken("Asha Student", email, rawPassword);
        assertThat(token).isNotBlank();

        // Password stored hashed via BCrypt, never plaintext, and role forced to CUSTOMER
        User saved = userRepository.findByEmailIgnoreCase(email).orElseThrow();
        assertThat(saved.getPasswordHash()).startsWith("$2");
        assertThat(saved.getPasswordHash()).isNotEqualTo(rawPassword);
        assertThat(saved.getRole().name()).isEqualTo("CUSTOMER");

        // Duplicate registration rejected with 409
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Duplicate User",
                                "email", email,
                                "password", rawPassword
                        ))))
                .andExpect(status().isConflict());

        // Login succeeds and JWT authenticates /me
        String loginToken = loginAndGetToken(email, rawPassword);
        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + loginToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(email))
                .andExpect(jsonPath("$.role").value("CUSTOMER"));
    }

    @Test
    void rejectsInvalidCredentialsAndUnauthenticatedProfileAccess() throws Exception {
        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error").value("UNAUTHORIZED"));

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "nonexistent@example.com",
                                "password", "WrongPass999"
                        ))))
                .andExpect(status().isUnauthorized());
    }
}

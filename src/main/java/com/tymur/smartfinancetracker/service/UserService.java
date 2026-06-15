package com.tymur.smartfinancetracker.service;

import com.tymur.smartfinancetracker.model.User;
import com.tymur.smartfinancetracker.repository.UserRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public User saveUser(User user) {
        if (user.getName() == null || user.getName().trim().isEmpty()) {
            throw new RuntimeException("User name is required");
        }

        if (user.getEmail() == null || user.getEmail().trim().isEmpty()) {
            throw new RuntimeException("User email is required");
        }

        if (user.getPassword() == null || user.getPassword().trim().isEmpty()) {
            throw new RuntimeException("User password is required");
        }

        String normalizedEmail = user.getEmail().trim();

        Optional<User> existingUser = userRepository.findByEmail(normalizedEmail);

        if (existingUser.isPresent()) {
            throw new RuntimeException("User with this email already exists");
        }

        String hashedPassword = passwordEncoder.encode(user.getPassword());

        user.setName(user.getName().trim());
        user.setEmail(normalizedEmail);
        user.setPassword(hashedPassword);

        return userRepository.save(user);
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public Optional<User> getUserById(Long id) {
        return userRepository.findById(id);
    }

    public Optional<User> getUserByEmail(String email) {
        if (email == null || email.trim().isEmpty()) {
            return Optional.empty();
        }

        return userRepository.findByEmail(email.trim());
    }

    public User updateEmail(String currentEmail, String newEmail) {
        if (currentEmail == null || currentEmail.trim().isEmpty()) {
            throw new RuntimeException("Current email is required");
        }

        if (newEmail == null || newEmail.trim().isEmpty()) {
            throw new RuntimeException("New email is required");
        }

        String normalizedCurrentEmail = currentEmail.trim();
        String normalizedNewEmail = newEmail.trim();

        if (!normalizedNewEmail.contains("@")) {
            throw new RuntimeException("Invalid email");
        }

        if (normalizedCurrentEmail.equalsIgnoreCase(normalizedNewEmail)) {
            throw new RuntimeException("New email is the same as current email");
        }

        Optional<User> userWithNewEmail = userRepository.findByEmail(normalizedNewEmail);

        if (userWithNewEmail.isPresent()) {
            throw new RuntimeException("User with this email already exists");
        }

        User user = userRepository.findByEmail(normalizedCurrentEmail)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + normalizedCurrentEmail));

        user.setEmail(normalizedNewEmail);

        return userRepository.save(user);
    }

    public boolean login(String email, String password) {
        if (email == null || email.trim().isEmpty()) {
            return false;
        }

        if (password == null || password.isEmpty()) {
            return false;
        }

        String normalizedEmail = email.trim();
        Optional<User> userOptional = userRepository.findByEmail(normalizedEmail);

        if (userOptional.isEmpty()) {
            return false;
        }

        User user = userOptional.get();
        String storedPassword = user.getPassword();

        if (storedPassword == null || storedPassword.trim().isEmpty()) {
            return false;
        }

        storedPassword = storedPassword.trim();

        try {
            return passwordEncoder.matches(password, storedPassword);
        } catch (Exception exception) {
            return false;
        }
    }

    public String requestPasswordReset(String email) {
        if (email == null || email.trim().isEmpty()) {
            throw new RuntimeException("Email is required");
        }

        String normalizedEmail = email.trim();

        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + normalizedEmail));

        String resetToken = generateResetToken();

        user.setResetToken(resetToken);
        user.setResetTokenExpiry(LocalDateTime.now().plusMinutes(15));

        userRepository.save(user);

        return resetToken;
    }

    public String resetPassword(String token, String newPassword) {
        if (token == null || token.trim().isEmpty()) {
            throw new RuntimeException("Reset token is required");
        }

        if (newPassword == null || newPassword.trim().isEmpty()) {
            throw new RuntimeException("New password is required");
        }

        if (newPassword.length() < 4) {
            throw new RuntimeException("New password must be at least 4 characters long");
        }

        String normalizedToken = token.trim();

        User user = userRepository.findAll().stream()
                .filter(existingUser -> normalizedToken.equals(existingUser.getResetToken()))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Invalid reset token"));

        if (user.getResetTokenExpiry() == null || user.getResetTokenExpiry().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Reset token has expired");
        }

        String encodedPassword = passwordEncoder.encode(newPassword);

        user.setPassword(encodedPassword);
        user.setResetToken(null);
        user.setResetTokenExpiry(null);

        userRepository.save(user);

        return "Password reset successful";
    }

    private String generateResetToken() {
        return UUID.randomUUID().toString();
    }
}
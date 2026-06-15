package com.tymur.smartfinancetracker.controller;

import com.tymur.smartfinancetracker.model.User;
import com.tymur.smartfinancetracker.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;


// ==================================================
// USER CONTROLLER
// REST API controller for user account operations.
//
// Responsibilities:
// 1. Register a new user
// 2. Return user data
// 3. Authenticate a user
// 4. Update a user's email address
// 5. Request a password reset token
// 6. Reset a user's password
// ==================================================

@RestController
@RequestMapping("/users")
public class UserController {

    private final UserService userService;


    // ==================================================
    // BLOCK 1 — CONSTRUCTOR
    // Injects UserService through constructor injection.
    // ==================================================

    public UserController(UserService userService) {
        this.userService = userService;
    }


    // ==================================================
    // BLOCK 2 — CREATE USER / REGISTER
    // Creates a new user account.
    //
    // Endpoint:
    // POST /users
    // ==================================================

    @PostMapping
    public ResponseEntity<?> addUser(@RequestBody User user) {
        try {
            User savedUser = userService.saveUser(user);
            return ResponseEntity.ok(savedUser);
        } catch (RuntimeException exception) {
            return ResponseEntity.badRequest().body(exception.getMessage());
        }
    }


    // ==================================================
    // BLOCK 3 — GET ALL USERS
    // Returns all registered users.
    //
    // Endpoint:
    // GET /users
    // ==================================================

    @GetMapping
    public List<User> getAllUsers() {
        return userService.getAllUsers();
    }


    // ==================================================
    // BLOCK 4 — GET USER BY ID
    // Returns one user by database id.
    //
    // Endpoint:
    // GET /users/{id}
    // ==================================================

    @GetMapping("/{id}")
    public Optional<User> getUserById(@PathVariable Long id) {
        return userService.getUserById(id);
    }


    // ==================================================
    // BLOCK 5 — LOGIN
    // Authenticates a user by email and password.
    //
    // Endpoint:
    // POST /users/login
    // ==================================================

    @PostMapping("/login")
    public ResponseEntity<String> loginUser(@RequestBody User user) {
        try {
            boolean success = userService.login(
                    user.getEmail(),
                    user.getPassword()
            );

            if (success) {
                return ResponseEntity.ok("Login successful");
            }

            return ResponseEntity.badRequest().body("Invalid email or password");
        } catch (RuntimeException exception) {
            return ResponseEntity.badRequest().body(exception.getMessage());
        }
    }


    // ==================================================
    // BLOCK 6 — UPDATE EMAIL
    // Updates the email address of the current user.
    //
    // Expected request body:
    // {
    //   "currentEmail": "old@email.com",
    //   "newEmail": "new@email.com"
    // }
    //
    // Endpoint:
    // PUT /users/email
    // ==================================================

    @PutMapping("/email")
    public ResponseEntity<?> updateEmail(@RequestBody UpdateEmailRequest request) {
        try {
            User updatedUser = userService.updateEmail(
                    request.getCurrentEmail(),
                    request.getNewEmail()
            );

            return ResponseEntity.ok(updatedUser);
        } catch (RuntimeException exception) {
            return ResponseEntity.badRequest().body(exception.getMessage());
        }
    }


    // ==================================================
    // BLOCK 7 — REQUEST PASSWORD RESET TOKEN
    // Creates or returns a password reset token for a user.
    //
    // Endpoint:
    // POST /users/request-password-reset
    // ==================================================

    @PostMapping("/request-password-reset")
    public ResponseEntity<String> requestPasswordReset(@RequestBody PasswordResetRequest request) {
        try {
            String result = userService.requestPasswordReset(request.getEmail());
            return ResponseEntity.ok(result);
        } catch (RuntimeException exception) {
            return ResponseEntity.badRequest().body(exception.getMessage());
        }
    }


    // ==================================================
    // BLOCK 8 — RESET PASSWORD
    // Resets the user password using a reset token.
    //
    // Endpoint:
    // POST /users/reset-password
    // ==================================================

    @PostMapping("/reset-password")
    public ResponseEntity<String> resetPassword(@RequestBody ResetPasswordRequest request) {
        try {
            String result = userService.resetPassword(
                    request.getToken(),
                    request.getNewPassword()
            );

            return ResponseEntity.ok(result);
        } catch (RuntimeException exception) {
            return ResponseEntity.badRequest().body(exception.getMessage());
        }
    }


    // ==================================================
    // BLOCK 9 — DTO: UPDATE EMAIL REQUEST
    // Request body model for updating a user's email address.
    // ==================================================

    public static class UpdateEmailRequest {
        private String currentEmail;
        private String newEmail;

        public String getCurrentEmail() {
            return currentEmail;
        }

        public void setCurrentEmail(String currentEmail) {
            this.currentEmail = currentEmail;
        }

        public String getNewEmail() {
            return newEmail;
        }

        public void setNewEmail(String newEmail) {
            this.newEmail = newEmail;
        }
    }


    // ==================================================
    // BLOCK 10 — DTO: PASSWORD RESET REQUEST
    // Request body model for requesting a password reset token.
    // ==================================================

    public static class PasswordResetRequest {
        private String email;

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }
    }


    // ==================================================
    // BLOCK 11 — DTO: RESET PASSWORD REQUEST
    // Request body model for resetting a password with a token.
    // ==================================================

    public static class ResetPasswordRequest {
        private String token;
        private String newPassword;

        public String getToken() {
            return token;
        }

        public void setToken(String token) {
            this.token = token;
        }

        public String getNewPassword() {
            return newPassword;
        }

        public void setNewPassword(String newPassword) {
            this.newPassword = newPassword;
        }
    }
}

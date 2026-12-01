package com.autharena.security;

import com.autharena.audit.AuditService;
import com.autharena.users.Role;
import com.autharena.users.RoleRepository;
import com.autharena.users.User;
import com.autharena.users.UserRepository;
import java.util.Map;
import java.util.Set;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;
    private final AuditService auditService;
    private final PasswordResetService passwordResetService;

    @Autowired
    public AuthController(UserRepository userRepository, RoleRepository roleRepository,
                          JwtService jwtService, PasswordEncoder passwordEncoder,
                          AuditService auditService, PasswordResetService passwordResetService) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.jwtService = jwtService;
        this.passwordEncoder = passwordEncoder;
        this.auditService = auditService;
        this.passwordResetService = passwordResetService;
    }

    @PostMapping("/register")
    public ResponseEntity<Map<String, String>> register(@RequestBody RegisterRequest req) {
        if (userRepository.existsByUsername(req.username())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Username already exists"));
        }
        User user = new User();
        user.setUsername(req.username());
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setEmail(req.email());
        Role role = roleRepository.findByName(Role.RoleName.valueOf(req.role()));
        if (role == null) {
            role = roleRepository.findByName(Role.RoleName.VIEWER);
        }
        if (role == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Role not found"));
        }
        user.setRoles(Set.of(role));
        userRepository.save(user);
        auditService.log(user.getUsername(), "REGISTER", "USER", user.getId().toString(), "New user registered with role " + role.getName().name());
        String token = jwtService.generateToken(user.getUsername(), user.getId(), role.getName().name());
        return ResponseEntity.ok(Map.of("token", token, "username", user.getUsername(), "role", role.getName().name()));
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, String>> login(@RequestBody LoginRequest req) {
        User user = userRepository.findByUsername(req.username());
        if (user == null || !passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid credentials"));
        }
        String roleName = user.getRoles().isEmpty() ? "VIEWER" : user.getRoles().iterator().next().getName().name();
        auditService.log(user.getUsername(), "LOGIN", "USER", user.getId().toString(), "User logged in with role " + roleName);
        String token = jwtService.generateToken(user.getUsername(), user.getId(), roleName);
        return ResponseEntity.ok(Map.of("token", token, "username", user.getUsername(), "role", roleName));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, String>> forgotPassword(@RequestBody ForgotPasswordRequest req) {
        User user = userRepository.findFirstByEmail(req.email());
        if (user == null) {
            return ResponseEntity.ok(Map.of("message", "If the email exists, a reset link has been sent"));
        }
        String resetUrl = passwordResetService.createAndSendResetToken(user.getEmail(), user.getUsername());
        auditService.log(user.getUsername(), "FORGOT_PASSWORD", "USER", user.getId().toString(), "Password reset requested");
        return ResponseEntity.ok(Map.of("message", "If the email exists, a reset link has been sent", "resetUrl", resetUrl));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<Map<String, String>> resetPassword(@RequestBody ResetPasswordRequest req) {
        if (!passwordResetService.validateToken(req.token())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid or expired token"));
        }
        String email = passwordResetService.getEmailForToken(req.token());
        User user = userRepository.findFirstByEmail(email);
        if (user == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "User not found"));
        }
        user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        userRepository.save(user);
        passwordResetService.invalidateToken(req.token());
        auditService.log(user.getUsername(), "RESET_PASSWORD", "USER", user.getId().toString(), "Password reset completed");
        return ResponseEntity.ok(Map.of("message", "Password has been reset successfully"));
    }

    public record RegisterRequest(String username, String password, String email, String role) {}
    public record LoginRequest(String username, String password) {}
    public record ForgotPasswordRequest(String email) {}
    public record ResetPasswordRequest(String token, String newPassword) {}
}
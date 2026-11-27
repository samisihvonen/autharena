package com.autharena.security;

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

    @Autowired
    public AuthController(UserRepository userRepository, RoleRepository roleRepository,
                          JwtService jwtService, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.jwtService = jwtService;
        this.passwordEncoder = passwordEncoder;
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
        String token = jwtService.generateToken(user.getUsername(), user.getId(), roleName);
        return ResponseEntity.ok(Map.of("token", token, "username", user.getUsername(), "role", roleName));
    }

    public record RegisterRequest(String username, String password, String email, String role) {}
    public record LoginRequest(String username, String password) {}
}
package com.autharena.security;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class PasswordResetService {

    private static final long TOKEN_TTL_MS = 30 * 60 * 1000;

    private final Map<String, TokenEntry> tokens = new ConcurrentHashMap<>();
    private final JavaMailSender mailSender;

    @Autowired
    public PasswordResetService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public String createAndSendResetToken(String email, String username) {
        String token = UUID.randomUUID().toString().replace("-", "");
        tokens.put(token, new TokenEntry(email, System.currentTimeMillis() + TOKEN_TTL_MS));
        String resetUrl = "http://localhost:5173/reset-password?token=" + token;
        System.out.println("[PasswordReset] Reset requested for " + email + " (user: " + username + ")");
        System.out.println("[PasswordReset] Reset URL: " + resetUrl);
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(email);
            message.setSubject("Auth-Arena Password Reset");
            message.setText("Hello " + username + ",\n\nA password reset was requested.\nReset your password (valid 30 min):\n" + resetUrl + "\n\nIf you did not request this, ignore this email.");
            mailSender.send(message);
            System.out.println("[PasswordReset] Email sent to " + email);
        } catch (Exception e) {
            System.out.println("[PasswordReset] Email send failed: " + e.getMessage());
        }
        return resetUrl;
    }

    public boolean validateToken(String token) {
        TokenEntry entry = tokens.get(token);
        if (entry == null) return false;
        if (System.currentTimeMillis() > entry.expiresAt) {
            tokens.remove(token);
            return false;
        }
        return true;
    }

    public String getEmailForToken(String token) {
        TokenEntry entry = tokens.get(token);
        return entry != null ? entry.email : null;
    }

    public void invalidateToken(String token) {
        tokens.remove(token);
    }

    private record TokenEntry(String email, long expiresAt) {}
}
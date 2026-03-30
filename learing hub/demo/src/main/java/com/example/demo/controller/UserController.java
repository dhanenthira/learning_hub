package com.example.demo.controller;

import com.example.demo.model.User;
import com.example.demo.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    // ========================
    // LOGIN
    // ========================
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        String username = body.get("username");
        String password = body.get("password");
        String role = body.get("role");

        if (username == null || password == null || role == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Missing username, password, or role."));
        }

        Optional<User> userOpt = userRepository.findByUsernameAndPassword(username, password);

        if (userOpt.isEmpty()) {
            return ResponseEntity.status(401).body(Map.of("error", "Invalid username or password."));
        }

        User user = userOpt.get();

        // Check role matches
        if (!user.getRole().equalsIgnoreCase(role)) {
            return ResponseEntity.status(401).body(Map.of("error", "Invalid credentials for this role."));
        }

        // Check status for non-admin users
        if (!role.equalsIgnoreCase("admin") &&
            (user.getStatus().equalsIgnoreCase("Inactive") || user.getStatus().equalsIgnoreCase("Pending"))) {
            return ResponseEntity.status(403).body(Map.of("error", "Your account is inactive. Contact admin."));
        }

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Login successful");
        response.put("user", user);
        return ResponseEntity.ok(response);
    }

    // ========================
    // ADD MEMBER (Admin only)
    // ========================
    @PostMapping("/members")
    public ResponseEntity<?> addMember(@RequestBody User user) {
        // Check if username already exists
        Optional<User> existing = userRepository.findByUsername(user.getUsername());
        if (existing.isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Username already exists."));
        }

        user.setStatus("Active");
        User saved = userRepository.save(user);
        return ResponseEntity.ok(Map.of("message", "Member added successfully!", "user", saved));
    }

    // ========================
    // GET MEMBERS BY ROLE
    // ========================
    @GetMapping("/members")
    public ResponseEntity<List<User>> getMembersByRole(@RequestParam String role) {
        List<User> users = userRepository.findByRole(role);
        return ResponseEntity.ok(users);
    }

    // ========================
    // GET ALL MEMBERS
    // ========================
    @GetMapping("/members/all")
    public ResponseEntity<List<User>> getAllMembers() {
        return ResponseEntity.ok(userRepository.findAll());
    }

    // ========================
    // UPDATE MEMBER
    // ========================
    @PutMapping("/members/{id}")
    public ResponseEntity<?> updateMember(@PathVariable Long id, @RequestBody User updatedUser) {
        Optional<User> userOpt = userRepository.findById(id);
        if (userOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        User user = userOpt.get();
        if (updatedUser.getName() != null) user.setName(updatedUser.getName());
        if (updatedUser.getEmail() != null) user.setEmail(updatedUser.getEmail());
        if (updatedUser.getDept() != null) user.setDept(updatedUser.getDept());
        if (updatedUser.getCourse() != null) user.setCourse(updatedUser.getCourse());
        if (updatedUser.getStatus() != null) user.setStatus(updatedUser.getStatus());
        if (updatedUser.getPassword() != null && !updatedUser.getPassword().isEmpty()) {
            user.setPassword(updatedUser.getPassword());
        }

        User saved = userRepository.save(user);
        return ResponseEntity.ok(Map.of("message", "Member updated successfully!", "user", saved));
    }

    // ========================
    // DELETE MEMBER
    // ========================
    @DeleteMapping("/members/{id}")
    public ResponseEntity<?> deleteMember(@PathVariable Long id) {
        if (!userRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        userRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Member deleted successfully!"));
    }
}

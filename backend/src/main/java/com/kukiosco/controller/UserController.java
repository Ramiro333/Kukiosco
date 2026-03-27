package com.kukiosco.controller;

import com.kukiosco.model.Role;
import com.kukiosco.model.User;
import com.kukiosco.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userService.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<User> getUserById(@PathVariable Long id) {
        return userService.findById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> createUser(@RequestBody Map<String, Object> request) {
        try {
            User user = new User();
            user.setUsername((String) request.get("username"));
            user.setPassword((String) request.get("password"));
            user.setName((String) request.get("name"));
            user.setEmail((String) request.get("email"));
            user.setPhone((String) request.get("phone"));
            
            if (request.containsKey("role")) {
                Object roleValue = request.get("role");
                if (roleValue instanceof Number) {
                    Long roleId = ((Number) roleValue).longValue();
                    Optional<Role> role = userService.findRoleById(roleId);
                    if (role.isPresent()) {
                        user.setRole(role.get());
                    }
                }
            }
            
            User saved = userService.save(user);
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateUser(@PathVariable Long id, @RequestBody Map<String, Object> request) {
        try {
            User existing = userService.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
            
            if (request.containsKey("username")) {
                existing.setUsername((String) request.get("username"));
            }
            if (request.containsKey("name")) {
                existing.setName((String) request.get("name"));
            }
            if (request.containsKey("email")) {
                existing.setEmail((String) request.get("email"));
            }
            if (request.containsKey("phone")) {
                existing.setPhone((String) request.get("phone"));
            }
            if (request.containsKey("password") && request.get("password") != null) {
                String password = (String) request.get("password");
                if (!password.isEmpty()) {
                    existing.setPassword(password);
                }
            }
            if (request.containsKey("role")) {
                Object roleValue = request.get("role");
                if (roleValue instanceof Number) {
                    Long roleId = ((Number) roleValue).longValue();
                    Optional<Role> role = userService.findRoleById(roleId);
                    if (role.isPresent()) {
                        existing.setRole(role.get());
                    }
                }
            }
            
            User updated = userService.save(existing);
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        try {
            userService.deleteById(id);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credentials) {
        String username = credentials.get("username");
        String password = credentials.get("password");
        
        if (username == null || password == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Username and password required"));
        }
        
        return userService.findByUsername(username)
            .map(user -> {
                if (userService.authenticate(username, password)) {
                    return ResponseEntity.ok(Map.of(
                        "id", user.getId(),
                        "username", user.getUsername(),
                        "name", user.getName(),
                        "role", user.getRole() != null ? user.getRole().getName() : "EMPLOYEE",
                        "permissions", user.getRole() != null ? user.getRole().getPermissions() : List.of()
                    ));
                } else {
                    return ResponseEntity.status(401).body(Map.of("error", "Invalid credentials"));
                }
            })
            .orElse(ResponseEntity.status(401).body(Map.of("error", "User not found")));
    }

    @PostMapping("/{id}/permissions/check")
    public ResponseEntity<?> checkPermission(@PathVariable Long id, @RequestBody Map<String, String> request) {
        String permission = request.get("permission");
        boolean hasPermission = userService.hasPermission(id, permission);
        return ResponseEntity.ok(Map.of("hasPermission", hasPermission));
    }
}
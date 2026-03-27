package com.kukiosco.controller;

import com.kukiosco.model.Role;
import com.kukiosco.service.RoleService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/roles")
@CrossOrigin(origins = "*")
public class RoleController {

    private final RoleService roleService;

    public RoleController(RoleService roleService) {
        this.roleService = roleService;
    }

    @GetMapping
    public ResponseEntity<List<Role>> getAllRoles() {
        return ResponseEntity.ok(roleService.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Role> getRoleById(@PathVariable Long id) {
        return roleService.findById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Role> createRole(@RequestBody Role role) {
        return ResponseEntity.ok(roleService.save(role));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Role> updateRole(@PathVariable Long id, @RequestBody Role role) {
        role.setId(id);
        return ResponseEntity.ok(roleService.save(role));
    }

    @PostMapping("/init")
    public ResponseEntity<Role> initDefaultRoles() {
        return ResponseEntity.ok(roleService.createDefaultRoles());
    }

    @PostMapping("/{id}/permissions")
    public ResponseEntity<Role> addPermission(@PathVariable Long id, @RequestBody Map<String, String> request) {
        String permission = request.get("permission");
        return ResponseEntity.ok(roleService.addPermission(id, permission));
    }

    @DeleteMapping("/{id}/permissions")
    public ResponseEntity<Role> removePermission(@PathVariable Long id, @RequestBody Map<String, String> request) {
        String permission = request.get("permission");
        return ResponseEntity.ok(roleService.removePermission(id, permission));
    }
}
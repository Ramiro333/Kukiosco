package com.kukiosco.service;

import com.kukiosco.model.Role;
import com.kukiosco.repository.RoleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

@Service
@Transactional
public class RoleService {

    private final RoleRepository roleRepository;

    public RoleService(RoleRepository roleRepository) {
        this.roleRepository = roleRepository;
    }

    public List<Role> findAll() {
        return roleRepository.findAll();
    }

    public Optional<Role> findById(Long id) {
        return roleRepository.findById(id);
    }

    public Optional<Role> findByName(String name) {
        return roleRepository.findByName(name);
    }

    public Role save(Role role) {
        return roleRepository.save(role);
    }

    public Role createDefaultRoles() {
        Role admin = roleRepository.findByName("ADMIN").orElse(null);
        if (admin == null) {
            admin = new Role();
            admin.setName("ADMIN");
            admin.setDescription("Administrador del sistema");
            Set<String> adminPerms = new HashSet<>();
            adminPerms.add("*");
            admin.setPermissions(adminPerms);
            admin = roleRepository.save(admin);
        }

        Role employee = roleRepository.findByName("EMPLOYEE").orElse(null);
        if (employee == null) {
            employee = new Role();
            employee.setName("EMPLOYEE");
            employee.setDescription("Empleado del kiosco");
            Set<String> empPerms = new HashSet<>();
            empPerms.add("sale:create");
            empPerms.add("product:read");
            empPerms.add("category:read");
            employee.setPermissions(empPerms);
            employee = roleRepository.save(employee);
        }

        return admin;
    }

    public Role addPermission(Long roleId, String permission) {
        Role role = roleRepository.findById(roleId)
            .orElseThrow(() -> new IllegalArgumentException("Role not found"));
        role.addPermission(permission);
        return roleRepository.save(role);
    }

    public Role removePermission(Long roleId, String permission) {
        Role role = roleRepository.findById(roleId)
            .orElseThrow(() -> new IllegalArgumentException("Role not found"));
        role.removePermission(permission);
        return roleRepository.save(role);
    }
}
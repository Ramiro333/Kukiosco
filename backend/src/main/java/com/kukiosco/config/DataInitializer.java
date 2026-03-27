package com.kukiosco.config;

import com.kukiosco.model.Role;
import com.kukiosco.model.User;
import com.kukiosco.repository.RoleRepository;
import com.kukiosco.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.HashSet;
import java.util.Set;

@Configuration
public class DataInitializer {

    @Bean
    public CommandLineRunner initData(RoleRepository roleRepository, UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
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

            if (!userRepository.existsByUsername("admin")) {
                User adminUser = new User();
                adminUser.setUsername("admin");
                adminUser.setPassword(passwordEncoder.encode("admin123"));
                adminUser.setName("Administrador");
                adminUser.setEmail("admin@kukiosco.com");
                adminUser.setRole(admin);
                adminUser.setActive(true);
                userRepository.save(adminUser);
            }
        };
    }
}
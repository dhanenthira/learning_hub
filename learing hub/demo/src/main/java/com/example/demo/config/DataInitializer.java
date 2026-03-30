package com.example.demo.config;

import com.example.demo.model.User;
import com.example.demo.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner initDatabase(UserRepository userRepository) {
        return args -> {
            // Create default admin if not exists
            if (userRepository.findByUsername("admin").isEmpty()) {
                User admin = new User();
                admin.setName("Super Admin");
                admin.setUsername("admin");
                admin.setPassword("admin123");
                admin.setEmail("admin@learning.hub");
                admin.setRole("admin");
                admin.setStatus("Active");
                userRepository.save(admin);
                System.out.println(">>> Default admin account created: admin / admin123");
            }
        };
    }
}

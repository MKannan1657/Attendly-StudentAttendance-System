
package com.studentattendance.config;

import com.studentattendance.model.AppUser;
import com.studentattendance.repository.AppUserRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.env.Environment;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class UserDataInitializer {

    @Bean
    CommandLineRunner initializeUsers(
            AppUserRepository userRepository,
            PasswordEncoder passwordEncoder,
            Environment environment) {

        return args -> {

            String adminPassword = environment.getRequiredProperty(
                    "attendly.admin.password"
            );

            String staffPassword = environment.getRequiredProperty(
                    "attendly.staff.password"
            );

            if (!userRepository.existsByUsername("admin")) {
                AppUser admin = new AppUser(
                        "admin",
                        passwordEncoder.encode(adminPassword),
                        "ADMIN"
                );

                userRepository.save(admin);
                System.out.println("Admin account created in MongoDB.");
            }

            if (!userRepository.existsByUsername("staff")) {
                AppUser staff = new AppUser(
                        "staff",
                        passwordEncoder.encode(staffPassword),
                        "STAFF"
                );

                userRepository.save(staff);
                System.out.println("Staff account created in MongoDB.");
            }
        };
    }
}

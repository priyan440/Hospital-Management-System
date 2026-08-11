package com.sphospitals.hms;

import com.sphospitals.hms.service.HospitalService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class HmsApplication {

    public static void main(String[] args) {
        SpringApplication.run(HmsApplication.class, args);
    }

    @Bean
    public CommandLineRunner initDatabase(HospitalService hospitalService) {
        return args -> {
            try {
                hospitalService.seedInitialData();
            } catch (Exception e) {
                e.printStackTrace();
            }
        };
    }
}

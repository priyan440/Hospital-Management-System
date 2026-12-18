package com.sphospitals.hms.config;

import com.sphospitals.hms.model.Counter;
import com.sphospitals.hms.model.Role;
import com.sphospitals.hms.model.User;
import com.sphospitals.hms.repository.CounterRepository;
import com.sphospitals.hms.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CounterRepository counterRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        // Ensure CASHIER counter and default CA101 cashier user exist
        if (!counterRepository.existsById(Role.CASHIER)) {
            counterRepository.save(new Counter(Role.CASHIER, 101));
        }
        if (userRepository.findByHospitalId("CA101").isEmpty()) {
            User cashier = new User(
                    "CA101",
                    passwordEncoder.encode("password"),
                    "Meera Nair",
                    "cashier@sphospitals.com",
                    "+91 98765 43210",
                    Role.CASHIER
            );
            cashier.setDepartment("Billing & Accounts");
            cashier.setDesignation("Senior Hospital Cashier");
            cashier.setStatus("ACTIVE");
            userRepository.save(cashier);
        }
    }
}

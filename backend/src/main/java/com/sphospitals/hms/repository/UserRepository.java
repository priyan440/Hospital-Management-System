package com.sphospitals.hms.repository;

import com.sphospitals.hms.model.Role;
import com.sphospitals.hms.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByHospitalId(String hospitalId);
    List<User> findByRole(Role role);
    long countByRole(Role role);

    @Query("SELECT MAX(u.hospitalId) FROM User u WHERE u.role = :role")
    String findMaxHospitalIdByRole(@Param("role") Role role);
}

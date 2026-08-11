package com.sphospitals.hms.repository;

import com.sphospitals.hms.model.Counter;
import com.sphospitals.hms.model.Role;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface CounterRepository extends JpaRepository<Counter, Role> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT c FROM Counter c WHERE c.role = :role")
    Optional<Counter> findByRoleForUpdate(@Param("role") Role role);
}

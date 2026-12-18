package com.sphospitals.hms.repository;

import com.sphospitals.hms.model.PatientHealthMetric;
import com.sphospitals.hms.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PatientHealthMetricRepository extends JpaRepository<PatientHealthMetric, Long> {
    List<PatientHealthMetric> findByPatientOrderByCreatedAtDesc(User patient);
}

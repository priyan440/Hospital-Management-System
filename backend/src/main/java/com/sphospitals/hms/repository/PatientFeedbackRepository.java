package com.sphospitals.hms.repository;

import com.sphospitals.hms.model.PatientFeedback;
import com.sphospitals.hms.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PatientFeedbackRepository extends JpaRepository<PatientFeedback, Long> {
    List<PatientFeedback> findByPatientOrderByCreatedAtDesc(User patient);
}

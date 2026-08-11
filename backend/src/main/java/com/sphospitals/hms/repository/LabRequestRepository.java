package com.sphospitals.hms.repository;

import com.sphospitals.hms.model.LabRequest;
import com.sphospitals.hms.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LabRequestRepository extends JpaRepository<LabRequest, Long> {
    List<LabRequest> findByPatient(User patient);
    List<LabRequest> findByStatus(String status);
    List<LabRequest> findByPatientAndBillingStatus(User patient, String billingStatus);
}

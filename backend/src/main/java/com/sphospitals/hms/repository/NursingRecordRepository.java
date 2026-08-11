package com.sphospitals.hms.repository;

import com.sphospitals.hms.model.NursingRecord;
import com.sphospitals.hms.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NursingRecordRepository extends JpaRepository<NursingRecord, Long> {
    List<NursingRecord> findByPatientOrderByRecordedAtDesc(User patient);
    List<NursingRecord> findByNurseOrderByRecordedAtDesc(User nurse);
}

package com.sphospitals.hms.repository;

import com.sphospitals.hms.model.MedicineReminder;
import com.sphospitals.hms.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MedicineReminderRepository extends JpaRepository<MedicineReminder, Long> {
    List<MedicineReminder> findByPatientOrderByCreatedAtDesc(User patient);
}

package com.sphospitals.hms.repository;

import com.sphospitals.hms.model.BillingRecord;
import com.sphospitals.hms.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface BillingRecordRepository extends JpaRepository<BillingRecord, Long> {
    List<BillingRecord> findByPatient(User patient);
    
    @Query("SELECT SUM(b.totalAmount) FROM BillingRecord b WHERE b.status = 'PAID'")
    Double calculateTotalPaidRevenue();
}

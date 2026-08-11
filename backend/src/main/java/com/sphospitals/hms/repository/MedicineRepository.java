package com.sphospitals.hms.repository;

import com.sphospitals.hms.model.Medicine;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.util.Optional;

public interface MedicineRepository extends JpaRepository<Medicine, Long> {
    Optional<Medicine> findByName(String name);
    
    @Query("SELECT m FROM Medicine m WHERE m.stockQuantity < m.lowStockThreshold")
    List<Medicine> findLowStockMedicines();

    @Query("SELECT COUNT(m) FROM Medicine m WHERE m.stockQuantity < m.lowStockThreshold")
    long countLowStockMedicines();
}

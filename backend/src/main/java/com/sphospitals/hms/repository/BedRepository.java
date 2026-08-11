package com.sphospitals.hms.repository;

import com.sphospitals.hms.model.Bed;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BedRepository extends JpaRepository<Bed, Long> {
    List<Bed> findByOccupied(Boolean occupied);
    long countByOccupied(Boolean occupied);
    long countByWardTypeAndOccupied(String wardType, Boolean occupied);
}

package com.sphospitals.hms.controller;

import com.sphospitals.hms.model.Medicine;
import com.sphospitals.hms.repository.MedicineRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/pharmacy")
@PreAuthorize("hasAnyRole('PHARMACIST', 'DOCTOR', 'ADMIN')")
public class PharmacyController {

    @Autowired
    private MedicineRepository medicineRepository;

    @GetMapping("/medicines")
    public ResponseEntity<List<Medicine>> getMedicines() {
        return ResponseEntity.ok(medicineRepository.findAll());
    }

    @PostMapping("/medicines")
    public ResponseEntity<Medicine> saveOrUpdateMedicine(@RequestBody Medicine medicine) {
        if (medicine.getId() != null) {
            Medicine existing = medicineRepository.findById(medicine.getId())
                    .orElseThrow(() -> new RuntimeException("Medicine not found"));
            existing.setName(medicine.getName());
            existing.setCategory(medicine.getCategory());
            existing.setStockQuantity(medicine.getStockQuantity());
            existing.setPrice(medicine.getPrice());
            existing.setLowStockThreshold(medicine.getLowStockThreshold());
            existing.setManufacturer(medicine.getManufacturer());
            existing.setExpiryDate(medicine.getExpiryDate());
            return ResponseEntity.ok(medicineRepository.save(existing));
        }
        return ResponseEntity.ok(medicineRepository.save(medicine));
    }

    @GetMapping("/low-stock")
    public ResponseEntity<List<Medicine>> getLowStockMedicines() {
        return ResponseEntity.ok(medicineRepository.findLowStockMedicines());
    }

    @DeleteMapping("/medicines/{id}")
    public ResponseEntity<?> deleteMedicine(@PathVariable Long id) {
        medicineRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Medicine deleted successfully"));
    }
}

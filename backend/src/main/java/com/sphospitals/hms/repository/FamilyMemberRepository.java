package com.sphospitals.hms.repository;

import com.sphospitals.hms.model.FamilyMember;
import com.sphospitals.hms.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FamilyMemberRepository extends JpaRepository<FamilyMember, Long> {
    List<FamilyMember> findByPrimaryPatientOrderByCreatedAtDesc(User primaryPatient);
}

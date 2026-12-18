package com.sphospitals.hms.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "family_members")
public class FamilyMember {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "primary_patient_id", nullable = false)
    private User primaryPatient;

    private String fullName;
    private String relationship; // Spouse, Child, Parent, Sibling
    private Integer age;
    private String gender;
    private String bloodGroup;
    private String phone;
    private String linkedHospitalId;
    private LocalDateTime createdAt = LocalDateTime.now();

    public FamilyMember() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getPrimaryPatient() { return primaryPatient; }
    public void setPrimaryPatient(User primaryPatient) { this.primaryPatient = primaryPatient; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getRelationship() { return relationship; }
    public void setRelationship(String relationship) { this.relationship = relationship; }

    public Integer getAge() { return age; }
    public void setAge(Integer age) { this.age = age; }

    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }

    public String getBloodGroup() { return bloodGroup; }
    public void setBloodGroup(String bloodGroup) { this.bloodGroup = bloodGroup; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getLinkedHospitalId() { return linkedHospitalId; }
    public void setLinkedHospitalId(String linkedHospitalId) { this.linkedHospitalId = linkedHospitalId; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}

package com.sphospitals.hms.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "beds")
public class Bed {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String bedNumber; // e.g. B-101, B-ICU-01
    
    private String wardType; // ICU, GENERAL, PRIVATE
    private Boolean occupied = false;

    @ManyToOne
    @JoinColumn(name = "assigned_patient_id")
    private User assignedPatient;

    private LocalDateTime assignedDate;

    public Bed() {}

    public Bed(String bedNumber, String wardType, Boolean occupied) {
        this.bedNumber = bedNumber;
        this.wardType = wardType;
        this.occupied = occupied;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getBedNumber() { return bedNumber; }
    public void setBedNumber(String bedNumber) { this.bedNumber = bedNumber; }

    public String getWardType() { return wardType; }
    public void setWardType(String wardType) { this.wardType = wardType; }

    public Boolean getOccupied() { return occupied; }
    public void setOccupied(Boolean occupied) { this.occupied = occupied; }

    public User getAssignedPatient() { return assignedPatient; }
    public void setAssignedPatient(User assignedPatient) { this.assignedPatient = assignedPatient; }

    public LocalDateTime getAssignedDate() { return assignedDate; }
    public void setAssignedDate(LocalDateTime assignedDate) { this.assignedDate = assignedDate; }
}

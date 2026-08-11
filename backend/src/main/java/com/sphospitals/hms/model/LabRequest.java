package com.sphospitals.hms.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "lab_requests")
public class LabRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "patient_id", nullable = false)
    private User patient;

    @ManyToOne
    @JoinColumn(name = "doctor_id", nullable = false)
    private User doctor;

    private String testName; // CBC, Blood Sugar, ECG, Lipid Profile, etc.

    @ManyToOne
    @JoinColumn(name = "technician_id")
    private User technician; // Laboratory technician

    private String roomNumber = "L102";
    private String appointmentDate;
    private String appointmentTime;
    
    private String status = "PENDING"; // PENDING, SCHEDULED, ARRIVED, IN_PROGRESS, COMPLETED
    
    @Column(columnDefinition = "TEXT")
    private String result;
    
    private Double labCharges = 800.0;
    private String billingStatus = "PENDING"; // PENDING, BILLED

    private String sampleId;
    private String testCategory = "Hematology";
    private String sampleCollectedAt;
    private String completedAt;
    private String urgency = "ROUTINE";

    @Lob
    @Column(columnDefinition = "TEXT")
    private String normalRangesJson;

    @Lob
    @Column(columnDefinition = "TEXT")
    private String technicianSignature;

    @Column(columnDefinition = "TEXT")
    private String doctorNotes;

    private LocalDateTime createdAt = LocalDateTime.now();

    public LabRequest() {}

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getPatient() { return patient; }
    public void setPatient(User patient) { this.patient = patient; }

    public User getDoctor() { return doctor; }
    public void setDoctor(User doctor) { this.doctor = doctor; }

    public String getTestName() { return testName; }
    public void setTestName(String testName) { this.testName = testName; }

    public User getTechnician() { return technician; }
    public void setTechnician(User technician) { this.technician = technician; }

    public String getRoomNumber() { return roomNumber; }
    public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }

    public String getAppointmentDate() { return appointmentDate; }
    public void setAppointmentDate(String appointmentDate) { this.appointmentDate = appointmentDate; }

    public String getAppointmentTime() { return appointmentTime; }
    public void setAppointmentTime(String appointmentTime) { this.appointmentTime = appointmentTime; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getResult() { return result; }
    public void setResult(String result) { this.result = result; }

    public Double getLabCharges() { return labCharges; }
    public void setLabCharges(Double labCharges) { this.labCharges = labCharges; }

    public String getBillingStatus() { return billingStatus; }
    public void setBillingStatus(String billingStatus) { this.billingStatus = billingStatus; }

    public String getSampleId() { return sampleId; }
    public void setSampleId(String sampleId) { this.sampleId = sampleId; }

    public String getTestCategory() { return testCategory; }
    public void setTestCategory(String testCategory) { this.testCategory = testCategory; }

    public String getSampleCollectedAt() { return sampleCollectedAt; }
    public void setSampleCollectedAt(String sampleCollectedAt) { this.sampleCollectedAt = sampleCollectedAt; }

    public String getCompletedAt() { return completedAt; }
    public void setCompletedAt(String completedAt) { this.completedAt = completedAt; }

    public String getUrgency() { return urgency; }
    public void setUrgency(String urgency) { this.urgency = urgency; }

    public String getNormalRangesJson() { return normalRangesJson; }
    public void setNormalRangesJson(String normalRangesJson) { this.normalRangesJson = normalRangesJson; }

    public String getTechnicianSignature() { return technicianSignature; }
    public void setTechnicianSignature(String technicianSignature) { this.technicianSignature = technicianSignature; }

    public String getDoctorNotes() { return doctorNotes; }
    public void setDoctorNotes(String doctorNotes) { this.doctorNotes = doctorNotes; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}

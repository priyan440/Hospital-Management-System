package com.sphospitals.hms.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "appointments")
public class Appointment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "patient_id", nullable = false)
    private User patient;

    @ManyToOne
    @JoinColumn(name = "doctor_id", nullable = false)
    private User doctor;

    private String appointmentDate;
    private String timeSlot;
    private String tokenNumber; // e.g., T101
    
    @Column(columnDefinition = "TEXT")
    private String symptoms;

    @Column(columnDefinition = "TEXT")
    private String diagnosis;

    @Column(columnDefinition = "TEXT")
    private String prescription; // Medicine names and instructions

    private String status; // PENDING, ACTIVE, COMPLETED, CANCELLED
    private Double consultationFee = 500.0;
    private Integer waitingTimeMinutes = 15;
    private String billingStatus = "PENDING"; // PENDING, BILLED
    private String appointmentType;
    private String priority;
    @Column(columnDefinition = "TEXT")
    private String labTestRequest;

    private String bloodPressure = "120/80 mmHg";
    private String pulseRate = "72 bpm";
    private String temperature = "36.8 °C";
    private String spo2 = "98%";
    private String bloodSugar = "95 mg/dL";
    private String weight = "70 kg";
    private String height = "172 cm";
    private String followUpDate;

    @Lob
    @Column(columnDefinition = "TEXT")
    private String prescriptionDetailsJson;

    @Column(columnDefinition = "TEXT")
    private String referralDetails;

    @Column(columnDefinition = "TEXT")
    private String medicalCertificateReason;

    @Lob
    @Column(columnDefinition = "TEXT")
    private String doctorSignature;

    @Lob
    @Column(columnDefinition = "TEXT")
    private String receptionistSignature;

    private String department;
    @Column(columnDefinition = "TEXT")
    private String cancellationReason;
    private LocalDateTime cancelledAt;
    private String rescheduledFrom;
    private String paymentStatus = "UNPAID"; // UNPAID, PAID, REFUNDED, PAY_AT_HOSPITAL
    private String razorpayOrderId;
    private String razorpayPaymentId;
    @Column(columnDefinition = "TEXT")
    private String consultationNotes;

    private LocalDateTime createdAt = LocalDateTime.now();

    public Appointment() {}

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getPatient() { return patient; }
    public void setPatient(User patient) { this.patient = patient; }

    public User getDoctor() { return doctor; }
    public void setDoctor(User doctor) { this.doctor = doctor; }

    public String getAppointmentDate() { return appointmentDate; }
    public void setAppointmentDate(String appointmentDate) { this.appointmentDate = appointmentDate; }

    public String getTimeSlot() { return timeSlot; }
    public void setTimeSlot(String timeSlot) { this.timeSlot = timeSlot; }

    public String getTokenNumber() { return tokenNumber; }
    public void setTokenNumber(String tokenNumber) { this.tokenNumber = tokenNumber; }

    public String getSymptoms() { return symptoms; }
    public void setSymptoms(String symptoms) { this.symptoms = symptoms; }

    public String getDiagnosis() { return diagnosis; }
    public void setDiagnosis(String diagnosis) { this.diagnosis = diagnosis; }

    public String getPrescription() { return prescription; }
    public void setPrescription(String prescription) { this.prescription = prescription; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Double getConsultationFee() { return consultationFee; }
    public void setConsultationFee(Double consultationFee) { this.consultationFee = consultationFee; }

    public Integer getWaitingTimeMinutes() { return waitingTimeMinutes; }
    public void setWaitingTimeMinutes(Integer waitingTimeMinutes) { this.waitingTimeMinutes = waitingTimeMinutes; }

    public String getBillingStatus() { return billingStatus; }
    public void setBillingStatus(String billingStatus) { this.billingStatus = billingStatus; }

    public String getAppointmentType() { return appointmentType; }
    public void setAppointmentType(String appointmentType) { this.appointmentType = appointmentType; }

    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }

    public String getLabTestRequest() { return labTestRequest; }
    public void setLabTestRequest(String labTestRequest) { this.labTestRequest = labTestRequest; }

    public String getBloodPressure() { return bloodPressure; }
    public void setBloodPressure(String bloodPressure) { this.bloodPressure = bloodPressure; }

    public String getPulseRate() { return pulseRate; }
    public void setPulseRate(String pulseRate) { this.pulseRate = pulseRate; }

    public String getTemperature() { return temperature; }
    public void setTemperature(String temperature) { this.temperature = temperature; }

    public String getSpo2() { return spo2; }
    public void setSpo2(String spo2) { this.spo2 = spo2; }

    public String getBloodSugar() { return bloodSugar; }
    public void setBloodSugar(String bloodSugar) { this.bloodSugar = bloodSugar; }

    public String getWeight() { return weight; }
    public void setWeight(String weight) { this.weight = weight; }

    public String getHeight() { return height; }
    public void setHeight(String height) { this.height = height; }

    public String getFollowUpDate() { return followUpDate; }
    public void setFollowUpDate(String followUpDate) { this.followUpDate = followUpDate; }

    public String getPrescriptionDetailsJson() { return prescriptionDetailsJson; }
    public void setPrescriptionDetailsJson(String prescriptionDetailsJson) { this.prescriptionDetailsJson = prescriptionDetailsJson; }

    public String getReferralDetails() { return referralDetails; }
    public void setReferralDetails(String referralDetails) { this.referralDetails = referralDetails; }

    public String getMedicalCertificateReason() { return medicalCertificateReason; }
    public void setMedicalCertificateReason(String medicalCertificateReason) { this.medicalCertificateReason = medicalCertificateReason; }

    public String getDoctorSignature() { return doctorSignature; }
    public void setDoctorSignature(String doctorSignature) { this.doctorSignature = doctorSignature; }

    public String getReceptionistSignature() { return receptionistSignature; }
    public void setReceptionistSignature(String receptionistSignature) { this.receptionistSignature = receptionistSignature; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public String getCancellationReason() { return cancellationReason; }
    public void setCancellationReason(String cancellationReason) { this.cancellationReason = cancellationReason; }

    public LocalDateTime getCancelledAt() { return cancelledAt; }
    public void setCancelledAt(LocalDateTime cancelledAt) { this.cancelledAt = cancelledAt; }

    public String getRescheduledFrom() { return rescheduledFrom; }
    public void setRescheduledFrom(String rescheduledFrom) { this.rescheduledFrom = rescheduledFrom; }

    public String getPaymentStatus() { return paymentStatus; }
    public void setPaymentStatus(String paymentStatus) { this.paymentStatus = paymentStatus; }

    public String getRazorpayOrderId() { return razorpayOrderId; }
    public void setRazorpayOrderId(String razorpayOrderId) { this.razorpayOrderId = razorpayOrderId; }

    public String getRazorpayPaymentId() { return razorpayPaymentId; }
    public void setRazorpayPaymentId(String razorpayPaymentId) { this.razorpayPaymentId = razorpayPaymentId; }

    public String getConsultationNotes() { return consultationNotes; }
    public void setConsultationNotes(String consultationNotes) { this.consultationNotes = consultationNotes; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}

package com.sphospitals.hms.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "nursing_records")
public class NursingRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "patient_id", nullable = false)
    private User patient;

    @ManyToOne
    @JoinColumn(name = "nurse_id")
    private User nurse;

    private String bloodPressure;
    private String pulseRate;
    private String temperature;
    private String spo2;
    private String bloodSugar;
    private String height;
    private String weight;
    private Integer painLevel = 0; // 0 to 10 scale

    @Column(columnDefinition = "TEXT")
    private String marDetails; // Medication Administration Record

    @Column(columnDefinition = "TEXT")
    private String injectionSchedule;

    @Column(columnDefinition = "TEXT")
    private String ivFluidMonitoring;

    @Column(columnDefinition = "TEXT")
    private String dressingRecord;

    @Column(columnDefinition = "TEXT")
    private String nursingNotes;

    @Column(columnDefinition = "TEXT")
    private String shiftReport;

    private String bedNumber;
    private String wardType;

    private LocalDateTime recordedAt = LocalDateTime.now();

    public NursingRecord() {}

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getPatient() { return patient; }
    public void setPatient(User patient) { this.patient = patient; }

    public User getNurse() { return nurse; }
    public void setNurse(User nurse) { this.nurse = nurse; }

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

    public String getHeight() { return height; }
    public void setHeight(String height) { this.height = height; }

    public String getWeight() { return weight; }
    public void setWeight(String weight) { this.weight = weight; }

    public Integer getPainLevel() { return painLevel; }
    public void setPainLevel(Integer painLevel) { this.painLevel = painLevel; }

    public String getMarDetails() { return marDetails; }
    public void setMarDetails(String marDetails) { this.marDetails = marDetails; }

    public String getInjectionSchedule() { return injectionSchedule; }
    public void setInjectionSchedule(String injectionSchedule) { this.injectionSchedule = injectionSchedule; }

    public String getIvFluidMonitoring() { return ivFluidMonitoring; }
    public void setIvFluidMonitoring(String ivFluidMonitoring) { this.ivFluidMonitoring = ivFluidMonitoring; }

    public String getDressingRecord() { return dressingRecord; }
    public void setDressingRecord(String dressingRecord) { this.dressingRecord = dressingRecord; }

    public String getNursingNotes() { return nursingNotes; }
    public void setNursingNotes(String nursingNotes) { this.nursingNotes = nursingNotes; }

    public String getShiftReport() { return shiftReport; }
    public void setShiftReport(String shiftReport) { this.shiftReport = shiftReport; }

    public String getBedNumber() { return bedNumber; }
    public void setBedNumber(String bedNumber) { this.bedNumber = bedNumber; }

    public String getWardType() { return wardType; }
    public void setWardType(String wardType) { this.wardType = wardType; }

    public LocalDateTime getRecordedAt() { return recordedAt; }
    public void setRecordedAt(LocalDateTime recordedAt) { this.recordedAt = recordedAt; }
}

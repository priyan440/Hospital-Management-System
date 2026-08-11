package com.sphospitals.hms.model;

import jakarta.persistence.*;

@Entity
@Table(name = "hospital_settings")
public class HospitalSetting {

    @Id
    private Long id = 1L; // Singleton record

    private String hospitalName = "SP HOSPITALS";
    private String tagline = "Caring for Life, Healing with Compassion";
    private String address = "123 Healthcare Blvd, Medical District, City";
    private String phone = "+1 (555) 123-4567";
    private String email = "contact@sphospitals.com";
    private String website = "www.sphospitals.com";

    @Lob
    @Column(columnDefinition = "TEXT")
    private String logoBase64;

    public HospitalSetting() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getHospitalName() { return hospitalName; }
    public void setHospitalName(String hospitalName) { this.hospitalName = hospitalName; }

    public String getTagline() { return tagline; }
    public void setTagline(String tagline) { this.tagline = tagline; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getWebsite() { return website; }
    public void setWebsite(String website) { this.website = website; }

    public String getLogoBase64() { return logoBase64; }
    public void setLogoBase64(String logoBase64) { this.logoBase64 = logoBase64; }
}

package com.sphospitals.hms.model;

import jakarta.persistence.*;

@Entity
@Table(name = "counters")
public class Counter {

    @Id
    @Enumerated(EnumType.STRING)
    private Role role;

    @Column(nullable = false)
    private int lastNumber;

    public Counter() {}

    public Counter(Role role, int lastNumber) {
        this.role = role;
        this.lastNumber = lastNumber;
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }

    public int getLastNumber() {
        return lastNumber;
    }

    public void setLastNumber(int lastNumber) {
        this.lastNumber = lastNumber;
    }
}

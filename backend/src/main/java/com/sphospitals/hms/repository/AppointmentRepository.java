package com.sphospitals.hms.repository;

import com.sphospitals.hms.model.Appointment;
import com.sphospitals.hms.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    List<Appointment> findByPatient(User patient);
    List<Appointment> findByDoctor(User doctor);
    List<Appointment> findByDoctorAndAppointmentDate(User doctor, String appointmentDate);
    List<Appointment> findByPatientAndBillingStatus(User patient, String billingStatus);
    long countByStatus(String status);
    boolean existsByDoctorAndAppointmentDateAndTimeSlotAndStatusNotIn(User doctor, String appointmentDate, String timeSlot, List<String> excludedStatuses);
}

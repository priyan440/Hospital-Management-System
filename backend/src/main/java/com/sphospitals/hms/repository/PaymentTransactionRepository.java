package com.sphospitals.hms.repository;

import com.sphospitals.hms.model.Appointment;
import com.sphospitals.hms.model.BillingRecord;
import com.sphospitals.hms.model.PaymentTransaction;
import com.sphospitals.hms.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PaymentTransactionRepository extends JpaRepository<PaymentTransaction, Long> {
    Optional<PaymentTransaction> findByTransactionId(String transactionId);
    Optional<PaymentTransaction> findByRazorpayOrderId(String razorpayOrderId);
    List<PaymentTransaction> findByPatientOrderByCreatedAtDesc(User patient);
    List<PaymentTransaction> findAllByOrderByCreatedAtDesc();
    boolean existsByBillingRecordAndStatus(BillingRecord billingRecord, String status);
    boolean existsByAppointmentAndStatus(Appointment appointment, String status);
    Optional<PaymentTransaction> findFirstByAppointmentAndStatusOrderByCreatedAtDesc(Appointment appointment, String status);
    Optional<PaymentTransaction> findFirstByBillingRecordAndStatusOrderByCreatedAtDesc(BillingRecord billingRecord, String status);
}

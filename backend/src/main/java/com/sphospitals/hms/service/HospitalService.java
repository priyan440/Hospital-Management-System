package com.sphospitals.hms.service;

import com.sphospitals.hms.model.*;
import com.sphospitals.hms.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class HospitalService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CounterRepository counterRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private LabRequestRepository labRequestRepository;

    @Autowired
    private BedRepository bedRepository;

    @Autowired
    private MedicineRepository medicineRepository;

    @Autowired
    private BillingRecordRepository billingRecordRepository;

    @Autowired
    private ActivityLogRepository activityLogRepository;

    @Autowired
    private NursingRecordRepository nursingRecordRepository;

    @Autowired
    private HospitalSettingRepository hospitalSettingRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private PatientNotificationRepository notificationRepository;

    @Autowired
    private PaymentTransactionRepository paymentTransactionRepository;

    public void createNotification(User user, String title, String message, String category, String actionUrl) {
        if (user == null) return;
        notificationRepository.save(new PatientNotification(user, title, message, category, actionUrl));
    }

    @Transactional
    public void ensureCounterInitialized(Role role) {
        if (!counterRepository.existsById(role)) {
            String prefix = switch (role) {
                case ADMIN -> "ADMIN";
                case DOCTOR -> "D";
                case PATIENT -> "P";
                case RECEPTIONIST -> "R";
                case LABORATORY -> "L";
                case PHARMACIST -> "PH";
                case NURSE -> "N";
                case CASHIER -> "CA";
            };
            String maxId = userRepository.findMaxHospitalIdByRole(role);
            int lastNum = (role == Role.ADMIN) ? 0 : 100;
            if (maxId != null && maxId.startsWith(prefix)) {
                try {
                    String numericPart = maxId.substring(prefix.length());
                    lastNum = Integer.parseInt(numericPart);
                } catch (Exception e) {
                    lastNum = (role == Role.ADMIN) ? 0 : 100;
                }
            }
            counterRepository.save(new Counter(role, lastNum));
        }
    }

    @Transactional
    public int getNextCounterValue(Role role) {
        ensureCounterInitialized(role);
        Counter counter = counterRepository.findByRoleForUpdate(role)
                .orElseThrow(() -> new RuntimeException("Counter not found for role: " + role));
        int nextValue = counter.getLastNumber() + 1;
        counter.setLastNumber(nextValue);
        counterRepository.save(counter);
        return nextValue;
    }

    @Transactional
    public String generateNextHospitalId(Role role) {
        String prefix = switch (role) {
            case ADMIN -> "ADMIN";
            case DOCTOR -> "D";
            case PATIENT -> "P";
            case RECEPTIONIST -> "R";
            case LABORATORY -> "L";
            case PHARMACIST -> "PH";
            case NURSE -> "N";
            case CASHIER -> "CA";
        };

        int nextNum = getNextCounterValue(role);

        if (role == Role.ADMIN) {
            return String.format("%s%03d", prefix, nextNum); // e.g. ADMIN001
        }

        return prefix + nextNum; // e.g. D101, P101
    }

    @Transactional
    public User registerUser(User user) {
        if (user.getHospitalId() == null || user.getHospitalId().trim().isEmpty()) {
            user.setHospitalId(generateNextHospitalId(user.getRole()));
        }
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        User saved = userRepository.save(user);
        logActivity("Registered new user " + saved.getFullName() + " (" + saved.getHospitalId() + ")", "SYSTEM");
        return saved;
    }

    private static final List<String> STANDARD_SLOTS = List.of(
            "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM",
            "11:00 AM", "11:30 AM", "12:00 PM", "02:00 PM",
            "02:30 PM", "03:00 PM", "03:30 PM", "04:00 PM", "04:30 PM"
    );

    public List<Map<String, Object>> getDoctorAvailableSlots(User doctor, String date) {
        List<Appointment> booked = appointmentRepository.findByDoctorAndAppointmentDate(doctor, date);
        Set<String> taken = new HashSet<>();
        for (Appointment a : booked) {
            if (a.getStatus() != null && !a.getStatus().equalsIgnoreCase("CANCELLED") && !a.getStatus().equalsIgnoreCase("REJECTED")) {
                taken.add(a.getTimeSlot());
            }
        }
        List<Map<String, Object>> result = new ArrayList<>();
        for (String slot : STANDARD_SLOTS) {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("timeSlot", slot);
            item.put("available", !taken.contains(slot));
            result.add(item);
        }
        return result;
    }

    @Transactional
    public synchronized Appointment bookAppointment(Appointment app) {
        if (app.getAppointmentDate() != null && app.getTimeSlot() != null) {
            boolean conflict = appointmentRepository.existsByDoctorAndAppointmentDateAndTimeSlotAndStatusNotIn(
                    app.getDoctor(), app.getAppointmentDate(), app.getTimeSlot(), List.of("CANCELLED", "REJECTED"));
            if (conflict) {
                throw new RuntimeException("This time slot (" + app.getTimeSlot() + " on " + app.getAppointmentDate() + ") is already booked. Please choose another slot.");
            }
        }
        // Generate Token
        long count = appointmentRepository.count();
        app.setTokenNumber("T" + (101 + count));
        if (app.getStatus() == null || app.getStatus().isEmpty()) {
            app.setStatus("PENDING");
        }
        if (app.getConsultationFee() == null && app.getDoctor() != null && app.getDoctor().getConsultationFee() != null) {
            app.setConsultationFee(app.getDoctor().getConsultationFee());
        }
        if (app.getDepartment() == null && app.getDoctor() != null) {
            app.setDepartment(app.getDoctor().getDepartment() != null ? app.getDoctor().getDepartment() : app.getDoctor().getSpecialization());
        }
        app.setWaitingTimeMinutes(15 + (int)(count * 5) % 45);
        Appointment saved = appointmentRepository.save(app);
        logActivity("Booked appointment for " + saved.getPatient().getFullName() + " with Dr. " + saved.getDoctor().getFullName() + " (Token: " + saved.getTokenNumber() + ")", "APPOINTMENT");
        createNotification(saved.getPatient(), "Appointment Booked",
                "Your appointment with Dr. " + saved.getDoctor().getFullName() + " on " + saved.getAppointmentDate() + " at " + saved.getTimeSlot() + " (Token " + saved.getTokenNumber() + ") is " + saved.getStatus() + ".",
                "APPOINTMENT", "/patient/my-appointments");
        return saved;
    }

    @Transactional
    public Appointment cancelAppointment(Long appointmentId, String reason, User actor) {
        Appointment app = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new RuntimeException("Appointment not found"));
        if ("COMPLETED".equalsIgnoreCase(app.getStatus()) || "CANCELLED".equalsIgnoreCase(app.getStatus())) {
            throw new RuntimeException("Appointment cannot be cancelled in current status: " + app.getStatus());
        }
        app.setStatus("CANCELLED");
        app.setCancellationReason(reason != null && !reason.isBlank() ? reason : "Cancelled by user");
        app.setCancelledAt(LocalDateTime.now());
        if ("PAID".equalsIgnoreCase(app.getPaymentStatus())) {
            app.setPaymentStatus("REFUNDED");
            paymentTransactionRepository.findFirstByAppointmentAndStatusOrderByCreatedAtDesc(app, "SUCCESS")
                    .ifPresent(tx -> {
                        tx.setStatus("REFUNDED");
                        tx.setRefundStatus("INITIATED");
                        tx.setRefundId("RFND-" + System.currentTimeMillis());
                        tx.setUpdatedAt(LocalDateTime.now());
                        paymentTransactionRepository.save(tx);
                    });
        }
        Appointment saved = appointmentRepository.save(app);
        logActivity("Cancelled appointment #" + saved.getId() + " (" + saved.getTokenNumber() + "). Reason: " + saved.getCancellationReason(), "APPOINTMENT");
        createNotification(saved.getPatient(), "Appointment Cancelled",
                "Appointment " + saved.getTokenNumber() + " with Dr. " + saved.getDoctor().getFullName() + " has been cancelled." + ("REFUNDED".equals(saved.getPaymentStatus()) ? " A refund has been initiated." : ""),
                "APPOINTMENT", "/patient/my-appointments");
        return saved;
    }

    @Transactional
    public synchronized Appointment rescheduleAppointment(Long appointmentId, String newDate, String newSlot) {
        Appointment app = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new RuntimeException("Appointment not found"));
        if ("COMPLETED".equalsIgnoreCase(app.getStatus()) || "CANCELLED".equalsIgnoreCase(app.getStatus())) {
            throw new RuntimeException("Cannot reschedule a " + app.getStatus() + " appointment");
        }
        boolean conflict = appointmentRepository.existsByDoctorAndAppointmentDateAndTimeSlotAndStatusNotIn(
                app.getDoctor(), newDate, newSlot, List.of("CANCELLED", "REJECTED"));
        if (conflict) {
            throw new RuntimeException("Selected slot " + newSlot + " on " + newDate + " is already booked.");
        }
        app.setRescheduledFrom(app.getAppointmentDate() + " " + app.getTimeSlot());
        app.setAppointmentDate(newDate);
        app.setTimeSlot(newSlot);
        app.setStatus("RESCHEDULED");
        Appointment saved = appointmentRepository.save(app);
        logActivity("Rescheduled appointment " + saved.getTokenNumber() + " to " + newDate + " " + newSlot, "APPOINTMENT");
        createNotification(saved.getPatient(), "Appointment Rescheduled",
                "Appointment " + saved.getTokenNumber() + " has been rescheduled to " + newDate + " at " + newSlot + ".",
                "APPOINTMENT", "/patient/my-appointments");
        return saved;
    }

    @Transactional
    public Appointment completeConsultation(Long appointmentId, String diagnosis, String prescription, String labTestRequest) {
        Appointment app = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new RuntimeException("Appointment not found"));
        app.setDiagnosis(diagnosis);
        app.setPrescription(prescription);
        app.setStatus("COMPLETED");
        appointmentRepository.save(app);

        logActivity("Consultation completed for patient " + app.getPatient().getFullName() + " by Dr. " + app.getDoctor().getFullName(), "APPOINTMENT");

        // Automatically trigger Lab Request if requested
        if (labTestRequest != null && !labTestRequest.trim().isEmpty() && !labTestRequest.equalsIgnoreCase("None")) {
            LabRequest labReq = new LabRequest();
            labReq.setPatient(app.getPatient());
            labReq.setDoctor(app.getDoctor());
            labReq.setTestName(labTestRequest);
            labReq.setStatus("PENDING");
            labReq.setAppointmentDate(app.getAppointmentDate());
            labReq.setAppointmentTime(app.getTimeSlot());
            labRequestRepository.save(labReq);
            logActivity("Automated Lab Request generated: " + labTestRequest + " for patient " + app.getPatient().getFullName(), "LAB");
        }

        // Deduct inventory if medicines are listed (Simulating Pharmacy dispense trigger)
        if (prescription != null && !prescription.trim().isEmpty()) {
            String[] lines = prescription.split("\n");
            for (String line : lines) {
                if (line.trim().isEmpty()) continue;
                String medName = line.split("-")[0].trim();
                Optional<Medicine> medOpt = medicineRepository.findByName(medName);
                if (medOpt.isPresent()) {
                    Medicine med = medOpt.get();
                    int dispensed = 5; // default units
                    if (med.getStockQuantity() >= dispensed) {
                        med.setStockQuantity(med.getStockQuantity() - dispensed);
                        medicineRepository.save(med);
                        if (med.getStockQuantity() < med.getLowStockThreshold()) {
                            logActivity("Low Stock Warning: " + med.getName() + " is below threshold (" + med.getStockQuantity() + " units remaining)", "INVENTORY");
                        }
                    }
                }
            }
        }

        // Create billing record draft at Reception Desk
        BillingRecord bill = new BillingRecord();
        bill.setInvoiceNumber("INV" + (10000 + billingRecordRepository.count() + 1));
        bill.setPatient(app.getPatient());
        bill.setDoctor(app.getDoctor());
        bill.setConsultationFee(app.getConsultationFee());
        
        // Sum lab charges if any
        List<LabRequest> activeLabs = labRequestRepository.findByPatientAndBillingStatus(app.getPatient(), "PENDING");
        double labSum = activeLabs.stream().mapToDouble(LabRequest::getLabCharges).sum();
        bill.setLabCharges(labSum);

        // Sum medicine charges (simulated)
        double medSum = 0.0;
        if (prescription != null && !prescription.trim().isEmpty()) {
            String[] lines = prescription.split("\n");
            for (String line : lines) {
                String medName = line.split("-")[0].trim();
                Optional<Medicine> medOpt = medicineRepository.findByName(medName);
                if (medOpt.isPresent()) {
                    medSum += medOpt.get().getPrice() * 5; // standard count
                }
            }
        }
        bill.setMedicineCharges(medSum);

        // Sum hospital charges if patient is assigned a bed
        double hospitalCharges = 0.0;
        List<Bed> occupiedBeds = bedRepository.findByOccupied(true);
        for (Bed b : occupiedBeds) {
            if (b.getAssignedPatient().getId().equals(app.getPatient().getId())) {
                hospitalCharges = b.getWardType().equals("ICU") ? 5000.0 : (b.getWardType().equals("PRIVATE") ? 3000.0 : 1000.0);
            }
        }
        bill.setHospitalCharges(hospitalCharges);
        bill.setTotalAmount(bill.getConsultationFee() + bill.getLabCharges() + bill.getMedicineCharges() + bill.getHospitalCharges());
        billingRecordRepository.save(bill);

        logActivity("Automated Billing Invoice " + bill.getInvoiceNumber() + " generated for patient " + app.getPatient().getFullName(), "BILLING");

        return app;
    }

    @Transactional
    public LabRequest assignTechnicianAndSchedule(Long labReqId, String techHospitalId, String date, String time, String room) {
        LabRequest req = labRequestRepository.findById(labReqId)
                .orElseThrow(() -> new RuntimeException("Lab Request not found"));
        User tech = userRepository.findByHospitalId(techHospitalId)
                .orElseThrow(() -> new RuntimeException("Technician not found"));
        
        req.setTechnician(tech);
        req.setAppointmentDate(date);
        req.setAppointmentTime(time);
        req.setRoomNumber(room);
        req.setStatus("SCHEDULED");
        LabRequest saved = labRequestRepository.save(req);
        logActivity("Scheduled Lab Test " + req.getTestName() + " with tech " + tech.getFullName(), "LAB");
        return saved;
    }

    @Transactional
    public LabRequest updateLabStatus(Long labReqId, String status) {
        LabRequest req = labRequestRepository.findById(labReqId)
                .orElseThrow(() -> new RuntimeException("Lab Request not found"));
        req.setStatus(status);
        LabRequest saved = labRequestRepository.save(req);
        logActivity("Lab Request LR-" + req.getId() + " status updated to " + status, "LAB");
        return saved;
    }

    @Transactional
    public LabRequest uploadLabResult(Long labReqId, String result) {
        LabRequest req = labRequestRepository.findById(labReqId)
                .orElseThrow(() -> new RuntimeException("Lab Request not found"));
        req.setResult(result);
        req.setStatus("COMPLETED");
        LabRequest saved = labRequestRepository.save(req);
        logActivity("Lab Test " + req.getTestName() + " result uploaded for " + req.getPatient().getFullName(), "LAB");
        return saved;
    }

    @Transactional
    public Bed allocateBed(String wardType, String patientHospitalId) {
        User patient = userRepository.findByHospitalId(patientHospitalId)
                .orElseThrow(() -> new RuntimeException("Patient not found"));
        List<Bed> availableBeds = bedRepository.findByOccupied(false);
        Bed freeBed = availableBeds.stream()
                .filter(b -> b.getWardType().equalsIgnoreCase(wardType))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("No vacant bed in " + wardType + " ward"));

        freeBed.setOccupied(true);
        freeBed.setAssignedPatient(patient);
        freeBed.setAssignedDate(LocalDateTime.now());
        Bed saved = bedRepository.save(freeBed);
        logActivity("Allocated bed " + saved.getBedNumber() + " to patient " + patient.getFullName(), "SYSTEM");
        return saved;
    }

    @Transactional
    public Bed dischargeInpatient(String bedNumber) {
        List<Bed> occupiedBeds = bedRepository.findByOccupied(true);
        Bed occupiedBed = occupiedBeds.stream()
                .filter(b -> b.getBedNumber().equalsIgnoreCase(bedNumber))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Bed not found or vacant"));

        logActivity("Discharged patient " + occupiedBed.getAssignedPatient().getFullName() + " from bed " + occupiedBed.getBedNumber(), "SYSTEM");
        occupiedBed.setOccupied(false);
        occupiedBed.setAssignedPatient(null);
        occupiedBed.setAssignedDate(null);
        return bedRepository.save(occupiedBed);
    }

    @Transactional
    public BillingRecord checkoutInvoice(Long billId, String paymentMethod, String receptionistSignature) {
        BillingRecord bill = billingRecordRepository.findById(billId)
                .orElseThrow(() -> new RuntimeException("Invoice not found"));
        bill.setPaymentMethod(paymentMethod);
        bill.setStatus("PAID");
        if (receptionistSignature != null && !receptionistSignature.trim().isEmpty()) {
            bill.setReceptionistSignature(receptionistSignature);
        }
        BillingRecord saved = billingRecordRepository.save(bill);
        
        // Update all related patient pending items to BILLED
        List<Appointment> apps = appointmentRepository.findByPatientAndBillingStatus(bill.getPatient(), "PENDING");
        for (Appointment a : apps) {
            a.setBillingStatus("BILLED");
            appointmentRepository.save(a);
        }
        List<LabRequest> labs = labRequestRepository.findByPatientAndBillingStatus(bill.getPatient(), "PENDING");
        for (LabRequest l : labs) {
            l.setBillingStatus("BILLED");
            labRequestRepository.save(l);
        }

        logActivity("Cleared Billing Receipt " + bill.getInvoiceNumber() + " via " + paymentMethod, "BILLING");
        return saved;
    }

    public List<ActivityLog> getRecentLogs() {
        return activityLogRepository.findTop20ByOrderByCreatedAtDesc();
    }

    private void logActivity(String text, String category) {
        ActivityLog log = new ActivityLog(text, category);
        activityLogRepository.save(log);
    }

    public void logUserActivity(String text, String category) {
        logActivity(text, category);
    }

    public List<Counter> getAllCounters() {
        for (Role role : Role.values()) {
            ensureCounterInitialized(role);
        }
        return counterRepository.findAll();
    }

    @Transactional
    public void updateUserStatus(String hospitalId, String status) {
        User user = userRepository.findByHospitalId(hospitalId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        if (!"ACTIVE".equalsIgnoreCase(status) && !"DISABLED".equalsIgnoreCase(status)) {
            throw new IllegalArgumentException("Invalid status: " + status);
        }
        user.setStatus(status.toUpperCase());
        userRepository.save(user);
        logActivity("Updated status of user " + user.getFullName() + " (" + user.getHospitalId() + ") to " + status.toUpperCase(), "SYSTEM");
    }

    @Transactional
    public void deleteUser(String hospitalId) {
        User user = userRepository.findByHospitalId(hospitalId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        if (Role.ADMIN.equals(user.getRole())) {
            throw new IllegalArgumentException("Cannot delete administrator account");
        }
        userRepository.delete(user);
        logActivity("Deleted user account " + user.getFullName() + " (" + user.getHospitalId() + ")", "SYSTEM");
    }

    @Transactional
    public void resetPassword(String hospitalId, String newPassword) {
        User user = userRepository.findByHospitalId(hospitalId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
        logActivity("Reset password for user " + user.getFullName() + " (" + user.getHospitalId() + ")", "SYSTEM");
    }

    public Map<String, Object> getAdminDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalPatients", userRepository.countByRole(Role.PATIENT));
        stats.put("totalDoctors", userRepository.countByRole(Role.DOCTOR));
        stats.put("totalStaff", userRepository.count() - userRepository.countByRole(Role.PATIENT));
        
        Double totalRev = billingRecordRepository.calculateTotalPaidRevenue();
        stats.put("revenue", totalRev != null ? totalRev : 0.0);
        
        stats.put("totalBeds", bedRepository.count());
        stats.put("occupiedBeds", bedRepository.countByOccupied(true));
        stats.put("availableBeds", bedRepository.countByOccupied(false));
        stats.put("labTests", labRequestRepository.count());
        stats.put("lowStockCount", medicineRepository.countLowStockMedicines());

        // Bed distribution
        stats.put("icuBedsOccupied", bedRepository.countByWardTypeAndOccupied("ICU", true));
        stats.put("generalBedsOccupied", bedRepository.countByWardTypeAndOccupied("GENERAL", true));
        stats.put("privateBedsOccupied", bedRepository.countByWardTypeAndOccupied("PRIVATE", true));

        return stats;
    }

    @Transactional
    public void seedInitialData() {
        if (userRepository.count() > 0) {
            if (!userRepository.findByHospitalId("ADMIN001").isPresent()) {
                User admin = new User("ADMIN001", "password", "Super Administrator", "admin@sphospitals.com", "+1 (555) 999-0001", Role.ADMIN);
                registerUser(admin);
            }
            if (!userRepository.findByHospitalId("admin").isPresent()) {
                User admin2 = new User("admin", "password", "Super Administrator", "admin2@sphospitals.com", "+1 (555) 999-0002", Role.ADMIN);
                registerUser(admin2);
            }
            // Check if D103 and D104 are registered, if not register them
            if (!userRepository.findByHospitalId("D103").isPresent()) {
                User arjun = new User("D103", "password", "Dr. Arjun Kumar", "arjun@sphospitals.com", "+1 (555) 103-0003", Role.DOCTOR);
                arjun.setSpecialization("Cardiology");
                arjun.setQualification("MBBS, MD Cardiology");
                arjun.setExperience("10 Years Experience");
                arjun.setConsultationFee(500.0);
                arjun.setAvailableTime("09:00 AM - 01:00 PM");
                arjun.setStatusAvailability("Available");
                registerUser(arjun);
            }
            if (!userRepository.findByHospitalId("D104").isPresent()) {
                User priya = new User("D104", "password", "Dr. Priya Sharma", "priya@sphospitals.com", "+1 (555) 104-0004", Role.DOCTOR);
                priya.setSpecialization("Orthopedics");
                priya.setQualification("MBBS, MS Orthopedics");
                priya.setExperience("8 Years Experience");
                priya.setConsultationFee(450.0);
                priya.setAvailableTime("02:00 PM - 06:00 PM");
                priya.setStatusAvailability("Available");
                registerUser(priya);
            }
            // Also update D101 and D102 metadata
            userRepository.findByHospitalId("D101").ifPresent(u -> {
                u.setFullName("Dr. Mahesh Kumar");
                u.setSpecialization("Cardiology");
                u.setQualification("MBBS, MD");
                u.setExperience("12 Years");
                u.setConsultationFee(500.0);
                u.setAvailableTime("09:00 AM - 01:00 PM");
                u.setStatusAvailability("Available");
                userRepository.save(u);
            });
            userRepository.findByHospitalId("D102").ifPresent(u -> {
                u.setFullName("Dr. Priya Sharma");
                u.setSpecialization("Neurology");
                u.setQualification("MBBS, MD");
                u.setExperience("15 Years");
                u.setConsultationFee(600.0);
                u.setAvailableTime("02:00 PM - 06:00 PM");
                u.setStatusAvailability("Busy");
                userRepository.save(u);
            });
            return;
        }

        // Users seeding
        User admin = new User("ADMIN001", "password", "Super Administrator", "admin@sphospitals.com", "+1 (555) 999-0001", Role.ADMIN);
        registerUser(admin);

        User doctor = new User("D101", "password", "Dr. Mahesh Kumar", "mahesh@sphospitals.com", "+1 (555) 101-0002", Role.DOCTOR);
        doctor.setSpecialization("Cardiology");
        doctor.setAge(42);
        doctor.setGender("Male");
        doctor.setQualification("MBBS, MD");
        doctor.setExperience("12 Years");
        doctor.setConsultationFee(500.0);
        doctor.setAvailableTime("09:00 AM - 01:00 PM");
        doctor.setStatusAvailability("Available");
        registerUser(doctor);

        User doc2 = new User("D102", "password", "Dr. Priya Sharma", "priya@sphospitals.com", "+1 (555) 102-0003", Role.DOCTOR);
        doc2.setSpecialization("Neurology");
        doc2.setAge(48);
        doc2.setGender("Female");
        doc2.setQualification("MBBS, MD");
        doc2.setExperience("15 Years");
        doc2.setConsultationFee(600.0);
        doc2.setAvailableTime("02:00 PM - 06:00 PM");
        doc2.setStatusAvailability("Busy");
        registerUser(doc2);

        User arjun = new User("D103", "password", "Dr. Arjun Kumar", "arjun@sphospitals.com", "+1 (555) 103-0003", Role.DOCTOR);
        arjun.setSpecialization("Cardiology");
        arjun.setQualification("MBBS, MD Cardiology");
        arjun.setExperience("12 Years Experience");
        arjun.setConsultationFee(500.0);
        arjun.setAvailableTime("09:00 AM - 01:00 PM");
        arjun.setStatusAvailability("Available");
        registerUser(arjun);

        User priya = new User("D104", "password", "Dr. Priya Sharma", "priya@sphospitals.com", "+1 (555) 104-0004", Role.DOCTOR);
        priya.setSpecialization("Orthopedics");
        priya.setQualification("MBBS, MS Orthopedics");
        priya.setExperience("8 Years Experience");
        priya.setConsultationFee(450.0);
        priya.setAvailableTime("02:00 PM - 06:00 PM");
        priya.setStatusAvailability("Available");
        registerUser(priya);

        User nurse = new User("N101", "password", "Nurse Helen Miller", "helen@sphospitals.com", "+1 (555) 201-0004", Role.NURSE);
        nurse.setGender("Female");
        nurse.setAge(30);
        registerUser(nurse);

        User labTech = new User("L101", "password", "Lab Tech James Carter", "james@sphospitals.com", "+1 (555) 301-0005", Role.LABORATORY);
        registerUser(labTech);

        User pharmacist = new User("PH101", "password", "Pharmacist Linda Green", "linda@sphospitals.com", "+1 (555) 401-0006", Role.PHARMACIST);
        registerUser(pharmacist);

        User receptionist = new User("R101", "password", "Receptionist Emily Stone", "emily@sphospitals.com", "+1 (555) 501-0007", Role.RECEPTIONIST);
        registerUser(receptionist);

        User patient = new User("P101", "password", "Arthur Pendragon", "arthur@gmail.com", "+1 (555) 601-0008", Role.PATIENT);
        patient.setAge(35);
        patient.setGender("Male");
        patient.setAddress("Camelot Towers, Apt 4B");
        registerUser(patient);

        User patient2 = new User("P102", "password", "Gwen Stacy", "gwen@gmail.com", "+1 (555) 601-0009", Role.PATIENT);
        patient2.setAge(24);
        patient2.setGender("Female");
        patient2.setAddress("Queens Boulevard, NY");
        registerUser(patient2);

        // Bed seeding
        bedRepository.save(new Bed("B-ICU-101", "ICU", false));
        bedRepository.save(new Bed("B-ICU-102", "ICU", false));
        bedRepository.save(new Bed("B-ICU-103", "ICU", false));
        bedRepository.save(new Bed("B-GEN-201", "GENERAL", false));
        bedRepository.save(new Bed("B-GEN-202", "GENERAL", false));
        bedRepository.save(new Bed("B-GEN-203", "GENERAL", false));
        bedRepository.save(new Bed("B-GEN-204", "GENERAL", false));
        bedRepository.save(new Bed("B-PVT-301", "PRIVATE", false));
        bedRepository.save(new Bed("B-PVT-302", "PRIVATE", false));

        // Medicines seeding
        medicineRepository.save(new Medicine("Paracetamol 650mg", "Analgesic", 150, 15.0, 20));
        medicineRepository.save(new Medicine("Amoxicillin 500mg", "Antibiotic", 80, 45.0, 15));
        medicineRepository.save(new Medicine("Atorvastatin 10mg", "Cardiovascular", 120, 35.0, 25));
        medicineRepository.save(new Medicine("Metformin 500mg", "Antidiabetic", 200, 20.0, 30));
        medicineRepository.save(new Medicine("Pantoprazole 40mg", "Antacid", 180, 25.0, 15));
        medicineRepository.save(new Medicine("Cetirizine 10mg", "Antihistamine", 50, 12.0, 10));
        medicineRepository.save(new Medicine("Ibuprofen 400mg", "NSAID", 5, 18.0, 15)); // Low stock test

        // Log seeding
        logActivity("SP Hospitals Database Initialized and Seeded successfully.", "SYSTEM");
    }

    @Transactional
    public HospitalSetting getHospitalSetting() {
        return hospitalSettingRepository.findById(1L).orElseGet(() -> {
            HospitalSetting setting = new HospitalSetting();
            return hospitalSettingRepository.save(setting);
        });
    }

    @Transactional
    public HospitalSetting updateHospitalSetting(HospitalSetting updated) {
        HospitalSetting current = getHospitalSetting();
        if (updated.getHospitalName() != null) current.setHospitalName(updated.getHospitalName());
        if (updated.getTagline() != null) current.setTagline(updated.getTagline());
        if (updated.getAddress() != null) current.setAddress(updated.getAddress());
        if (updated.getPhone() != null) current.setPhone(updated.getPhone());
        if (updated.getEmail() != null) current.setEmail(updated.getEmail());
        if (updated.getWebsite() != null) current.setWebsite(updated.getWebsite());
        if (updated.getLogoBase64() != null) current.setLogoBase64(updated.getLogoBase64());
        HospitalSetting saved = hospitalSettingRepository.save(current);
        logActivity("Hospital branding and logo updated", "ADMIN");
        return saved;
    }

    @Transactional
    public User updateProfilePhoto(String hospitalId, String base64Photo) {
        User user = userRepository.findByHospitalId(hospitalId)
                .orElseThrow(() -> new RuntimeException("User not found: " + hospitalId));
        user.setProfilePicture(base64Photo);
        User saved = userRepository.save(user);
        logActivity("Updated profile photograph for " + user.getFullName(), "PROFILE");
        return saved;
    }

    @Transactional
    public User updateDigitalSignature(String hospitalId, String base64Sig) {
        User user = userRepository.findByHospitalId(hospitalId)
                .orElseThrow(() -> new RuntimeException("User not found: " + hospitalId));
        user.setDigitalSignature(base64Sig);
        User saved = userRepository.save(user);
        logActivity("Updated digital signature for " + user.getFullName() + " (" + user.getRole() + ")", "PROFILE");
        return saved;
    }

    @Transactional
    public User updateUserProfile(String hospitalId, Map<String, Object> updates) {
        User user = userRepository.findByHospitalId(hospitalId)
                .orElseThrow(() -> new RuntimeException("User not found: " + hospitalId));
        if (updates.containsKey("fullName")) user.setFullName((String) updates.get("fullName"));
        if (updates.containsKey("email")) user.setEmail((String) updates.get("email"));
        if (updates.containsKey("phone")) user.setPhone((String) updates.get("phone"));
        if (updates.containsKey("department")) user.setDepartment((String) updates.get("department"));
        if (updates.containsKey("consultationRoom")) user.setConsultationRoom((String) updates.get("consultationRoom"));
        if (updates.containsKey("designation")) user.setDesignation((String) updates.get("designation"));
        if (updates.containsKey("wardAssignment")) user.setWardAssignment((String) updates.get("wardAssignment"));
        if (updates.containsKey("shiftDetails")) user.setShiftDetails((String) updates.get("shiftDetails"));
        if (updates.containsKey("specialization")) user.setSpecialization((String) updates.get("specialization"));
        if (updates.containsKey("qualification")) user.setQualification((String) updates.get("qualification"));
        if (updates.containsKey("experience")) user.setExperience((String) updates.get("experience"));
        if (updates.containsKey("address")) user.setAddress((String) updates.get("address"));
        if (updates.containsKey("age") && updates.get("age") != null) user.setAge(Integer.parseInt(updates.get("age").toString()));
        if (updates.containsKey("gender")) user.setGender((String) updates.get("gender"));

        User saved = userRepository.save(user);
        logActivity("Updated profile information for " + user.getFullName(), "PROFILE");
        return saved;
    }

    @Transactional
    public NursingRecord saveNursingRecord(NursingRecord record) {
        NursingRecord saved = nursingRecordRepository.save(record);
        logActivity("Nursing record and vitals recorded for patient " + record.getPatient().getFullName() + " by Nurse " + (record.getNurse() != null ? record.getNurse().getFullName() : "N/A"), "NURSE");
        return saved;
    }

    public List<NursingRecord> getPatientNursingRecords(String patientHospitalId) {
        User patient = userRepository.findByHospitalId(patientHospitalId)
                .orElseThrow(() -> new RuntimeException("Patient not found"));
        return nursingRecordRepository.findByPatientOrderByRecordedAtDesc(patient);
    }
}

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { Layout } from './components/Layout';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { Dashboard } from './pages/Dashboard';

// Doctor module pages
import { DoctorDashboard } from './pages/DoctorDashboard';
import { AppointmentsPage } from './pages/doctor/AppointmentsPage';
import { ConsultationPage } from './pages/doctor/ConsultationPage';
import { PatientRecordsPage as DoctorPatientRecordsPage } from './pages/doctor/PatientRecordsPage';
import { PrescriptionPage } from './pages/doctor/PrescriptionPage';
import { DoctorLaboratoryPage } from './pages/doctor/DoctorLaboratoryPage';
import { RadiologyPage } from './pages/doctor/RadiologyPage';
import { FollowUpPage } from './pages/doctor/FollowUpPage';
import { CertificatesPage } from './pages/doctor/CertificatesPage';
import { ReferralsPage } from './pages/doctor/ReferralsPage';
import { DoctorReportsPage } from './pages/doctor/DoctorReportsPage';
import { DoctorProfilePage } from './pages/doctor/DoctorProfilePage';

// Receptionist module pages
import { ReceptionistDashboard } from './pages/ReceptionistDashboard';
import { BookAppointmentPage } from './pages/reception/BookAppointmentPage';
import { RegisterPatientPage } from './pages/reception/RegisterPatientPage';
import { AppointmentQueuePage } from './pages/reception/AppointmentQueuePage';
import { BillingDeskPage } from './pages/reception/BillingDeskPage';
import { ReceptionBedManagementPage } from './pages/reception/ReceptionBedManagementPage';
import { ReceptionReportsPage } from './pages/reception/ReceptionReportsPage';

// Nurse module pages
import { NurseDashboard } from './pages/NurseDashboard';
import { NursePatientsPage } from './pages/nurse/NursePatientsPage';
import { VitalsPage } from './pages/nurse/VitalsPage';
import { MARPage } from './pages/nurse/MARPage';
import { IVFluidPage } from './pages/nurse/IVFluidPage';
import { DressingPage } from './pages/nurse/DressingPage';
import { ShiftReportPage } from './pages/nurse/ShiftReportPage';
import { WardBedsPage } from './pages/nurse/WardBedsPage';

// Laboratory module pages
import { LabDashboard } from './pages/LabDashboard';
import { LabRequestsPage } from './pages/lab/LabRequestsPage';
import { ResultEntryPage } from './pages/lab/ResultEntryPage';
import { EquipmentPage } from './pages/lab/EquipmentPage';
import { LabReportsPage } from './pages/lab/LabReportsPage';

// Pharmacy module pages
import { PharmacyDashboard } from './pages/PharmacyDashboard';
import { DispensePage } from './pages/pharmacy/DispensePage';
import { InventoryPage } from './pages/pharmacy/InventoryPage';
import { PharmacyReportsPage } from './pages/pharmacy/PharmacyReportsPage';

// Admin pages
import { AdminDashboard } from './pages/AdminDashboard';
import { CashierDashboard } from './pages/CashierDashboard';

// Patient pages
import { PatientDashboard } from './pages/PatientDashboard';
import { PatientAppointmentsPage } from './pages/patient/PatientAppointmentsPage';
import { PatientRecordsPage } from './pages/patient/PatientRecordsPage';
import { PatientBillsPage } from './pages/patient/PatientBillsPage';
import { PatientLabReportsPage } from './pages/patient/PatientLabReportsPage';
import { PatientMediKioskPage } from './pages/patient/PatientMediKioskPage';
import { 
  MyAppointmentsPage, MyDoctorsPage, PrescriptionsPage, PatientRadiologyPage, 
  MedicineReminderPage, HealthDashboardPage, HealthTimelinePage, EmergencyInfoPage, 
  FamilyMembersPage, NotificationsPage, DownloadsPage, FeedbackPage, 
  SupportPage, HospitalNavigationPage, InsurancePage, PatientProfilePage 
} from './pages/patient/PatientModulePages';

// Role → home dashboard URL mapping
const ROLE_HOME: Record<string, string> = {
  DOCTOR: '/doctor/dashboard',
  RECEPTIONIST: '/reception/dashboard',
  NURSE: '/nurse/dashboard',
  LABORATORY: '/lab/dashboard',
  PHARMACIST: '/pharmacy/dashboard',
  CASHIER: '/cashier/dashboard',
  ADMIN: '/admin/dashboard',
  PATIENT: '/patient/dashboard',
};

// Role → allowed URL prefixes
const ROLE_PREFIXES: Record<string, string[]> = {
  DOCTOR: ['/doctor'],
  RECEPTIONIST: ['/reception'],
  NURSE: ['/nurse'],
  LABORATORY: ['/lab'],
  PHARMACIST: ['/pharmacy'],
  CASHIER: ['/cashier'],
  ADMIN: ['/admin', '/doctor', '/nurse', '/lab', '/pharmacy', '/reception', '/cashier', '/patient'],
  PATIENT: ['/patient'],
};

// Protected Route Wrapper
const ProtectedRoute: React.FC<{ children: React.ReactNode; roles?: string[] }> = ({ children, roles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7FBFF]">
        <span className="w-8 h-8 border-4 border-[#0A4D8C] border-t-transparent rounded-full animate-spin"></span>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // If specific roles required, check
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={ROLE_HOME[user.role] || '/dashboard'} replace />;
  }

  // Prefix-based access check for non-dashboard paths
  const path = location.pathname;
  if (path !== '/dashboard') {
    const allowed = ROLE_PREFIXES[user.role] || [];
    const isAllowed = allowed.some(prefix => path.startsWith(prefix));
    if (!isAllowed) {
      return <Navigate to={ROLE_HOME[user.role] || '/dashboard'} replace />;
    }
  }

  return <Layout>{children}</Layout>;
};

export const AppContent: React.FC = () => {
  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />

      {/* Legacy /dashboard → redirect to role home */}
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />

      {/* ── DOCTOR ROUTES ── */}
      <Route path="/doctor/dashboard" element={<ProtectedRoute roles={['DOCTOR','ADMIN']}><DoctorDashboard /></ProtectedRoute>} />
      <Route path="/doctor/appointments" element={<ProtectedRoute roles={['DOCTOR','ADMIN']}><AppointmentsPage /></ProtectedRoute>} />
      <Route path="/doctor/consultation" element={<ProtectedRoute roles={['DOCTOR','ADMIN']}><ConsultationPage /></ProtectedRoute>} />
      <Route path="/doctor/patient-records" element={<ProtectedRoute roles={['DOCTOR','ADMIN']}><DoctorPatientRecordsPage /></ProtectedRoute>} />
      <Route path="/doctor/prescriptions" element={<ProtectedRoute roles={['DOCTOR','ADMIN']}><PrescriptionPage /></ProtectedRoute>} />
      <Route path="/doctor/laboratory" element={<ProtectedRoute roles={['DOCTOR','ADMIN']}><DoctorLaboratoryPage /></ProtectedRoute>} />
      <Route path="/doctor/radiology" element={<ProtectedRoute roles={['DOCTOR','ADMIN']}><RadiologyPage /></ProtectedRoute>} />
      <Route path="/doctor/follow-ups" element={<ProtectedRoute roles={['DOCTOR','ADMIN']}><FollowUpPage /></ProtectedRoute>} />
      <Route path="/doctor/certificates" element={<ProtectedRoute roles={['DOCTOR','ADMIN']}><CertificatesPage /></ProtectedRoute>} />
      <Route path="/doctor/referrals" element={<ProtectedRoute roles={['DOCTOR','ADMIN']}><ReferralsPage /></ProtectedRoute>} />
      <Route path="/doctor/reports" element={<ProtectedRoute roles={['DOCTOR','ADMIN']}><DoctorReportsPage /></ProtectedRoute>} />
      <Route path="/doctor/profile" element={<ProtectedRoute roles={['DOCTOR']}><DoctorProfilePage /></ProtectedRoute>} />

      {/* ── RECEPTIONIST ROUTES ── */}
      <Route path="/reception/dashboard" element={<ProtectedRoute roles={['RECEPTIONIST','ADMIN']}><ReceptionistDashboard /></ProtectedRoute>} />
      <Route path="/reception/appointments" element={<ProtectedRoute roles={['RECEPTIONIST','ADMIN']}><BookAppointmentPage /></ProtectedRoute>} />
      <Route path="/reception/register-patient" element={<ProtectedRoute roles={['RECEPTIONIST','ADMIN']}><RegisterPatientPage /></ProtectedRoute>} />
      <Route path="/reception/queue" element={<ProtectedRoute roles={['RECEPTIONIST','ADMIN']}><AppointmentQueuePage /></ProtectedRoute>} />
      <Route path="/reception/billing" element={<ProtectedRoute roles={['RECEPTIONIST','ADMIN']}><BillingDeskPage /></ProtectedRoute>} />
      <Route path="/reception/beds" element={<ProtectedRoute roles={['RECEPTIONIST','ADMIN']}><ReceptionBedManagementPage /></ProtectedRoute>} />
      <Route path="/reception/reports" element={<ProtectedRoute roles={['RECEPTIONIST','ADMIN']}><ReceptionReportsPage /></ProtectedRoute>} />

      {/* ── NURSE ROUTES ── */}
      <Route path="/nurse/dashboard" element={<ProtectedRoute roles={['NURSE','ADMIN']}><NurseDashboard /></ProtectedRoute>} />
      <Route path="/nurse/patients" element={<ProtectedRoute roles={['NURSE','ADMIN']}><NursePatientsPage /></ProtectedRoute>} />
      <Route path="/nurse/vitals" element={<ProtectedRoute roles={['NURSE','ADMIN']}><VitalsPage /></ProtectedRoute>} />
      <Route path="/nurse/mar" element={<ProtectedRoute roles={['NURSE','ADMIN']}><MARPage /></ProtectedRoute>} />
      <Route path="/nurse/iv-fluid" element={<ProtectedRoute roles={['NURSE','ADMIN']}><IVFluidPage /></ProtectedRoute>} />
      <Route path="/nurse/dressing" element={<ProtectedRoute roles={['NURSE','ADMIN']}><DressingPage /></ProtectedRoute>} />
      <Route path="/nurse/shift-report" element={<ProtectedRoute roles={['NURSE','ADMIN']}><ShiftReportPage /></ProtectedRoute>} />
      <Route path="/nurse/beds" element={<ProtectedRoute roles={['NURSE','ADMIN']}><WardBedsPage /></ProtectedRoute>} />

      {/* ── LABORATORY ROUTES ── */}
      <Route path="/lab/dashboard" element={<ProtectedRoute roles={['LABORATORY','ADMIN']}><LabDashboard /></ProtectedRoute>} />
      <Route path="/lab/requests" element={<ProtectedRoute roles={['LABORATORY','ADMIN']}><LabRequestsPage /></ProtectedRoute>} />
      <Route path="/lab/result-entry" element={<ProtectedRoute roles={['LABORATORY','ADMIN']}><ResultEntryPage /></ProtectedRoute>} />
      <Route path="/lab/equipment" element={<ProtectedRoute roles={['LABORATORY','ADMIN']}><EquipmentPage /></ProtectedRoute>} />
      <Route path="/lab/reports" element={<ProtectedRoute roles={['LABORATORY','ADMIN']}><LabReportsPage /></ProtectedRoute>} />

      {/* ── PHARMACY ROUTES ── */}
      <Route path="/pharmacy/dashboard" element={<ProtectedRoute roles={['PHARMACIST','ADMIN']}><PharmacyDashboard /></ProtectedRoute>} />
      <Route path="/pharmacy/dispense" element={<ProtectedRoute roles={['PHARMACIST','ADMIN']}><DispensePage /></ProtectedRoute>} />
      <Route path="/pharmacy/inventory" element={<ProtectedRoute roles={['PHARMACIST','ADMIN']}><InventoryPage /></ProtectedRoute>} />
      <Route path="/pharmacy/reports" element={<ProtectedRoute roles={['PHARMACIST','ADMIN']}><PharmacyReportsPage /></ProtectedRoute>} />

      {/* ── CASHIER ROUTES ── */}
      <Route path="/cashier/dashboard" element={<ProtectedRoute roles={['CASHIER','ADMIN']}><CashierDashboard /></ProtectedRoute>} />
      <Route path="/cashier/invoices" element={<ProtectedRoute roles={['CASHIER','ADMIN']}><CashierDashboard /></ProtectedRoute>} />
      <Route path="/cashier/transactions" element={<ProtectedRoute roles={['CASHIER','ADMIN']}><CashierDashboard /></ProtectedRoute>} />

      {/* ── ADMIN ROUTES ── */}
      <Route path="/admin/dashboard" element={<ProtectedRoute roles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />

      {/* ── PATIENT ROUTES ── */}
      <Route path="/patient/dashboard" element={<ProtectedRoute roles={['PATIENT']}><PatientDashboard /></ProtectedRoute>} />
      <Route path="/patient/appointments" element={<ProtectedRoute roles={['PATIENT']}><PatientAppointmentsPage /></ProtectedRoute>} />
      <Route path="/patient/records" element={<ProtectedRoute roles={['PATIENT']}><PatientRecordsPage /></ProtectedRoute>} />
      <Route path="/patient/bills" element={<ProtectedRoute roles={['PATIENT']}><PatientBillsPage /></ProtectedRoute>} />
      <Route path="/patient/lab-reports" element={<ProtectedRoute roles={['PATIENT']}><PatientLabReportsPage /></ProtectedRoute>} />
      <Route path="/patient/my-appointments" element={<ProtectedRoute roles={['PATIENT']}><MyAppointmentsPage /></ProtectedRoute>} />
      <Route path="/patient/doctors" element={<ProtectedRoute roles={['PATIENT']}><MyDoctorsPage /></ProtectedRoute>} />
      <Route path="/patient/prescriptions" element={<ProtectedRoute roles={['PATIENT']}><PrescriptionsPage /></ProtectedRoute>} />
      <Route path="/patient/radiology" element={<ProtectedRoute roles={['PATIENT']}><PatientRadiologyPage /></ProtectedRoute>} />
      <Route path="/patient/reminders" element={<ProtectedRoute roles={['PATIENT']}><MedicineReminderPage /></ProtectedRoute>} />
      <Route path="/patient/health" element={<ProtectedRoute roles={['PATIENT']}><HealthDashboardPage /></ProtectedRoute>} />
      <Route path="/patient/timeline" element={<ProtectedRoute roles={['PATIENT']}><HealthTimelinePage /></ProtectedRoute>} />
      <Route path="/patient/emergency" element={<ProtectedRoute roles={['PATIENT']}><EmergencyInfoPage /></ProtectedRoute>} />
      <Route path="/patient/family" element={<ProtectedRoute roles={['PATIENT']}><FamilyMembersPage /></ProtectedRoute>} />
      <Route path="/patient/notifications" element={<ProtectedRoute roles={['PATIENT']}><NotificationsPage /></ProtectedRoute>} />
      <Route path="/patient/downloads" element={<ProtectedRoute roles={['PATIENT']}><DownloadsPage /></ProtectedRoute>} />
      <Route path="/patient/feedback" element={<ProtectedRoute roles={['PATIENT']}><FeedbackPage /></ProtectedRoute>} />
      <Route path="/patient/support" element={<ProtectedRoute roles={['PATIENT']}><SupportPage /></ProtectedRoute>} />
      <Route path="/patient/navigation" element={<ProtectedRoute roles={['PATIENT']}><HospitalNavigationPage /></ProtectedRoute>} />
      <Route path="/patient/insurance" element={<ProtectedRoute roles={['PATIENT']}><InsurancePage /></ProtectedRoute>} />
      <Route path="/patient/profile" element={<ProtectedRoute roles={['PATIENT']}><PatientProfilePage /></ProtectedRoute>} />
      <Route path="/patient/medikiosk" element={<ProtectedRoute roles={['PATIENT']}><PatientMediKioskPage /></ProtectedRoute>} />

      {/* Wildcard Redirect */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <NotificationProvider>
          <AppContent />
        </NotificationProvider>
      </AuthProvider>
    </Router>
  );
}

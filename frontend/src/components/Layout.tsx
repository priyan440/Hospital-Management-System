import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Menu, X, LogOut, Bell, LayoutDashboard, UserSquare2,
  Calendar, FileHeart, FlaskConical, Pill, Receipt,
  Activity, Settings, ShieldAlert, HeartPulse, Download,
  Stethoscope, ClipboardList, FileText, Microscope, Syringe,
  BedDouble, BarChart3, UserCog, Package, Users, Building2,
  FilePlus, Bandage, Droplets, ShieldCheck, Scan, CreditCard,
  BookOpen, TrendingUp, Star, Mail, History
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface LayoutProps {
  children: React.ReactNode;
}

interface NavItem {
  name: string;
  path: string;
  icon: React.ElementType;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isActivityOpen, setIsActivityOpen] = useState(false);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (!user) return <>{children}</>;

  const getLinksByRole = (role: string): NavItem[] => {
    switch (role) {
      case 'DOCTOR':
        return [
          { name: 'Doctor Portal', path: '/doctor/dashboard', icon: LayoutDashboard },
          { name: 'Today\'s Appointments', path: '/doctor/appointments', icon: Calendar },
          { name: 'Consultation Workspace', path: '/doctor/consultation', icon: Stethoscope },
          { name: 'Patient Records', path: '/doctor/patient-records', icon: FileHeart },
          { name: 'Prescription Management', path: '/doctor/prescriptions', icon: Pill },
          { name: 'Laboratory Requests', path: '/doctor/laboratory', icon: FlaskConical },
          { name: 'Radiology Reports', path: '/doctor/radiology', icon: Scan },
          { name: 'Follow-up Management', path: '/doctor/follow-ups', icon: ClipboardList },
          { name: 'Medical Certificates', path: '/doctor/certificates', icon: FileText },
          { name: 'Referral Letters', path: '/doctor/referrals', icon: Mail },
          { name: 'Reports & Analytics', path: '/doctor/reports', icon: BarChart3 },
          { name: 'My Profile', path: '/doctor/profile', icon: UserCog },
        ];

      case 'RECEPTIONIST':
        return [
          { name: 'Reception Portal', path: '/reception/dashboard', icon: LayoutDashboard },
          { name: 'Book Appointment', path: '/reception/appointments', icon: Calendar },
          { name: 'Register Patient', path: '/reception/register-patient', icon: FilePlus },
          { name: 'Appointment Queue', path: '/reception/queue', icon: ClipboardList },
          { name: 'Billing Desk', path: '/reception/billing', icon: Receipt },
          { name: 'Bed Allocation', path: '/reception/beds', icon: BedDouble },
          { name: 'Daily Reports', path: '/reception/reports', icon: BarChart3 },
        ];

      case 'NURSE':
        return [
          { name: 'Nurse Portal', path: '/nurse/dashboard', icon: LayoutDashboard },
          { name: 'Assigned Patients', path: '/nurse/patients', icon: Users },
          { name: 'Record Vitals', path: '/nurse/vitals', icon: Activity },
          { name: 'Medication (MAR)', path: '/nurse/mar', icon: Pill },
          { name: 'IV Fluid Monitoring', path: '/nurse/iv-fluid', icon: Droplets },
          { name: 'Wound Dressing', path: '/nurse/dressing', icon: Bandage },
          { name: 'Shift Handover', path: '/nurse/shift-report', icon: FileText },
          { name: 'Ward & Beds', path: '/nurse/beds', icon: BedDouble },
        ];

      case 'LABORATORY':
        return [
          { name: 'Laboratory Portal', path: '/lab/dashboard', icon: LayoutDashboard },
          { name: 'Pending Requests', path: '/lab/requests', icon: ClipboardList },
          { name: 'Result Entry', path: '/lab/result-entry', icon: Microscope },
          { name: 'Equipment Log', path: '/lab/equipment', icon: Package },
          { name: 'Lab Analytics', path: '/lab/reports', icon: BarChart3 },
        ];

      case 'PHARMACIST':
        return [
          { name: 'Pharmacy Portal', path: '/pharmacy/dashboard', icon: LayoutDashboard },
          { name: 'Prescription Dispense', path: '/pharmacy/dispense', icon: Pill },
          { name: 'Medicine Inventory', path: '/pharmacy/inventory', icon: Package },
          { name: 'Pharmacy Reports', path: '/pharmacy/reports', icon: BarChart3 },
        ];

      case 'ADMIN':
        return [
          { name: 'Admin Portal', path: '/admin/dashboard', icon: LayoutDashboard },
          { name: 'Doctor Portal', path: '/doctor/dashboard', icon: Stethoscope },
          { name: 'Reception Portal', path: '/reception/dashboard', icon: Building2 },
          { name: 'Nurse Portal', path: '/nurse/dashboard', icon: HeartPulse },
          { name: 'Laboratory Portal', path: '/lab/dashboard', icon: FlaskConical },
          { name: 'Pharmacy Portal', path: '/pharmacy/dashboard', icon: Pill },
        ];

      case 'PATIENT':
        return [
          { name: 'Patient Portal', path: '/patient/dashboard', icon: LayoutDashboard },
          { name: 'My Appointments', path: '/patient/appointments', icon: Calendar },
          { name: 'Medical Records', path: '/patient/records', icon: FileHeart },
          { name: 'Lab Reports', path: '/patient/lab-reports', icon: FlaskConical },
          { name: 'Bills & Payments', path: '/patient/bills', icon: CreditCard },
        ];

      default:
        return [{ name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard }];
    }
  };

  const menuItems = getLinksByRole(user.role);

  const isActive = (path: string) =>
    location.pathname === path || (path !== '/dashboard' && location.pathname.startsWith(path) && path.length > 1);

  const roleColor: Record<string, string> = {
    DOCTOR: '#0A4D8C',
    RECEPTIONIST: '#7C3AED',
    NURSE: '#059669',
    LABORATORY: '#D97706',
    PHARMACIST: '#DC2626',
    ADMIN: '#1E293B',
    PATIENT: '#0891B2',
  };
  const accentColor = roleColor[user.role] || '#0A4D8C';

  return (
    <div className="flex h-screen overflow-hidden bg-[#F7FBFF]">
      {/* Sidebar */}
      <motion.aside
        animate={{ width: isSidebarOpen ? 260 : 72 }}
        transition={{ type: 'tween', duration: 0.25 }}
        className="hidden md:flex flex-col bg-white border-r border-slate-100 shadow-md relative z-20 shrink-0 h-full overflow-hidden"
      >
        {/* Sidebar Header */}
        <div className="p-4 flex items-center gap-3 border-b border-slate-50 min-h-[64px]">
          <img src="/logo.png" alt="Logo" className="w-10 h-10 object-contain rounded-xl shadow-xs" />
          {isSidebarOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="flex flex-col select-none overflow-hidden"
            >
              <span className="font-black text-[#0A4D8C] tracking-wide leading-none text-[18px] whitespace-nowrap">SP HOSPITALS</span>
              <span className="text-[9px] text-[#00A6B4] font-bold tracking-wider whitespace-nowrap">Caring for Life, Healing with Compassion</span>
            </motion.div>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 p-3 flex flex-col gap-0.5 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                title={!isSidebarOpen ? item.name : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-semibold transition-all duration-200 group text-left ${
                  active
                    ? 'text-white shadow-sm'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                }`}
                style={active ? { backgroundColor: accentColor } : {}}
              >
                <Icon size={17} className={active ? 'text-white' : 'text-slate-400 group-hover:text-slate-600 shrink-0'} />
                {isSidebarOpen && <span className="text-[13px] truncate">{item.name}</span>}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-slate-50 flex flex-col gap-2">
          {isSidebarOpen && (
            <div className="bg-slate-50 p-3 rounded-xl flex items-center gap-2.5 overflow-hidden">
              <div
                className="w-8 h-8 rounded-full text-white flex items-center justify-center font-bold text-xs select-none shrink-0"
                style={{ backgroundColor: accentColor }}
              >
                {user.fullName.charAt(0)}
              </div>
              <div className="flex-1 overflow-hidden">
                <p className="text-xs font-semibold text-slate-700 truncate leading-none mb-0.5">{user.fullName}</p>
                <p className="text-[10px] text-slate-400 truncate leading-none">{user.hospitalId} · {user.role}</p>
              </div>
              <div className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" title="Online" />
            </div>
          )}
          <button
            onClick={() => { logout(); navigate('/login'); }}
            className="w-full flex items-center gap-3 p-2.5 rounded-xl font-semibold text-red-500 hover:bg-red-50 transition-colors"
          >
            <LogOut size={17} />
            {isSidebarOpen && <span className="text-[13px]">Sign Out</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-5 z-10 gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="text-slate-400 hover:text-slate-600 transition-colors shrink-0"
            >
              <Menu size={20} />
            </button>
            <div className="min-w-0 hidden sm:block">
              <h1 className="text-lg font-black text-slate-800 truncate leading-tight">
                {location.pathname.includes('/dashboard') && `Welcome, ${user.fullName}`}
                {location.pathname === '/doctor/appointments' && 'Today\'s Appointments'}
                {location.pathname === '/doctor/consultation' && 'Consultation Workspace'}
                {location.pathname === '/doctor/patient-records' && 'Patient Records'}
                {location.pathname === '/doctor/prescriptions' && 'Prescription Management'}
                {location.pathname === '/doctor/laboratory' && 'Laboratory Requests'}
                {location.pathname === '/doctor/radiology' && 'Radiology Reports'}
                {location.pathname === '/doctor/follow-ups' && 'Follow-up Management'}
                {location.pathname === '/doctor/certificates' && 'Medical Certificates'}
                {location.pathname === '/doctor/referrals' && 'Referral Letters'}
                {location.pathname === '/doctor/reports' && 'Reports & Analytics'}
                {location.pathname === '/doctor/profile' && 'My Profile'}
                {location.pathname === '/reception/appointments' && 'Book Appointment'}
                {location.pathname === '/reception/register-patient' && 'Register New Patient'}
                {location.pathname === '/reception/queue' && 'Appointment Queue'}
                {location.pathname === '/reception/billing' && 'Billing Desk'}
                {location.pathname === '/reception/beds' && 'Bed Allocation'}
                {location.pathname === '/reception/reports' && 'Daily Reports'}
                {location.pathname === '/nurse/patients' && 'Assigned Inpatients'}
                {location.pathname === '/nurse/vitals' && 'Patient Vitals'}
                {location.pathname === '/nurse/mar' && 'Medication Administration'}
                {location.pathname === '/nurse/iv-fluid' && 'IV Fluid Monitoring'}
                {location.pathname === '/nurse/dressing' && 'Wound Dressing'}
                {location.pathname === '/nurse/shift-report' && 'Shift Handover'}
                {location.pathname === '/nurse/beds' && 'Ward & Beds'}
                {location.pathname === '/lab/requests' && 'Pending Lab Requests'}
                {location.pathname === '/lab/result-entry' && 'Test Result Entry'}
                {location.pathname === '/lab/equipment' && 'Equipment Log'}
                {location.pathname === '/lab/reports' && 'Lab Analytics'}
                {location.pathname === '/pharmacy/dispense' && 'Prescription Dispense'}
                {location.pathname === '/pharmacy/inventory' && 'Medicine Inventory'}
                {location.pathname === '/pharmacy/reports' && 'Pharmacy Reports'}
                {location.pathname === '/patient/appointments' && 'My Appointments'}
                {location.pathname === '/patient/records' && 'Medical Records'}
                {location.pathname === '/patient/lab-reports' && 'Lab Reports'}
                {location.pathname === '/patient/bills' && 'Bills & Payments'}
              </h1>
              <p className="text-[10px] text-slate-400 font-medium">SP Hospitals · {user.role}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* Live Clock */}
            <div className="hidden lg:flex flex-col items-end">
              <span className="text-[11px] font-bold text-slate-600">
                {time.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
              <span className="text-[9px] text-slate-400 uppercase font-medium">
                {time.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
              </span>
            </div>

            {/* Notification Bell */}
            <button
              onClick={() => setIsActivityOpen(true)}
              className="p-2 rounded-xl hover:bg-slate-50 text-slate-400 hover:text-[#0A4D8C] transition-colors relative"
            >
              <Bell size={19} />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-red-500" />
            </button>

            {/* Mobile Logout */}
            <button
              onClick={() => logout()}
              className="md:hidden p-2 rounded-xl text-red-500 hover:bg-red-50 transition-colors"
            >
              <LogOut size={18} />
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6 bg-[#F7FBFF]">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Notification Slide Panel */}
      <AnimatePresence>
        {isActivityOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsActivityOpen(false)}
              className="fixed inset-0 bg-slate-900/10 backdrop-blur-sm z-30"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.28 }}
              className="fixed right-0 top-0 bottom-0 w-80 bg-white shadow-2xl z-40 border-l border-slate-100 flex flex-col"
            >
              <div className="p-5 border-b border-slate-50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell className="text-[#0A4D8C]" size={18} />
                  <span className="font-bold text-slate-800 text-sm">Notifications</span>
                  <span className="bg-red-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full">4</span>
                </div>
                <button onClick={() => setIsActivityOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                  <X size={18} />
                </button>
              </div>
              <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-3">
                {[
                  { color: '#0A4D8C', time: '10 mins ago', title: 'Appointment booked by Arthur Pendragon', sub: 'Dr. Sarah Connor · 10:30 AM' },
                  { color: '#00A6B4', time: '1 hour ago', title: 'Lab report ready – Arthur Pendragon', sub: 'CBC · Haematology results uploaded' },
                  { color: '#EF4444', time: '3 hours ago', title: 'Low Stock: Ibuprofen 400mg', sub: 'Only 5 units remaining · Pharmacy' },
                  { color: '#10B981', time: '5 hours ago', title: 'Invoice INV10001 paid', sub: 'Arthur Pendragon · ₹2,500 cleared' },
                ].map((n, i) => (
                  <div key={i} className="border-l-2 pl-3 py-1.5" style={{ borderColor: n.color }}>
                    <span className="text-[10px] text-slate-400 font-medium block">{n.time}</span>
                    <span className="text-xs font-semibold text-slate-700 block">{n.title}</span>
                    <span className="text-[10px] text-slate-400 block">{n.sub}</span>
                  </div>
                ))}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

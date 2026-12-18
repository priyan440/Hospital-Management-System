import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { API_BASE_URL } from '../config';
import {
  Menu, X, LogOut, Bell, LayoutDashboard, Calendar, FileHeart,
  FlaskConical, Pill, Receipt, Activity, ShieldAlert, HeartPulse,
  Stethoscope, ClipboardList, FileText, Microscope, BedDouble,
  BarChart3, UserCog, Package, Users, Building2, FilePlus,
  Bandage, Droplets, Scan, CreditCard, Bot, ChevronLeft,
  ChevronRight, UserSquare2, RefreshCw, MessageSquareHeart, Clock, ShieldCheck
} from 'lucide-react';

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
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const token = localStorage.getItem('token');
      const [listRes, countRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/notifications`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${API_BASE_URL}/notifications/unread-count`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      setNotifications(listRes.data || []);
      setUnreadCount(countRes.data?.count || 0);
    } catch {
      // silent fail if offline
    }
  }, [user]);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  if (!user) return <>{children}</>;

  const markAllRead = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${API_BASE_URL}/notifications/read-all`, {}, { headers: { Authorization: `Bearer ${token}` } });
      setUnreadCount(0);
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch {
      // ignore
    }
  };

  const getLinksByRole = (role: string): NavItem[] => {
    switch (role) {
      case 'DOCTOR':
        return [
          { name: 'Dashboard', path: '/doctor/dashboard', icon: LayoutDashboard },
          { name: 'Appointments', path: '/doctor/appointments', icon: Calendar },
          { name: 'Consultation', path: '/doctor/consultation', icon: Stethoscope },
          { name: 'Patient Records', path: '/doctor/patient-records', icon: FileHeart },
          { name: 'Prescriptions', path: '/doctor/prescriptions', icon: Pill },
          { name: 'Lab Requests', path: '/doctor/laboratory', icon: FlaskConical },
          { name: 'Radiology', path: '/doctor/radiology', icon: Scan },
          { name: 'Follow-ups', path: '/doctor/follow-ups', icon: ClipboardList },
          { name: 'Certificates', path: '/doctor/certificates', icon: FileText },
          { name: 'Referrals', path: '/doctor/referrals', icon: Users },
          { name: 'Reports', path: '/doctor/reports', icon: BarChart3 },
          { name: 'Profile', path: '/doctor/profile', icon: UserCog },
        ];
      case 'RECEPTIONIST':
        return [
          { name: 'Dashboard', path: '/reception/dashboard', icon: LayoutDashboard },
          { name: 'Register Patient', path: '/reception/register-patient', icon: FilePlus },
          { name: 'Book Appointment', path: '/reception/appointments', icon: Calendar },
          { name: 'Patient Queue', path: '/reception/queue', icon: ClipboardList },
          { name: 'Admissions & Beds', path: '/reception/beds', icon: BedDouble },
          { name: 'Billing Desk', path: '/reception/billing', icon: Receipt },
          { name: 'Reports', path: '/reception/reports', icon: BarChart3 },
        ];
      case 'NURSE':
        return [
          { name: 'Dashboard', path: '/nurse/dashboard', icon: LayoutDashboard },
          { name: 'Assigned Patients', path: '/nurse/patients', icon: Users },
          { name: 'Vital Signs', path: '/nurse/vitals', icon: Activity },
          { name: 'Medication (MAR)', path: '/nurse/mar', icon: Pill },
          { name: 'IV Fluids', path: '/nurse/iv-fluid', icon: Droplets },
          { name: 'Wound Dressing', path: '/nurse/dressing', icon: Bandage },
          { name: 'Shift Handover', path: '/nurse/shift-report', icon: FileText },
          { name: 'Ward & Beds', path: '/nurse/beds', icon: BedDouble },
        ];
      case 'LABORATORY':
        return [
          { name: 'Dashboard', path: '/lab/dashboard', icon: LayoutDashboard },
          { name: 'Pending Requests', path: '/lab/requests', icon: ClipboardList },
          { name: 'Result Entry', path: '/lab/result-entry', icon: Microscope },
          { name: 'Equipment Log', path: '/lab/equipment', icon: Package },
          { name: 'Lab Reports', path: '/lab/reports', icon: BarChart3 },
        ];
      case 'PHARMACIST':
        return [
          { name: 'Dashboard', path: '/pharmacy/dashboard', icon: LayoutDashboard },
          { name: 'Dispense Rx', path: '/pharmacy/dispense', icon: Pill },
          { name: 'Inventory', path: '/pharmacy/inventory', icon: Package },
          { name: 'Pharmacy Reports', path: '/pharmacy/reports', icon: BarChart3 },
        ];
      case 'CASHIER':
        return [
          { name: 'Cashier Dashboard', path: '/cashier/dashboard', icon: LayoutDashboard },
          { name: 'Invoices & Billing', path: '/cashier/invoices', icon: Receipt },
          { name: 'Transactions & Refunds', path: '/cashier/transactions', icon: CreditCard },
        ];
      case 'ADMIN':
        return [
          { name: 'Admin Overview', path: '/admin/dashboard', icon: LayoutDashboard },
          { name: 'Doctor Portal', path: '/doctor/dashboard', icon: Stethoscope },
          { name: 'Reception Portal', path: '/reception/dashboard', icon: Building2 },
          { name: 'Nurse Portal', path: '/nurse/dashboard', icon: HeartPulse },
          { name: 'Laboratory Portal', path: '/lab/dashboard', icon: FlaskConical },
          { name: 'Pharmacy Portal', path: '/pharmacy/dashboard', icon: Pill },
          { name: 'Cashier Portal', path: '/cashier/dashboard', icon: Receipt },
        ];
      case 'PATIENT':
        return [
          { name: 'Dashboard', path: '/patient/dashboard', icon: LayoutDashboard },
          { name: 'Book Appointment', path: '/patient/appointments', icon: Calendar },
          { name: 'My Appointments', path: '/patient/my-appointments', icon: Clock },
          { name: 'Doctor Directory', path: '/patient/doctors', icon: Stethoscope },
          { name: 'Medical Records', path: '/patient/records', icon: FileHeart },
          { name: 'Prescriptions', path: '/patient/prescriptions', icon: Pill },
          { name: 'Lab Reports', path: '/patient/lab-reports', icon: FlaskConical },
          { name: 'Bills & Payments', path: '/patient/bills', icon: CreditCard },
          { name: 'MediKiosk AI', path: '/patient/medikiosk', icon: Bot },
          { name: 'Health & BMI', path: '/patient/health', icon: Activity },
          { name: 'Medicine Reminders', path: '/patient/reminders', icon: Bell },
          { name: 'Family & Insurance', path: '/patient/family', icon: ShieldCheck },
          { name: 'Emergency', path: '/patient/emergency', icon: ShieldAlert },
          { name: 'Feedback', path: '/patient/feedback', icon: MessageSquareHeart },
          { name: 'My Profile', path: '/patient/profile', icon: UserSquare2 },
        ];
      default:
        return [{ name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard }];
    }
  };

  const menuItems = getLinksByRole(user.role);
  const currentNav = menuItems.find(m => location.pathname === m.path || location.pathname.startsWith(m.path + '/'));
  const pageTitle = currentNav?.name || 'SP Hospitals Portal';

  const isActive = (path: string) =>
    location.pathname === path || (path !== '/dashboard' && location.pathname.startsWith(path + '/'));

  const SidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200/90">
      {/* Brand */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-slate-100 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <img src="/logo.png" alt="SP Hospitals" className="w-8 h-8 object-contain rounded-lg shrink-0" />
          {isSidebarOpen && (
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#0B3B69] tracking-tight truncate">SP HOSPITALS</p>
              <p className="text-[10px] font-semibold text-teal-600 uppercase tracking-wider truncate">{user.role} PORTAL</p>
            </div>
          )}
        </div>
        <button
          onClick={() => setIsSidebarOpen(s => !s)}
          className="hidden md:flex p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          title="Toggle Sidebar"
        >
          {isSidebarOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-0.5">
        {menuItems.map(item => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <button
              key={item.path}
              onClick={() => {
                navigate(item.path);
                setMobileOpen(false);
              }}
              title={!isSidebarOpen ? item.name : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                active
                  ? 'bg-[#0B3B69] text-white shadow-2xs'
                  : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
              }`}
            >
              <Icon size={17} className="shrink-0" />
              {isSidebarOpen && <span className="truncate">{item.name}</span>}
            </button>
          );
        })}
      </nav>

      {/* Footer User & Logout */}
      <div className="p-3 border-t border-slate-100 shrink-0">
        {isSidebarOpen && (
          <div className="px-2 py-2 mb-2 rounded-lg bg-slate-50 border border-slate-100">
            <p className="text-xs font-semibold text-slate-800 truncate">{user.fullName}</p>
            <p className="text-[11px] font-mono text-slate-500">{user.hospitalId}</p>
          </div>
        )}
        <button
          onClick={() => { logout(); navigate('/login'); }}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
        >
          <LogOut size={16} className="shrink-0" />
          {isSidebarOpen && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-[#F4F7FA]">
      {/* Desktop Sidebar */}
      <aside className={`hidden md:block shrink-0 transition-all duration-200 ${isSidebarOpen ? 'w-60' : 'w-[68px]'}`}>
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="w-64 h-full">{SidebarContent}</div>
          <div className="flex-1 bg-slate-900/40" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Compact Topbar */}
        <header className="h-14 bg-white border-b border-slate-200/80 px-4 md:px-6 flex items-center justify-between shrink-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden p-1.5 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu size={20} />
            </button>
            <div className="min-w-0">
              <h1 className="text-sm md:text-base font-bold text-slate-900 truncate">{pageTitle}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen(o => !o)}
                className="relative p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
                aria-label="Notifications"
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-teal-600 text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl border border-slate-200 shadow-xl z-40 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">Notifications</span>
                    <div className="flex items-center gap-2">
                      <button onClick={fetchNotifications} className="text-slate-400 hover:text-slate-700" title="Refresh">
                        <RefreshCw size={13} />
                      </button>
                      {unreadCount > 0 && (
                        <button onClick={markAllRead} className="text-[11px] font-semibold text-teal-700 hover:underline">
                          Mark all read
                        </button>
                      )}
                      <button onClick={() => setNotifOpen(false)} className="text-slate-400 hover:text-slate-700">
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-400">No notifications yet.</div>
                    ) : (
                      notifications.slice(0, 8).map(n => (
                        <div
                          key={n.id}
                          onClick={() => {
                            if (n.actionUrl) navigate(n.actionUrl);
                            setNotifOpen(false);
                          }}
                          className={`p-3 cursor-pointer hover:bg-slate-50 ${!n.read ? 'bg-teal-50/40' : ''}`}
                        >
                          <p className="text-xs font-semibold text-slate-800">{n.title}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="h-5 w-px bg-slate-200 hidden sm:block" />

            <div className="hidden sm:flex items-center gap-2.5 pl-1">
              <div className="w-8 h-8 rounded-lg bg-[#0B3B69] text-white text-xs font-bold flex items-center justify-center">
                {user.fullName?.charAt(0) || 'U'}
              </div>
              <div className="leading-tight">
                <p className="text-xs font-semibold text-slate-800">{user.fullName}</p>
                <p className="text-[10px] font-medium text-slate-500">{user.role}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
};

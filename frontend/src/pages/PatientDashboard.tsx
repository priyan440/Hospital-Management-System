import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { 
  Calendar, Stethoscope, FileText, Heart, FlaskConical, Eye, Receipt,
  Bell, Activity, Clock, ShieldAlert, Users, Download, Star, Mail,
  MapPin, ShieldCheck, Settings, ClipboardList, QrCode, HeartPulse, Check
} from 'lucide-react';
import { UserProfileCard } from '../components/UserProfileCard';
import { API_BASE_URL } from '../config';

export const PatientDashboard: React.FC = () => {
  const { user } = useAuth();
  const { showNotification } = useNotification();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState<any[]>([]);
  const [labRequests, setLabRequests] = useState<any[]>([]);
  const [bills, setBills] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPatientData = async () => {
      try {
        const token = localStorage.getItem('hms_token');
        const headers = { Authorization: `Bearer ${token}` };

        const [appRes, labRes, billRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/patient/appointments`, { headers }),
          axios.get(`${API_BASE_URL}/patient/lab-requests`, { headers }),
          axios.get(`${API_BASE_URL}/patient/bills`, { headers })
        ]);

        setAppointments(appRes.data);
        setLabRequests(labRes.data);
        setBills(billRes.data);
      } catch (err) {
        showNotification('Failed to fetch patient dashboard stats.', 'error');
      } finally {
        setLoading(false);
      }
    };
    loadPatientData();
  }, []);

  const stats = [
    { label: "Active Appointments", val: appointments.filter(a => a.status === 'PENDING' || a.status === 'CONFIRMED').length, color: "text-[#0891B2]" },
    { label: "Pending Lab Reports", val: labRequests.filter(l => l.status !== 'COMPLETED').length, color: "text-[#0A4D8C]" },
    { label: "Unpaid Bills", val: bills.filter(b => b.status !== 'PAID').length, color: "text-rose-500" }
  ];

  const modules = [
    { name: 'Book Appointment', icon: <Calendar size={20} />, desc: 'Search clinical specialists, check real-time availability slots & request visits.', path: '/patient/appointments', color: 'bg-cyan-50 text-cyan-600 border-cyan-100' },
    { name: 'My Appointments', icon: <ClipboardList size={20} />, desc: 'View upcoming consultations, token numbers, reschedule, or cancel.', path: '/patient/my-appointments', color: 'bg-blue-50 text-blue-600 border-blue-100' },
    { name: 'My Doctors', icon: <Stethoscope size={20} />, desc: 'Consult with your assigned clinical doctors or request follow-ups.', path: '/patient/doctors', color: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
    { name: 'Medical Records', icon: <Heart size={20} />, desc: 'Access clinical diagnoses, active allergies, chronic diseases, and surgical logs.', path: '/patient/records', color: 'bg-rose-50 text-rose-600 border-rose-100' },
    { name: 'Prescriptions', icon: <FileText size={20} />, desc: 'Check current/past drug prescriptions, instructions, and pharmacy slips.', path: '/patient/prescriptions', color: 'bg-purple-50 text-purple-600 border-purple-100' },
    { name: 'Laboratory Reports', icon: <FlaskConical size={20} />, desc: 'Download compiled biochemistry, diagnostic blood counts & panel results.', path: '/patient/lab-reports', color: 'bg-indigo-50 text-indigo-600 border-indigo-100' },
    { name: 'Radiology Reports', icon: <Eye size={20} />, desc: 'View diagnostic chest X-rays, MRI scans, CT-scans and radiologist files.', path: '/patient/radiology', color: 'bg-amber-50 text-amber-600 border-amber-100' },
    { name: 'Bills & Payments', icon: <Receipt size={20} />, desc: 'Settle outstanding consultation fee invoices online with UPI Sandbox.', path: '/patient/bills', color: 'bg-teal-50 text-teal-600 border-teal-100' },
    { name: 'Medicine Reminder', icon: <Bell size={20} />, desc: 'Monitor daily dosage schedules checklist and setup medication low stock alerts.', path: '/patient/reminders', color: 'bg-orange-50 text-orange-600 border-orange-100' },
    { name: 'Health Dashboard', icon: <Activity size={20} />, desc: 'Log daily sugar/blood pressure metrics and track historical vital signs.', path: '/patient/health', color: 'bg-pink-50 text-pink-600 border-pink-100' },
    { name: 'Health Timeline', icon: <Clock size={20} />, desc: 'View chronological milestones of patient care, registrations, and visits.', path: '/patient/timeline', color: 'bg-slate-50 text-slate-600 border-slate-100' },
    { name: 'Emergency Information', icon: <ShieldAlert size={20} />, desc: 'High-visibility SOS dispatch hotlines, emergency contacts, and blood group.', path: '/patient/emergency', color: 'bg-red-50 text-red-600 border-red-100' },
    { name: 'Family Members', icon: <Users size={20} />, desc: 'Register family dependents and configure shared health records permissions.', path: '/patient/family', color: 'bg-violet-50 text-violet-600 border-violet-100' },
    { name: 'Notifications', icon: <Bell size={20} />, desc: 'Inbox for announcement boards, laboratory alerts, and refill schedules.', path: '/patient/notifications', color: 'bg-lime-50 text-lime-600 border-lime-100' },
    { name: 'Downloads', icon: <Download size={20} />, desc: 'Unified digital document library for prints, slips, bills, and certificates.', path: '/patient/downloads', color: 'bg-sky-50 text-sky-600 border-sky-100' },
    { name: 'Feedback & Reviews', icon: <Star size={20} />, desc: 'Rate clinical consultant doctors or share care feedback on facilities quality.', path: '/patient/feedback', color: 'bg-yellow-50 text-yellow-600 border-yellow-100' },
    { name: 'Messages & Support', icon: <Mail size={20} />, desc: 'Submit helpdesk support tickets and resolve queries with reception clerks.', path: '/patient/support', color: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
    { name: 'Hospital Navigation', icon: <MapPin size={20} />, desc: 'Indoor directory locations directory for ward chambers, OPD corridors & parking.', path: '/patient/navigation', color: 'bg-orange-50 text-orange-600 border-orange-100' },
    { name: 'Insurance Management', icon: <ShieldCheck size={20} />, desc: 'Verify corporate policy coverages, claim settlements status, or upload bills.', path: '/patient/insurance', color: 'bg-teal-50 text-teal-600 border-teal-100' },
    { name: 'Profile & Settings', icon: <Settings size={20} />, desc: 'Modify registered contact number, change account passwords & preferences.', path: '/patient/profile', color: 'bg-slate-50 text-slate-600 border-slate-100' }
  ];

  return (
    <div className="flex flex-col gap-6 h-full pb-16 px-6 bg-[#F8FAFC]">
      <UserProfileCard user={user} />

      {/* Brand Header Banner */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#0A4D8C] tracking-tight uppercase leading-none">SP HOSPITALS</h2>
          <p className="text-xs text-slate-400 mt-1.5 font-medium">Digital Patient Self-Service Portal</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-[#0A4D8C] text-[11px] font-bold flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            Self-Service Active
          </div>
        </div>
      </div>

      {/* Quick Summary Widgets Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {stats.map((s, idx) => (
          <div key={idx} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs flex justify-between items-center">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{s.label}</span>
            <span className={`text-2xl font-black ${s.color}`}>{loading ? '...' : s.val}</span>
          </div>
        ))}
      </div>

      {/* Health Card QR Identity and Live Vitals Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        <div className="bg-gradient-to-tr from-[#0A4D8C] to-[#00A6B4] text-white p-5 rounded-2xl shadow-md flex flex-col justify-between relative overflow-hidden select-none min-h-[180px]">
          <div className="absolute right-[-20px] bottom-[-20px] opacity-10">
            <HeartPulse size={120} />
          </div>
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[9px] font-black tracking-widest text-[#F7FBFF]/70 uppercase">Secure Patient Identity</span>
              <h3 className="text-xl font-bold mt-1 tracking-wide leading-tight">{user?.fullName}</h3>
              <span className="text-xs font-semibold opacity-90 mt-0.5 block">Hospital ID: {user?.hospitalId}</span>
            </div>
            <div className="w-14 h-14 bg-white p-1.5 rounded-xl flex items-center justify-center shadow-md">
              <QrCode className="text-slate-800" size={40} />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-1 text-xs font-medium border-t border-white/20 pt-3 mt-2">
            <div>Height: <span className="font-bold block">175 cm</span></div>
            <div>Weight: <span className="font-bold block">74.8 kg</span></div>
            <div>Blood: <span className="font-bold block">O+</span></div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between min-h-[180px] lg:col-span-2">
          <div className="flex justify-between items-center border-b border-slate-100 pb-2">
            <h4 className="text-sm font-bold text-[#0A4D8C] flex items-center gap-1.5">
              <HeartPulse size={16} /> Live Vitals Summary
            </h4>
            <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-600 text-[10px] font-black">Normal health indexes</span>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-slate-500 font-medium my-2">
            <div>BMI: <span className="text-slate-800 font-semibold block">24.4 (Normal)</span></div>
            <div>Allergies: <span className="text-rose-500 font-bold block truncate">Penicillin, Peanuts</span></div>
            <div>Emergency Contact: <span className="text-slate-700 font-semibold block">+1 (555) 911-0099</span></div>
            <div>Insurance Policy: <span className="text-slate-700 font-mono font-semibold block">POL-9923841</span></div>
          </div>
          <p className="text-[10px] text-slate-400 leading-none">Last Checked: 25 Jul 2026</p>
        </div>
      </div>

      {/* Grid of 20 Modules */}
      <div>
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Patient Self-Service Modules</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {modules.map((m, idx) => (
            <div key={idx} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs flex flex-col justify-between hover:shadow-sm hover:border-slate-200/80 transition-all select-none">
              <div>
                <div className={`w-9 h-9 rounded-xl border flex items-center justify-center ${m.color} mb-3.5`}>
                  {m.icon}
                </div>
                <h4 className="text-xs font-black text-slate-800 font-sans tracking-wide leading-none">{m.name}</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed font-sans mt-2">{m.desc}</p>
              </div>
              <button 
                onClick={() => navigate(m.path)}
                className="mt-4 w-full py-2 rounded-xl bg-slate-50 hover:bg-[#0A4D8C] text-slate-600 hover:text-white font-bold text-[10px] uppercase transition-colors tracking-wide"
              >
                Open Module &rarr;
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { API_BASE_URL } from '../config';
import {
  Calendar, Stethoscope, FileHeart, Pill, FlaskConical, Scan,
  ClipboardList, FileText, Mail, BarChart3, RefreshCw, Bell,
  TrendingUp, Users, CheckCircle, AlertTriangle, Clock
} from 'lucide-react';
import { motion } from 'framer-motion';

export const DoctorDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { showNotification } = useNotification();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [labRequests, setLabRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOverviewData = async () => {
      try {
        const token = localStorage.getItem('hms_token');
        const headers = { Authorization: `Bearer ${token}` };
        const [appRes, labRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/doctor/appointments`, { headers }),
          axios.get(`${API_BASE_URL}/labreports`, { headers })
        ]);
        setAppointments(appRes.data);
        setLabRequests(labRes.data);
      } catch { /* silent */ } finally { setLoading(false); }
    };
    fetchOverviewData();
  }, []);

  const waitingCount = appointments.filter(a => ['PENDING', 'SCHEDULED', 'CHECKED_IN'].includes(a.status)).length;
  const completedCount = appointments.filter(a => a.status === 'COMPLETED').length;
  const inConsultCount = appointments.filter(a => a.status === 'IN_CONSULTATION').length;
  const pendingLabsCount = labRequests.filter(r => r.status !== 'COMPLETED').length;
  const emergencyCount = appointments.filter(a => a.priority?.toUpperCase() === 'EMERGENCY' || a.appointmentType?.toUpperCase() === 'EMERGENCY').length;

  const kpis = [
    { label: "Today's Appointments", value: appointments.length, icon: Calendar, color: '#0A4D8C', bg: '#EFF6FF' },
    { label: 'Waiting Patients', value: waitingCount, icon: Clock, color: '#D97706', bg: '#FFFBEB' },
    { label: 'In Consultation', value: inConsultCount, icon: Stethoscope, color: '#7C3AED', bg: '#F5F3FF' },
    { label: 'Completed', value: completedCount, icon: CheckCircle, color: '#059669', bg: '#F0FDF4' },
    { label: 'Pending Lab Reports', value: pendingLabsCount, icon: FlaskConical, color: '#0891B2', bg: '#F0F9FF' },
    { label: 'Emergency Cases', value: emergencyCount, icon: AlertTriangle, color: '#DC2626', bg: '#FEF2F2' },
  ];

  const modules = [
    { title: "Today's Appointments", desc: 'View and manage today\'s patient queue with status tracking', path: '/doctor/appointments', icon: Calendar, color: '#0A4D8C', bg: '#EFF6FF', badge: waitingCount },
    { title: 'Consultation Workspace', desc: 'Full clinical workspace: diagnosis, vitals, prescription, lab requests', path: '/doctor/consultation', icon: Stethoscope, color: '#7C3AED', bg: '#F5F3FF' },
    { title: 'Patient Records', desc: 'Search patient demographics, medical history and clinical timeline', path: '/doctor/patient-records', icon: FileHeart, color: '#0891B2', bg: '#F0F9FF' },
    { title: 'Prescription Management', desc: 'Create, preview, sign and issue prescriptions with PDF generation', path: '/doctor/prescriptions', icon: Pill, color: '#059669', bg: '#F0FDF4' },
    { title: 'Laboratory Requests', desc: 'Raise and track pathology & diagnostic lab orders for patients', path: '/doctor/laboratory', icon: FlaskConical, color: '#D97706', bg: '#FFFBEB', badge: pendingLabsCount },
    { title: 'Radiology Reports', desc: 'View X-Ray, CT, MRI and ultrasound reports from radiology dept', path: '/doctor/radiology', icon: Scan, color: '#4F46E5', bg: '#EEF2FF' },
    { title: 'Follow-up Management', desc: 'Schedule and track follow-up consultations for discharged patients', path: '/doctor/follow-ups', icon: ClipboardList, color: '#DB2777', bg: '#FDF2F8' },
    { title: 'Medical Certificates', desc: 'Issue fitness, sick leave and fitness-to-travel certificates', path: '/doctor/certificates', icon: FileText, color: '#9D174D', bg: '#FFF1F2' },
    { title: 'Referral Letters', desc: 'Generate specialist referral letters with clinical summary', path: '/doctor/referrals', icon: Mail, color: '#1E40AF', bg: '#EFF6FF' },
    { title: 'Reports & Analytics', desc: 'Consultation volume, diagnosis trends and performance metrics', path: '/doctor/reports', icon: BarChart3, color: '#374151', bg: '#F9FAFB' },
  ];

  return (
    <div className="flex flex-col gap-6 pb-16">
      {/* Welcome Header */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#0A4D8C] to-[#00A6B4] text-white flex items-center justify-center font-black text-xl shadow-sm">
            {user?.fullName?.charAt(0) || 'D'}
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-800">Welcome back, {user?.fullName || 'Doctor'}</h1>
            <p className="text-xs text-slate-400 font-medium">{user?.hospitalId} · {user?.specialization || 'Consultant'} · SP Hospitals</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-600 text-xs font-bold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Online
          </span>
          <button
            onClick={() => { setLoading(true); window.location.reload(); }}
            className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-500 transition-colors"
          >
            <RefreshCw size={15} />
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {kpis.map((k, i) => {
          const Icon = k.icon;
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className="bg-white rounded-2xl border border-slate-100 p-4 flex flex-col gap-2 shadow-sm"
            >
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: k.bg }}>
                <Icon size={16} style={{ color: k.color }} />
              </div>
              <div>
                <p className="text-2xl font-black" style={{ color: k.color }}>
                  {loading ? <span className="inline-block w-6 h-5 bg-slate-100 rounded animate-pulse" /> : k.value}
                </p>
                <p className="text-[11px] text-slate-500 font-semibold leading-tight mt-0.5">{k.label}</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Module Grid */}
      <div>
        <h2 className="text-base font-bold text-slate-700 mb-3">Quick Access Modules</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {modules.map((mod, i) => {
            const Icon = mod.icon;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + i * 0.05 }}
                onClick={() => navigate(mod.path)}
                className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm hover:shadow-md hover:border-slate-200 transition-all duration-200 cursor-pointer group flex flex-col justify-between min-h-[160px]"
              >
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: mod.bg }}>
                    <Icon size={20} style={{ color: mod.color }} />
                  </div>
                  {mod.badge !== undefined && mod.badge > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black text-white" style={{ backgroundColor: mod.color }}>
                      {mod.badge}
                    </span>
                  )}
                </div>
                <div className="mt-3">
                  <h3 className="font-bold text-slate-800 text-sm leading-tight">{mod.title}</h3>
                  <p className="text-[11px] text-slate-400 font-medium mt-1 leading-relaxed">{mod.desc}</p>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); navigate(mod.path); }}
                  className="mt-3 w-full py-2 rounded-xl text-xs font-bold transition-all duration-200 border"
                  style={{
                    color: mod.color,
                    borderColor: mod.bg,
                    backgroundColor: mod.bg,
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.backgroundColor = mod.color;
                    (e.currentTarget as HTMLButtonElement).style.color = '#fff';
                    (e.currentTarget as HTMLButtonElement).style.borderColor = mod.color;
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.backgroundColor = mod.bg;
                    (e.currentTarget as HTMLButtonElement).style.color = mod.color;
                    (e.currentTarget as HTMLButtonElement).style.borderColor = mod.bg;
                  }}
                >
                  Open Module →
                </button>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Bottom Row: Today's Schedule + Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Today's Schedule */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <h3 className="font-bold text-slate-700 text-sm mb-3 flex items-center gap-2">
            <Calendar size={15} className="text-[#0A4D8C]" /> Today's Schedule
          </h3>
          {loading ? (
            <div className="flex flex-col gap-2">
              {[1,2,3].map(i => <div key={i} className="h-10 bg-slate-50 rounded-xl animate-pulse" />)}
            </div>
          ) : appointments.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-8">No appointments today</p>
          ) : (
            <div className="flex flex-col gap-2 max-h-52 overflow-y-auto">
              {appointments.slice(0, 8).map((app, i) => (
                <div key={i} onClick={() => navigate('/doctor/appointments')} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 hover:bg-blue-50 transition-colors cursor-pointer">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-[#0A4D8C] text-white flex items-center justify-center font-black text-xs">
                      {app.patient?.fullName?.charAt(0) || 'P'}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-700">{app.patient?.fullName}</p>
                      <p className="text-[10px] text-slate-400">{app.appointmentTime || '10:30 AM'}</p>
                    </div>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    app.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700' :
                    app.status === 'IN_CONSULTATION' ? 'bg-blue-50 text-blue-700' : 'bg-amber-50 text-amber-700'
                  }`}>{app.status?.replace(/_/g, ' ')}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <h3 className="font-bold text-slate-700 text-sm mb-3 flex items-center gap-2">
            <Bell size={15} className="text-[#0A4D8C]" /> Recent Notifications
            <span className="bg-red-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full">4</span>
          </h3>
          <div className="flex flex-col gap-2.5">
            {[
              { color: '#0A4D8C', text: 'Lab CBC report ready for Arthur Pendragon', time: '10 min ago' },
              { color: '#059669', text: 'Prescription dispensed by pharmacy for P102', time: '1 hr ago' },
              { color: '#D97706', text: 'Follow-up due: Kavitha Rajan (Cardiac Checkup)', time: '2 hrs ago' },
              { color: '#DC2626', text: 'Emergency referral: ICU Bed 4 – Hypertensive Crisis', time: '3 hrs ago' },
            ].map((n, i) => (
              <div key={i} className="flex items-start gap-2.5 p-2 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer">
                <div className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: n.color }} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-700 font-medium leading-snug">{n.text}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">{n.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

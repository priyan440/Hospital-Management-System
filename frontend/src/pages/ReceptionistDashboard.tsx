import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { API_BASE_URL } from '../config';
import { Calendar, FilePlus, ClipboardList, Receipt, BedDouble, BarChart3, Bell, Users, RefreshCw, CheckCircle, AlertTriangle, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';

export const ReceptionistDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { showNotification } = useNotification();
  const [stats, setStats] = useState({ appointments: 0, patients: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('hms_token');
        const [appRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/appointments`, { headers: { Authorization: `Bearer ${token}` } })
        ]);
        setStats({ appointments: appRes.data?.length || 0, patients: 0 });
      } catch { } finally { setLoading(false); }
    };
    fetchData();
  }, []);

  const kpis = [
    { label: "Today's Appointments", value: stats.appointments, icon: Calendar, color: '#7C3AED', bg: '#F5F3FF' },
    { label: 'Walk-in Registrations', value: 8, icon: FilePlus, color: '#059669', bg: '#F0FDF4' },
    { label: 'Billing Collected', value: '₹ 42,000', icon: Receipt, color: '#D97706', bg: '#FFFBEB' },
    { label: 'Beds Occupied', value: '18 / 25', icon: BedDouble, color: '#0891B2', bg: '#F0F9FF' },
  ];

  const modules = [
    { title: 'Book Appointment', desc: 'Schedule OPD appointments with doctor selection and time slot', path: '/reception/appointments', icon: Calendar, color: '#7C3AED', bg: '#F5F3FF' },
    { title: 'Register New Patient', desc: 'Onboard new patients with demographics and Hospital ID generation', path: '/reception/register-patient', icon: FilePlus, color: '#059669', bg: '#F0FDF4' },
    { title: 'Appointment Queue', desc: 'View and manage today\'s appointment queue with real-time status', path: '/reception/queue', icon: ClipboardList, color: '#0A4D8C', bg: '#EFF6FF', badge: stats.appointments },
    { title: 'Billing Desk', desc: 'Generate invoices, collect payments and manage billing records', path: '/reception/billing', icon: Receipt, color: '#D97706', bg: '#FFFBEB' },
    { title: 'Bed Allocation', desc: 'View ward occupancy and assign inpatient beds for admissions', path: '/reception/beds', icon: BedDouble, color: '#0891B2', bg: '#F0F9FF' },
    { title: 'Daily Reports', desc: 'Daily registration, revenue and appointment statistics', path: '/reception/reports', icon: BarChart3, color: '#374151', bg: '#F9FAFB' },
  ];

  return (
    <div className="flex flex-col gap-6 pb-16">
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#5B21B6] text-white flex items-center justify-center font-black text-xl shadow-sm">
            {user?.fullName?.charAt(0) || 'R'}
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-800">Welcome, {user?.fullName || 'Receptionist'}</h1>
            <p className="text-xs text-slate-400 font-medium">{user?.hospitalId} · Reception Desk · SP Hospitals</p>
          </div>
        </div>
        <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-600 text-xs font-bold flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Online
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {kpis.map((k, i) => { const Icon = k.icon; return (
          <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
            className="bg-white rounded-2xl border border-slate-100 p-4 flex flex-col gap-2 shadow-sm">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: k.bg }}>
              <Icon size={16} style={{ color: k.color }} />
            </div>
            <p className="text-2xl font-black" style={{ color: k.color }}>{loading ? <span className="inline-block w-6 h-5 bg-slate-100 rounded animate-pulse" /> : k.value}</p>
            <p className="text-[11px] text-slate-500 font-semibold leading-tight">{k.label}</p>
          </motion.div>
        ); })}
      </div>

      <div>
        <h2 className="text-base font-bold text-slate-700 mb-3">Reception Portal Modules</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {modules.map((mod, i) => { const Icon = mod.icon; return (
            <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.05 }}
              onClick={() => navigate(mod.path)}
              className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm hover:shadow-md hover:border-slate-200 transition-all duration-200 cursor-pointer flex flex-col justify-between min-h-[160px]">
              <div className="flex items-start justify-between">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: mod.bg }}>
                  <Icon size={20} style={{ color: mod.color }} />
                </div>
                {mod.badge !== undefined && mod.badge > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black text-white" style={{ backgroundColor: mod.color }}>{mod.badge}</span>
                )}
              </div>
              <div className="mt-3">
                <h3 className="font-bold text-slate-800 text-sm leading-tight">{mod.title}</h3>
                <p className="text-[11px] text-slate-400 font-medium mt-1 leading-relaxed">{mod.desc}</p>
              </div>
              <button onClick={e => { e.stopPropagation(); navigate(mod.path); }}
                className="mt-3 w-full py-2 rounded-xl text-xs font-bold transition-all border"
                style={{ color: mod.color, borderColor: mod.bg, backgroundColor: mod.bg }}
                onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = mod.color; (e.currentTarget as HTMLButtonElement).style.color = '#fff'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = mod.bg; (e.currentTarget as HTMLButtonElement).style.color = mod.color; }}>
                Open Module →
              </button>
            </motion.div>
          ); })}
        </div>
      </div>
    </div>
  );
};

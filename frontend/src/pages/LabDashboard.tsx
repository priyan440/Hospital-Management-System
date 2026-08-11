import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config';
import { ClipboardList, Microscope, Package, BarChart3 } from 'lucide-react';
import { motion } from 'framer-motion';

export const LabDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const token = localStorage.getItem('hms_token');
        const res = await axios.get(`${API_BASE_URL}/lab/requests`, { headers: { Authorization: `Bearer ${token}` } });
        setRequests(res.data);
      } catch { } finally { setLoading(false); }
    };
    fetch();
  }, []);

  const pending = requests.filter(r => r.status === 'PENDING').length;
  const scheduled = requests.filter(r => r.status === 'SCHEDULED').length;
  const completed = requests.filter(r => r.status === 'COMPLETED').length;

  const kpis = [
    { label: 'Pending Requests', value: pending, icon: ClipboardList, color: '#D97706', bg: '#FFFBEB' },
    { label: 'Scheduled Tests', value: scheduled, icon: Microscope, color: '#0A4D8C', bg: '#EFF6FF' },
    { label: 'Completed Reports', value: completed, icon: BarChart3, color: '#059669', bg: '#F0FDF4' },
    { label: 'Active Equipment', value: 4, icon: Package, color: '#7C3AED', bg: '#F5F3FF' },
  ];

  const modules = [
    { title: 'Pending Diagnostic Requests', desc: 'View incoming pathology & radiology orders from OPD doctors', path: '/lab/requests', icon: ClipboardList, color: '#D97706', bg: '#FFFBEB', badge: pending },
    { title: 'Test Result Entry', desc: 'Enter diagnostic values, upload files and verify lab reports', path: '/lab/result-entry', icon: Microscope, color: '#0A4D8C', bg: '#EFF6FF' },
    { title: 'Equipment & Calibration', desc: 'Centrifuge, haematology analyzer and ECG machine maintenance', path: '/lab/equipment', icon: Package, color: '#7C3AED', bg: '#F5F3FF' },
    { title: 'Laboratory Analytics', desc: 'Diagnostic volume statistics, turnaround time and reports', path: '/lab/reports', icon: BarChart3, color: '#059669', bg: '#F0FDF4' },
  ];

  return (
    <div className="flex flex-col gap-6 pb-16">
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#D97706] to-[#B45309] text-white flex items-center justify-center font-black text-xl shadow-sm">
            {user?.fullName?.charAt(0) || 'L'}
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-800">Welcome, {user?.fullName || 'Lab Technician'}</h1>
            <p className="text-xs text-slate-400 font-medium">{user?.hospitalId} · Laboratory · SP Hospitals</p>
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
        <h2 className="text-base font-bold text-slate-700 mb-3">Laboratory Portal Modules</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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

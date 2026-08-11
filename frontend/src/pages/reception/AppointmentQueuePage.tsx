import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../../config';
import { ModulePageLayout, PageCard, StatusBadge, SkeletonRow, EmptyState } from '../../components/ModulePageLayout';
import { ClipboardList, RefreshCw } from 'lucide-react';

export const AppointmentQueuePage: React.FC = () => {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('hms_token');
      const res = await axios.get(`${API_BASE_URL}/appointments`, { headers: { Authorization: `Bearer ${token}` } });
      setAppointments(res.data);
    } catch { } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const statusGroups = ['ALL', 'PENDING', 'SCHEDULED', 'IN_CONSULTATION', 'COMPLETED'];
  const filtered = filter === 'ALL' ? appointments : appointments.filter(a => a.status === filter);

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Reception Portal', path: '/reception/dashboard' }, { label: 'Appointment Queue' }]}
      title="Appointment Queue"
      subtitle="Live today's appointment queue with real-time patient status"
      actions={[{ label: 'Refresh', icon: <RefreshCw size={14} />, onClick: fetchData, variant: 'secondary' }]}
    >
      <PageCard>
        <div className="flex gap-2 mb-4 flex-wrap">
          {statusGroups.map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${filter === s ? 'bg-[#7C3AED] text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}>
              {s} ({s === 'ALL' ? appointments.length : appointments.filter(a => a.status === s).length})
            </button>
          ))}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                {['Token', 'Patient', 'Hospital ID', 'Doctor', 'Appointment Time', 'Status'].map(h => (
                  <th key={h} className="text-left text-[10px] font-bold text-slate-400 uppercase px-3 pb-2">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? Array.from({length:6}).map((_,i) => <SkeletonRow key={i} cols={6} />) :
              filtered.length === 0 ? (
                <tr><td colSpan={6}><EmptyState message="No appointments in this queue" icon={<ClipboardList size={36} className="text-slate-200"/>}/></td></tr>
              ) : filtered.map((app, i) => (
                <tr key={app.id} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="px-3 py-2.5 text-xs font-bold text-[#7C3AED] font-mono">{app.tokenNumber || `T-0${i+1}`}</td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-[#7C3AED] text-white flex items-center justify-center font-black text-[10px]">{app.patient?.fullName?.charAt(0)}</div>
                      <span className="font-semibold text-slate-800 text-xs">{app.patient?.fullName}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-xs font-mono text-slate-500">{app.patient?.hospitalId}</td>
                  <td className="px-3 py-2.5 text-xs text-slate-500">{app.doctor?.fullName}</td>
                  <td className="px-3 py-2.5 text-xs text-slate-400">{app.appointmentTime || '--'}</td>
                  <td className="px-3 py-2.5"><StatusBadge status={app.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </PageCard>
    </ModulePageLayout>
  );
};

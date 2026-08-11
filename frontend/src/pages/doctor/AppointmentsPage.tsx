import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { API_BASE_URL } from '../../config';
import { ModulePageLayout, PageCard, StatusBadge, SkeletonRow, EmptyState } from '../../components/ModulePageLayout';
import { Calendar, Search, RefreshCw, Eye, CheckCircle, Filter } from 'lucide-react';

export const AppointmentsPage: React.FC = () => {
  const { user } = useAuth();
  const { showNotification } = useNotification();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('hms_token');
      const res = await axios.get(`${API_BASE_URL}/doctor/appointments`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAppointments(res.data);
    } catch {
      showNotification('Failed to load appointments', 'error');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const filtered = appointments.filter(a => {
    const matchSearch = !search ||
      a.patient?.fullName?.toLowerCase().includes(search.toLowerCase()) ||
      a.patient?.hospitalId?.toLowerCase().includes(search.toLowerCase()) ||
      (a.tokenNumber || '').toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'ALL' || a.status === statusFilter ||
      (statusFilter === 'WAITING' && ['PENDING', 'SCHEDULED', 'CHECKED_IN'].includes(a.status));
    return matchSearch && matchStatus;
  });

  const statuses = [
    { key: 'ALL', label: 'All', count: appointments.length },
    { key: 'WAITING', label: 'Waiting', count: appointments.filter(a => ['PENDING','SCHEDULED','CHECKED_IN'].includes(a.status)).length },
    { key: 'IN_CONSULTATION', label: 'In Consult', count: appointments.filter(a => a.status === 'IN_CONSULTATION').length },
    { key: 'COMPLETED', label: 'Completed', count: appointments.filter(a => a.status === 'COMPLETED').length },
  ];

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Doctor Portal', path: '/doctor/dashboard' }, { label: "Today's Appointments" }]}
      title="Today's Appointments"
      subtitle="Manage your patient queue for today"
      actions={[
        { label: 'Refresh', icon: <RefreshCw size={14} />, onClick: fetchData, variant: 'secondary' },
        { label: 'Open Consultation', icon: <CheckCircle size={14} />, onClick: () => navigate('/doctor/consultation'), variant: 'primary' },
      ]}
    >
      <PageCard>
        {/* Status Filter Tabs */}
        <div className="flex gap-2 mb-4 flex-wrap">
          {statuses.map(s => (
            <button
              key={s.key}
              onClick={() => setStatusFilter(s.key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                statusFilter === s.key ? 'bg-[#0A4D8C] text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {s.label} ({s.count})
            </button>
          ))}
          <div className="ml-auto relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={13} />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search patient, ID, token..."
              className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10 w-56"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                {['Token', 'Patient', 'Hospital ID', 'Age/Gender', 'Time', 'Status', 'Action'].map(h => (
                  <th key={h} className="text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider px-3 pb-2">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({length: 5}).map((_, i) => <SkeletonRow key={i} cols={7} />)
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7}><EmptyState message="No appointments found" icon={<Calendar size={36} className="text-slate-200" />} /></td></tr>
              ) : filtered.map((app, i) => (
                <tr key={app.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                  <td className="px-3 py-3 font-bold text-[#0A4D8C] text-xs">{app.tokenNumber || `T-0${i+1}`}</td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-[#0A4D8C] text-white flex items-center justify-center font-black text-[10px]">
                        {app.patient?.fullName?.charAt(0)}
                      </div>
                      <span className="font-semibold text-slate-800 text-xs">{app.patient?.fullName}</span>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-xs text-slate-500 font-mono">{app.patient?.hospitalId}</td>
                  <td className="px-3 py-3 text-xs text-slate-500">{app.patient?.age || '--'} / {app.patient?.gender || '--'}</td>
                  <td className="px-3 py-3 text-xs text-slate-500">{app.appointmentTime || '--'}</td>
                  <td className="px-3 py-3"><StatusBadge status={app.status} /></td>
                  <td className="px-3 py-3">
                    <button
                      onClick={() => navigate('/doctor/consultation')}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0A4D8C] text-white text-[10px] font-bold hover:bg-[#083d70] transition-colors"
                    >
                      <Eye size={11} /> Consult
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filtered.length > 0 && (
          <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
            <span>Showing {filtered.length} of {appointments.length} appointments</span>
            <div className="flex gap-1">
              <button className="px-3 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 font-medium">Prev</button>
              <button className="px-3 py-1 rounded-lg border border-slate-200 bg-[#0A4D8C] text-white font-bold">1</button>
              <button className="px-3 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 font-medium">Next</button>
            </div>
          </div>
        )}
      </PageCard>
    </ModulePageLayout>
  );
};

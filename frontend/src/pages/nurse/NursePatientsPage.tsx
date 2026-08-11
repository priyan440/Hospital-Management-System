import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../../config';
import { ModulePageLayout, PageCard, SkeletonRow, EmptyState } from '../../components/ModulePageLayout';
import { Users, Search, RefreshCw } from 'lucide-react';

export const NursePatientsPage: React.FC = () => {
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('hms_token');
      const res = await axios.get(`${API_BASE_URL}/nurse/patients`, { headers: { Authorization: `Bearer ${token}` } });
      setPatients(res.data);
    } catch { } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const filtered = patients.filter(p =>
    !search || p.fullName?.toLowerCase().includes(search.toLowerCase()) || p.hospitalId?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Nurse Portal', path: '/nurse/dashboard' }, { label: 'Assigned Patients' }]}
      title="Assigned Inpatients"
      subtitle="View your ward inpatient list with bed assignments and medical status"
      actions={[{ label: 'Refresh', icon: <RefreshCw size={14} />, onClick: fetchData, variant: 'secondary' }]}
    >
      <PageCard>
        <div className="flex items-center gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={13} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search patient name or ID..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#059669]/10" />
          </div>
          <span className="text-xs text-slate-400 font-medium">{filtered.length} patients</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                {['Patient', 'Hospital ID', 'Age/Gender', 'Bed', 'Ward', 'Diagnosis', 'Status'].map(h => (
                  <th key={h} className="text-left text-[10px] font-bold text-slate-400 uppercase px-3 pb-2">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? Array.from({length:5}).map((_,i) => <SkeletonRow key={i} cols={7} />) :
              filtered.length === 0 ? (
                <tr><td colSpan={7}><EmptyState message="No assigned inpatients" icon={<Users size={36} className="text-slate-200"/>}/></td></tr>
              ) : filtered.map(p => (
                <tr key={p.id || p.hospitalId} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-[#059669] text-white flex items-center justify-center font-black text-[10px]">{p.fullName?.charAt(0)}</div>
                      <span className="font-semibold text-slate-800 text-xs">{p.fullName}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-xs font-mono text-slate-500">{p.hospitalId}</td>
                  <td className="px-3 py-2.5 text-xs text-slate-500">{p.age || '--'} / {p.gender || '--'}</td>
                  <td className="px-3 py-2.5 text-xs font-bold text-[#059669]">{p.bedNumber || 'GEN-' + (Math.floor(Math.random()*20)+1)}</td>
                  <td className="px-3 py-2.5 text-xs text-slate-500">{p.wardType || 'GENERAL'}</td>
                  <td className="px-3 py-2.5 text-xs text-slate-500">{p.diagnosis || 'Under evaluation'}</td>
                  <td className="px-3 py-2.5"><span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700">INPATIENT</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </PageCard>
    </ModulePageLayout>
  );
};

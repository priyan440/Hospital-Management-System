import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { API_BASE_URL } from '../../config';
import { ModulePageLayout, PageCard, SkeletonRow, EmptyState } from '../../components/ModulePageLayout';
import { FileHeart, Search, Eye, ChevronDown } from 'lucide-react';

export const PatientRecordsPage: React.FC = () => {
  const { showNotification } = useNotification();
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<number | null>(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        const token = localStorage.getItem('hms_token');
        const res = await axios.get(`${API_BASE_URL}/doctor/patients`, { headers: { Authorization: `Bearer ${token}` } });
        setPatients(res.data);
      } catch { showNotification('Failed to load patient records', 'error'); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  const filtered = patients.filter(p =>
    !search ||
    p.fullName?.toLowerCase().includes(search.toLowerCase()) ||
    p.hospitalId?.toLowerCase().includes(search.toLowerCase()) ||
    p.phone?.includes(search)
  );

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Doctor Portal', path: '/doctor/dashboard' }, { label: 'Patient Records' }]}
      title="Patient Records"
      subtitle="Search patient demographics, medical history and clinical timeline"
    >
      <PageCard>
        <div className="flex items-center gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search by name, hospital ID or phone..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10"
            />
          </div>
          <span className="text-xs text-slate-400 font-medium">{filtered.length} patients</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                {['#', 'Patient', 'Hospital ID', 'Age', 'Gender', 'Phone', 'Blood Group', ''].map(h => (
                  <th key={h} className="text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider px-3 pb-2">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? Array.from({length:6}).map((_,i) => <SkeletonRow key={i} cols={8} />) :
              filtered.length === 0 ? (
                <tr><td colSpan={8}><EmptyState message="No patients found" icon={<FileHeart size={36} className="text-slate-200"/>} /></td></tr>
              ) : filtered.map((p, i) => (
                <React.Fragment key={p.id || i}>
                  <tr className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                    <td className="px-3 py-3 text-xs text-slate-400">{i+1}</td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-[#0A4D8C] text-white flex items-center justify-center font-black text-[10px]">
                          {p.fullName?.charAt(0)}
                        </div>
                        <span className="font-semibold text-slate-800 text-xs">{p.fullName}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-xs font-mono text-slate-500">{p.hospitalId}</td>
                    <td className="px-3 py-3 text-xs text-slate-500">{p.age || '--'}</td>
                    <td className="px-3 py-3 text-xs text-slate-500">{p.gender || '--'}</td>
                    <td className="px-3 py-3 text-xs text-slate-500">{p.phone || '--'}</td>
                    <td className="px-3 py-3 text-xs text-slate-500">{p.bloodGroup || '--'}</td>
                    <td className="px-3 py-3">
                      <button
                        onClick={() => setExpanded(expanded === i ? null : i)}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-50 text-slate-600 text-[10px] font-bold hover:bg-[#0A4D8C] hover:text-white transition-colors"
                      >
                        <Eye size={11} /> {expanded === i ? 'Close' : 'View'} <ChevronDown size={10} className={expanded === i ? 'rotate-180' : ''} />
                      </button>
                    </td>
                  </tr>
                  {expanded === i && (
                    <tr>
                      <td colSpan={8} className="px-3 pb-3">
                        <div className="bg-slate-50 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Personal Info</p>
                            <p className="text-xs text-slate-700"><span className="text-slate-400">Email:</span> {p.email || '--'}</p>
                            <p className="text-xs text-slate-700"><span className="text-slate-400">Address:</span> {p.address || '--'}</p>
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Medical History</p>
                            <p className="text-xs text-slate-700">{p.medicalHistory || 'No prior history recorded'}</p>
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Allergies</p>
                            <p className="text-xs text-slate-700">{p.allergies || 'None known'}</p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </PageCard>
    </ModulePageLayout>
  );
};

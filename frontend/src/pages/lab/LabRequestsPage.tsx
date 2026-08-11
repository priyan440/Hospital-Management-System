import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../../config';
import { ModulePageLayout, PageCard, StatusBadge, SkeletonRow, EmptyState } from '../../components/ModulePageLayout';
import { ClipboardList, RefreshCw, ArrowRight } from 'lucide-react';
import { useNotification } from '../../context/NotificationContext';

export const LabRequestsPage: React.FC = () => {
  const { showNotification } = useNotification();
  const navigate = useNavigate();
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('hms_token');
      const res = await axios.get(`${API_BASE_URL}/lab/requests`, { headers: { Authorization: `Bearer ${token}` } });
      setRequests(res.data);
    } catch { } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const filtered = filter === 'ALL' ? requests : requests.filter(r => r.status === filter);

  const markInProgress = async (id: number) => {
    try {
      const token = localStorage.getItem('hms_token');
      await axios.put(`${API_BASE_URL}/lab/request/${id}/status`, { status: 'SCHEDULED' }, { headers: { Authorization: `Bearer ${token}` } });
      showNotification('Request marked as in progress', 'success');
      fetchData();
    } catch { showNotification('Failed to update status', 'error'); }
  };

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Laboratory Portal', path: '/lab/dashboard' }, { label: 'Pending Requests' }]}
      title="Lab Diagnostic Requests"
      subtitle="Incoming pathology & radiology orders from OPD doctors"
      actions={[
        { label: 'Refresh', icon: <RefreshCw size={14} />, onClick: fetchData, variant: 'secondary' },
        { label: 'Enter Results', icon: <ArrowRight size={14} />, onClick: () => navigate('/lab/result-entry'), variant: 'primary' },
      ]}
    >
      <PageCard>
        <div className="flex gap-2 mb-4 flex-wrap">
          {['ALL', 'PENDING', 'SCHEDULED', 'COMPLETED'].map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${filter === s ? 'bg-[#D97706] text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}>
              {s} ({s === 'ALL' ? requests.length : requests.filter(r => r.status === s).length})
            </button>
          ))}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                {['Request ID', 'Test Name', 'Patient', 'Doctor', 'Urgency', 'Status', 'Action'].map(h => (
                  <th key={h} className="text-left text-[10px] font-bold text-slate-400 uppercase px-3 pb-2">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? Array.from({length:5}).map((_,i) => <SkeletonRow key={i} cols={7} />) :
              filtered.length === 0 ? (
                <tr><td colSpan={7}><EmptyState message="No lab requests found" icon={<ClipboardList size={36} className="text-slate-200"/>}/></td></tr>
              ) : filtered.map(r => (
                <tr key={r.id} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="px-3 py-2.5 text-xs font-bold text-[#D97706] font-mono">LAB-{r.id}</td>
                  <td className="px-3 py-2.5 text-xs font-semibold text-slate-800">{r.testName}</td>
                  <td className="px-3 py-2.5 text-xs text-slate-500">{r.patient?.fullName || r.patientName}</td>
                  <td className="px-3 py-2.5 text-xs text-slate-500">{r.doctor?.fullName || r.doctorName || '--'}</td>
                  <td className="px-3 py-2.5"><span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${r.urgency === 'STAT' ? 'bg-red-50 text-red-700' : r.urgency === 'URGENT' ? 'bg-amber-50 text-amber-700' : 'bg-slate-50 text-slate-500'}`}>{r.urgency || 'ROUTINE'}</span></td>
                  <td className="px-3 py-2.5"><StatusBadge status={r.status || 'PENDING'} /></td>
                  <td className="px-3 py-2.5">
                    {r.status === 'PENDING' && (
                      <button onClick={() => markInProgress(r.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#D97706] text-white text-[10px] font-bold hover:bg-[#B45309] transition-colors">
                        Start Test
                      </button>
                    )}
                    {r.status === 'SCHEDULED' && (
                      <button onClick={() => navigate('/lab/result-entry')}
                        className="px-2.5 py-1.5 rounded-lg bg-[#0A4D8C] text-white text-[10px] font-bold hover:bg-[#083d70] transition-colors">
                        Enter Result
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </PageCard>
    </ModulePageLayout>
  );
};

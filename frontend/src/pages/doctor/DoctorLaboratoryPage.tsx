import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNotification } from '../../context/NotificationContext';
import { API_BASE_URL } from '../../config';
import { ModulePageLayout, PageCard, StatusBadge, SkeletonRow, EmptyState } from '../../components/ModulePageLayout';
import { FlaskConical, Plus, RefreshCw } from 'lucide-react';

const LAB_TESTS = ['Complete Blood Count (CBC)', 'Fasting Blood Sugar (FBS)', 'HbA1c', 'Lipid Profile', 'Liver Function Test (LFT)', 'Kidney Function Test (KFT)', 'Urine Routine', 'Chest X-Ray (PA)', 'ECG', 'Ultrasound Abdomen'];

export const DoctorLaboratoryPage: React.FC = () => {
  const { showNotification } = useNotification();
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [patientId, setPatientId] = useState('');
  const [selectedTest, setSelectedTest] = useState(LAB_TESTS[0]);
  const [urgency, setUrgency] = useState('ROUTINE');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('hms_token');
      const res = await axios.get(`${API_BASE_URL}/labreports`, { headers: { Authorization: `Bearer ${token}` } });
      setRequests(res.data);
    } catch { } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId.trim()) { showNotification('Enter patient Hospital ID', 'warning'); return; }
    setSubmitting(true);
    try {
      const token = localStorage.getItem('hms_token');
      await axios.post(`${API_BASE_URL}/doctor/lab-request`, { patientHospitalId: patientId, testName: selectedTest, urgency, notes: note }, { headers: { Authorization: `Bearer ${token}` } });
      showNotification(`Lab request for ${selectedTest} submitted`, 'success');
      setPatientId(''); setNote('');
      fetchData();
    } catch { showNotification('Failed to submit lab request', 'error'); }
    finally { setSubmitting(false); }
  };

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Doctor Portal', path: '/doctor/dashboard' }, { label: 'Laboratory Requests' }]}
      title="Laboratory Requests"
      subtitle="Raise and track pathology & diagnostic lab orders"
      actions={[{ label: 'Refresh', icon: <RefreshCw size={14} />, onClick: fetchData, variant: 'secondary' }]}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <PageCard>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">New Lab Request</h3>
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div>
              <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Patient Hospital ID</label>
              <input value={patientId} onChange={e => setPatientId(e.target.value)} placeholder="e.g. P101"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10" />
            </div>
            <div>
              <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Select Test</label>
              <select value={selectedTest} onChange={e => setSelectedTest(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10">
                {LAB_TESTS.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Urgency</label>
              <select value={urgency} onChange={e => setUrgency(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10">
                {['ROUTINE', 'URGENT', 'STAT'].map(u => <option key={u}>{u}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Clinical Notes</label>
              <textarea value={note} onChange={e => setNote(e.target.value)} rows={3} placeholder="Reason for investigation..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10" />
            </div>
            <button type="submit" disabled={submitting}
              className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#0A4D8C] text-white text-sm font-bold hover:bg-[#083d70] transition-colors disabled:opacity-60">
              {submitting ? <><RefreshCw size={14} className="animate-spin"/> Submitting...</> : <><Plus size={14}/> Submit Request</>}
            </button>
          </form>
        </PageCard>

        <div className="lg:col-span-2">
          <PageCard>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Recent Lab Requests</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100">
                    {['Req ID', 'Test Name', 'Patient', 'Urgency', 'Status', 'Date'].map(h => (
                      <th key={h} className="text-left text-[10px] font-bold text-slate-400 uppercase px-3 pb-2">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {loading ? Array.from({length:4}).map((_,i) => <SkeletonRow key={i} cols={6} />) :
                  requests.length === 0 ? (
                    <tr><td colSpan={6}><EmptyState message="No lab requests yet" icon={<FlaskConical size={36} className="text-slate-200"/>}/></td></tr>
                  ) : requests.map(r => (
                    <tr key={r.id} className="border-b border-slate-50 hover:bg-slate-50">
                      <td className="px-3 py-3 text-xs font-bold text-[#0A4D8C]">LAB-{r.id}</td>
                      <td className="px-3 py-3 text-xs font-semibold text-slate-700">{r.testName}</td>
                      <td className="px-3 py-3 text-xs text-slate-500">{r.patient?.fullName || r.patientName}</td>
                      <td className="px-3 py-3 text-xs"><span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${r.urgency === 'STAT' ? 'bg-red-50 text-red-700' : r.urgency === 'URGENT' ? 'bg-amber-50 text-amber-700' : 'bg-slate-50 text-slate-500'}`}>{r.urgency || 'ROUTINE'}</span></td>
                      <td className="px-3 py-3"><StatusBadge status={r.status || 'PENDING'} /></td>
                      <td className="px-3 py-3 text-xs text-slate-400">{r.requestedDate?.split('T')[0] || '--'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </PageCard>
        </div>
      </div>
    </ModulePageLayout>
  );
};

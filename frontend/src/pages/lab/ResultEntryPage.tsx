import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../../config';
import { ModulePageLayout, PageCard } from '../../components/ModulePageLayout';
import { Microscope, CheckCircle, RefreshCw } from 'lucide-react';
import { useNotification } from '../../context/NotificationContext';

export const ResultEntryPage: React.FC = () => {
  const { showNotification } = useNotification();
  const [requests, setRequests] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [results, setResults] = useState('');
  const [interpretation, setInterpretation] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('hms_token');
      const res = await axios.get(`${API_BASE_URL}/lab/requests`, { headers: { Authorization: `Bearer ${token}` } });
      const pending = res.data.filter((r: any) => r.status === 'PENDING' || r.status === 'SCHEDULED');
      setRequests(pending);
      if (pending.length > 0) setSelected(pending[0]);
    } catch { } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !results.trim()) { showNotification('Select a request and enter result', 'warning'); return; }
    setSubmitting(true);
    try {
      const token = localStorage.getItem('hms_token');
      await axios.put(`${API_BASE_URL}/lab/request/${selected.id}/result`, { resultValue: results, interpretation, status: 'COMPLETED' }, { headers: { Authorization: `Bearer ${token}` } });
      showNotification('Lab result submitted & report generated!', 'success');
      setResults(''); setInterpretation('');
      fetchData();
    } catch { showNotification('Failed to submit result', 'error'); }
    finally { setSubmitting(false); }
  };

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Laboratory Portal', path: '/lab/dashboard' }, { label: 'Result Entry' }]}
      title="Test Result Entry"
      subtitle="Enter diagnostic values, upload files and verify lab reports"
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <PageCard>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Pending Tests ({requests.length})</h3>
          <div className="flex flex-col gap-2 max-h-80 overflow-y-auto">
            {loading ? Array.from({length:4}).map((_,i) => <div key={i} className="h-14 bg-slate-50 rounded-xl animate-pulse"/>) :
            requests.map(r => (
              <div key={r.id} onClick={() => setSelected(r)}
                className={`p-3 rounded-xl border cursor-pointer transition-all ${selected?.id === r.id ? 'border-[#D97706] bg-amber-50' : 'border-slate-100 hover:bg-slate-50'}`}>
                <p className="text-xs font-bold text-slate-800">{r.testName}</p>
                <p className="text-[10px] text-slate-400">{r.patient?.fullName} · LAB-{r.id}</p>
              </div>
            ))}
            {!loading && requests.length === 0 && <p className="text-xs text-center text-slate-400 py-8">All tests completed</p>}
          </div>
        </PageCard>

        <div className="lg:col-span-2">
          <PageCard>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">
              {selected ? `Results for: ${selected.testName}` : 'Select a test from the left panel'}
            </h3>
            {selected && (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="grid grid-cols-3 gap-3 text-xs bg-slate-50 rounded-xl p-3">
                  <div><p className="text-slate-400">Patient</p><p className="font-bold">{selected.patient?.fullName}</p></div>
                  <div><p className="text-slate-400">Test</p><p className="font-bold">{selected.testName}</p></div>
                  <div><p className="text-slate-400">Request ID</p><p className="font-bold font-mono">LAB-{selected.id}</p></div>
                </div>
                <div>
                  <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Test Result Values *</label>
                  <textarea value={results} onChange={e => setResults(e.target.value)} rows={6}
                    placeholder="Enter parameter values, e.g.&#10;Haemoglobin: 12.5 g/dL (Ref: 13-17 g/dL)&#10;WBC: 8200 /μL (Ref: 4000-11000 /μL)&#10;Platelets: 250000 /μL (Ref: 150000-400000 /μL)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#D97706]/10 resize-none" />
                </div>
                <div>
                  <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Interpretation / Pathologist Remarks</label>
                  <textarea value={interpretation} onChange={e => setInterpretation(e.target.value)} rows={3}
                    placeholder="Clinical interpretation, critical values, recommendations..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#D97706]/10 resize-none" />
                </div>
                <div className="flex items-center gap-2">
                  <button type="submit" disabled={submitting}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#059669] text-white font-bold text-sm hover:bg-[#047857] transition-colors disabled:opacity-60">
                    {submitting ? <><RefreshCw size={14} className="animate-spin"/> Submitting...</> : <><CheckCircle size={14}/> Submit & Verify Report</>}
                  </button>
                  <button type="button" className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-sm hover:bg-slate-50 transition-colors">
                    Save Draft
                  </button>
                </div>
              </form>
            )}
          </PageCard>
        </div>
      </div>
    </ModulePageLayout>
  );
};

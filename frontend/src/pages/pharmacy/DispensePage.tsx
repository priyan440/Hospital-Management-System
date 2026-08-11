import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNotification } from '../../context/NotificationContext';
import { API_BASE_URL, REPORT_BASE_URL } from '../../config';
import { ModulePageLayout, PageCard, SkeletonRow, EmptyState } from '../../components/ModulePageLayout';
import { Pill, Search, CheckCircle, Download, RefreshCw } from 'lucide-react';

export const DispensePage: React.FC = () => {
  const { showNotification } = useNotification();
  const [patientId, setPatientId] = useState('');
  const [prescription, setPrescription] = useState<any>(null);
  const [searching, setSearching] = useState(false);
  const [dispensing, setDispensing] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  const [histLoading, setHistLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const token = localStorage.getItem('hms_token');
        const res = await axios.get(`${API_BASE_URL}/pharmacy/dispense-history`, { headers: { Authorization: `Bearer ${token}` } });
        setHistory(res.data);
      } catch { } finally { setHistLoading(false); }
    };
    fetch();
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId.trim()) { showNotification('Enter patient Hospital ID', 'warning'); return; }
    setSearching(true);
    try {
      const token = localStorage.getItem('hms_token');
      const res = await axios.get(`${API_BASE_URL}/pharmacy/prescription/${patientId}`, { headers: { Authorization: `Bearer ${token}` } });
      setPrescription(res.data);
    } catch { showNotification('No pending prescription found for this patient', 'info'); setPrescription(null); }
    finally { setSearching(false); }
  };

  const handleDispense = async () => {
    if (!prescription) return;
    setDispensing(true);
    try {
      const token = localStorage.getItem('hms_token');
      await axios.post(`${API_BASE_URL}/pharmacy/dispense`, { prescriptionId: prescription.id }, { headers: { Authorization: `Bearer ${token}` } });
      showNotification('Medicines dispensed successfully!', 'success');
      setPrescription(null); setPatientId('');
    } catch { showNotification('Dispense failed', 'error'); }
    finally { setDispensing(false); }
  };

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Pharmacy Portal', path: '/pharmacy/dashboard' }, { label: 'Prescription Dispense' }]}
      title="Prescription Dispense"
      subtitle="Search patient prescription, verify medicines and dispense with receipt"
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="flex flex-col gap-4">
          <PageCard>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Search Prescription</h3>
            <form onSubmit={handleSearch} className="flex flex-col gap-3">
              <div>
                <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Patient Hospital ID</label>
                <input value={patientId} onChange={e => setPatientId(e.target.value)} placeholder="e.g. P101"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#DC2626]/10" />
              </div>
              <button type="submit" disabled={searching}
                className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#DC2626] text-white text-sm font-bold hover:bg-[#B91C1C] transition-colors disabled:opacity-60">
                {searching ? <><RefreshCw size={14} className="animate-spin"/> Searching...</> : <><Search size={14}/> Find Prescription</>}
              </button>
            </form>
          </PageCard>

          {prescription && (
            <PageCard className="border-[#DC2626] border-2">
              <h3 className="text-xs font-bold text-[#DC2626] uppercase tracking-wider mb-3">Prescription Found</h3>
              <div className="space-y-2 text-xs">
                <p><span className="text-slate-400">Patient:</span> <strong>{prescription.patientName || patientId}</strong></p>
                <p><span className="text-slate-400">Doctor:</span> <strong>{prescription.doctorName}</strong></p>
                <p><span className="text-slate-400">Diagnosis:</span> {prescription.diagnosis}</p>
                <div className="mt-2 border-t border-slate-100 pt-2">
                  <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">Medicines</p>
                  {(prescription.medicines || []).map((m: any, i: number) => (
                    <p key={i} className="font-mono text-[10px]">{i+1}. {m.name} {m.strength} – {m.morning}-{m.afternoon}-{m.night} × {m.duration}</p>
                  ))}
                </div>
              </div>
              <button onClick={handleDispense} disabled={dispensing}
                className="mt-4 w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-700 transition-colors disabled:opacity-60">
                {dispensing ? <><RefreshCw size={14} className="animate-spin"/> Dispensing...</> : <><CheckCircle size={14}/> Dispense Medicines</>}
              </button>
            </PageCard>
          )}
        </div>

        <div className="lg:col-span-2">
          <PageCard>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Dispense History</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100">
                    {['Patient', 'Doctor', 'Medicines', 'Dispensed At', 'Pharmacist', 'Receipt'].map(h => (
                      <th key={h} className="text-left text-[10px] font-bold text-slate-400 uppercase px-3 pb-2">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {histLoading ? Array.from({length:5}).map((_,i) => <SkeletonRow key={i} cols={6} />) :
                  history.length === 0 ? (
                    <tr><td colSpan={6}><EmptyState message="No dispense history today" icon={<Pill size={36} className="text-slate-200"/>}/></td></tr>
                  ) : history.map((h, i) => (
                    <tr key={i} className="border-b border-slate-50 hover:bg-slate-50">
                      <td className="px-3 py-2.5 text-xs font-semibold text-slate-800">{h.patientName}</td>
                      <td className="px-3 py-2.5 text-xs text-slate-500">{h.doctorName}</td>
                      <td className="px-3 py-2.5 text-xs text-slate-500">{h.medicineCount} items</td>
                      <td className="px-3 py-2.5 text-xs text-slate-400">{h.dispensedAt?.split('T').join(' ').substring(0,16)}</td>
                      <td className="px-3 py-2.5 text-xs text-slate-500">{h.pharmacistName}</td>
                      <td className="px-3 py-2.5">
                        <button onClick={() => window.open(`${REPORT_BASE_URL}/dispense/${h.id}`, '_blank')}
                          className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-50 text-slate-600 text-[10px] font-bold hover:bg-[#0A4D8C] hover:text-white transition-colors">
                          <Download size={10}/> PDF
                        </button>
                      </td>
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

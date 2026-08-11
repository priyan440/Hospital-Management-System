import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { API_BASE_URL, REPORT_BASE_URL } from '../../config';
import { ModulePageLayout, PageCard } from '../../components/ModulePageLayout';
import { Pill, Plus, Trash2, Download, RefreshCw, CheckCircle } from 'lucide-react';

interface MedItem { name: string; strength: string; morning: string; afternoon: string; night: string; duration: string; route: string; instructions: string; }

export const PrescriptionPage: React.FC = () => {
  const { user } = useAuth();
  const { showNotification } = useNotification();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [selectedApp, setSelectedApp] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [diagnosis, setDiagnosis] = useState('');
  const [medicines, setMedicines] = useState<MedItem[]>([
    { name: 'Paracetamol', strength: '650mg', morning: '1', afternoon: '0', night: '1', duration: '5 Days', route: 'Oral', instructions: 'After Food' }
  ]);

  useEffect(() => {
    const fetch = async () => {
      try {
        const token = localStorage.getItem('hms_token');
        const res = await axios.get(`${API_BASE_URL}/doctor/appointments`, { headers: { Authorization: `Bearer ${token}` } });
        const completed = res.data.filter((a: any) => a.status === 'COMPLETED' || a.diagnosis);
        setAppointments(completed);
        if (completed.length > 0) { setSelectedApp(completed[0]); setDiagnosis(completed[0].diagnosis || ''); }
      } catch { } finally { setLoading(false); }
    };
    fetch();
  }, []);

  const addMed = () => setMedicines([...medicines, { name: '', strength: '500mg', morning: '1', afternoon: '0', night: '1', duration: '5 Days', route: 'Oral', instructions: 'After Food' }]);
  const removeMed = (i: number) => setMedicines(medicines.filter((_, idx) => idx !== i));
  const updateMed = (i: number, k: keyof MedItem, v: string) => { const m = [...medicines]; m[i][k] = v; setMedicines(m); };

  const handleIssue = async () => {
    if (!selectedApp) { showNotification('Select a patient', 'warning'); return; }
    setSubmitting(true);
    try {
      const token = localStorage.getItem('hms_token');
      const rx = medicines.filter(m => m.name.trim()).map(m => `${m.name} (${m.strength}) - ${m.morning}-${m.afternoon}-${m.night} for ${m.duration} [${m.instructions}]`).join('\n');
      await axios.post(`${API_BASE_URL}/doctor/consultation`, {
        appointmentId: selectedApp.id, diagnosis: diagnosis.trim(), prescription: rx,
        prescriptionDetailsJson: JSON.stringify(medicines)
      }, { headers: { Authorization: `Bearer ${token}` } });
      showNotification('Prescription issued & PDF ready!', 'success');
    } catch { showNotification('Failed to issue prescription', 'error'); }
    finally { setSubmitting(false); }
  };

  const COMMON_MEDS = ['Amoxicillin 500mg', 'Paracetamol 650mg', 'Ibuprofen 400mg', 'Metformin 500mg', 'Amlodipine 5mg', 'Cetirizine 10mg', 'Omeprazole 20mg', 'Atorvastatin 10mg'];

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Doctor Portal', path: '/doctor/dashboard' }, { label: 'Prescription Management' }]}
      title="Prescription Management"
      subtitle="Create, preview, sign and issue prescriptions with PDF generation"
      actions={[
        { label: 'Download PDF', icon: <Download size={14} />, onClick: () => selectedApp && window.open(`${REPORT_BASE_URL}/prescription/${selectedApp.id}`, '_blank'), variant: 'secondary' },
        { label: 'Issue Prescription', icon: <CheckCircle size={14} />, onClick: handleIssue, variant: 'primary', disabled: submitting },
      ]}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Patient Selector */}
        <div className="lg:col-span-1 flex flex-col gap-4">
          <PageCard>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Select Patient</h3>
            <div className="flex flex-col gap-2 max-h-64 overflow-y-auto">
              {appointments.map(app => (
                <div key={app.id} onClick={() => { setSelectedApp(app); setDiagnosis(app.diagnosis || ''); }}
                  className={`p-3 rounded-xl border cursor-pointer transition-all ${selectedApp?.id === app.id ? 'border-[#0A4D8C] bg-blue-50' : 'border-slate-100 hover:bg-slate-50'}`}>
                  <p className="text-xs font-bold text-slate-800">{app.patient?.fullName}</p>
                  <p className="text-[10px] text-slate-400">{app.patient?.hospitalId} · {app.appointmentDate}</p>
                </div>
              ))}
              {appointments.length === 0 && !loading && <p className="text-xs text-slate-400 text-center py-4">No completed appointments</p>}
            </div>
          </PageCard>

          <PageCard>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Quick Add Medicines</h3>
            <div className="flex flex-col gap-1.5">
              {COMMON_MEDS.map(med => (
                <button key={med} onClick={() => addMed()}
                  className="text-left text-xs px-3 py-2 rounded-lg bg-slate-50 hover:bg-blue-50 hover:text-[#0A4D8C] transition-colors font-medium">
                  + {med}
                </button>
              ))}
            </div>
          </PageCard>
        </div>

        {/* Prescription Builder */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <PageCard>
            <div className="mb-3">
              <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Diagnosis</label>
              <input value={diagnosis} onChange={e => setDiagnosis(e.target.value)} placeholder="Clinical diagnosis..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10" />
            </div>
          </PageCard>

          <PageCard>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Prescription Medicines</h3>
              <button onClick={addMed} className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#0A4D8C] text-white text-xs font-bold hover:bg-[#083d70] transition-colors">
                <Plus size={12} /> Add
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-100">
                    {['Medicine', 'Strength', 'M', 'A', 'N', 'Duration', 'Route', 'Instructions', ''].map(h => (
                      <th key={h} className="text-left text-[9px] font-bold text-slate-400 uppercase pb-2 px-1">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {medicines.map((med, i) => (
                    <tr key={i} className="border-b border-slate-50">
                      {(['name','strength','morning','afternoon','night','duration','route','instructions'] as const).map(f => (
                        <td key={f} className="py-1.5 px-1">
                          <input value={med[f]} onChange={e => updateMed(i, f, e.target.value)}
                            className="w-full px-2 py-1 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-[#0A4D8C]/20"
                            style={{ minWidth: f === 'name' ? 120 : f === 'instructions' ? 100 : 40 }} />
                        </td>
                      ))}
                      <td className="py-1.5 px-1">
                        <button onClick={() => removeMed(i)} className="text-red-400 hover:text-red-600">
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </PageCard>

          {/* Prescription Preview */}
          {selectedApp && (
            <PageCard className="border-[#0A4D8C] border-2">
              <h3 className="text-xs font-bold text-[#0A4D8C] uppercase tracking-wider mb-3">Prescription Preview</h3>
              <div className="text-xs space-y-1">
                <p><span className="text-slate-400">Patient:</span> <strong>{selectedApp.patient?.fullName}</strong> ({selectedApp.patient?.hospitalId})</p>
                <p><span className="text-slate-400">Doctor:</span> <strong>{user?.fullName}</strong> ({user?.hospitalId})</p>
                <p><span className="text-slate-400">Diagnosis:</span> {diagnosis || '--'}</p>
                <div className="mt-2 border-t border-slate-100 pt-2">
                  {medicines.filter(m => m.name).map((m, i) => (
                    <p key={i} className="font-mono text-[10px]">{i+1}. {m.name} {m.strength} — {m.morning}-{m.afternoon}-{m.night} × {m.duration} [{m.instructions}]</p>
                  ))}
                </div>
              </div>
            </PageCard>
          )}
        </div>
      </div>
    </ModulePageLayout>
  );
};

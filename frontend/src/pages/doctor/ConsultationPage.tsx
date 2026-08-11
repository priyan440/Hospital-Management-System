import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { API_BASE_URL, REPORT_BASE_URL } from '../../config';
import { ModulePageLayout, PageCard, StatusBadge, SkeletonRow } from '../../components/ModulePageLayout';
import { Stethoscope, CheckCircle, RefreshCw, Mic, Plus, Trash2, Download, Clock } from 'lucide-react';

interface MedItem { name: string; strength: string; morning: string; afternoon: string; night: string; duration: string; route: string; instructions: string; }

export const ConsultationPage: React.FC = () => {
  const { user } = useAuth();
  const { showNotification } = useNotification();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState<any[]>([]);
  const [selectedApp, setSelectedApp] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Clinical form
  const [chiefComplaint, setChiefComplaint] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [treatmentPlan, setTreatmentPlan] = useState('');
  const [followupDate, setFollowupDate] = useState('');
  const [vitalsBP, setVitalsBP] = useState('120/80');
  const [vitalsPulse, setVitalsPulse] = useState('72');
  const [vitalsTemp, setVitalsTemp] = useState('36.8');
  const [vitalsSpO2, setVitalsSpO2] = useState('98');
  const [vitalsSugar, setVitalsSugar] = useState('95');

  const [medicines, setMedicines] = useState<MedItem[]>([
    { name: 'Paracetamol', strength: '650mg', morning: '1', afternoon: '0', night: '1', duration: '5 Days', route: 'Oral', instructions: 'After Food' }
  ]);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('hms_token');
      const res = await axios.get(`${API_BASE_URL}/doctor/appointments`, { headers: { Authorization: `Bearer ${token}` } });
      const pending = res.data.filter((a: any) => ['PENDING','SCHEDULED','CHECKED_IN'].includes(a.status));
      setAppointments(pending);
      if (pending.length > 0 && !selectedApp) {
        setSelectedApp(pending[0]);
        setChiefComplaint(pending[0].symptoms || '');
        setDiagnosis(pending[0].diagnosis || '');
        if (pending[0].bloodPressure) setVitalsBP(pending[0].bloodPressure);
      }
    } catch { } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp) { showNotification('Select a patient first', 'warning'); return; }
    if (!diagnosis.trim()) { showNotification('Enter diagnosis', 'warning'); return; }
    setSubmitting(true);
    try {
      const token = localStorage.getItem('hms_token');
      const rx = medicines.filter(m => m.name.trim()).map(m =>
        `${m.name} (${m.strength}) - ${m.morning}-${m.afternoon}-${m.night} for ${m.duration} [${m.instructions}]`
      ).join('\n');
      await axios.post(`${API_BASE_URL}/doctor/consultation`, {
        appointmentId: selectedApp.id,
        diagnosis: diagnosis.trim(),
        prescription: rx,
        prescriptionDetailsJson: JSON.stringify(medicines),
        bloodPressure: vitalsBP, pulseRate: vitalsPulse, temperature: vitalsTemp,
        spo2: vitalsSpO2, bloodSugar: vitalsSugar,
        followUpDate: followupDate || '7 Days'
      }, { headers: { Authorization: `Bearer ${token}` } });
      showNotification('Consultation saved & PDF generated!', 'success');
      fetchData();
    } catch { showNotification('Failed to save consultation', 'error'); }
    finally { setSubmitting(false); }
  };

  const addMedRow = () => setMedicines([...medicines, { name: '', strength: '500mg', morning: '1', afternoon: '0', night: '1', duration: '5 Days', route: 'Oral', instructions: 'After Food' }]);
  const removeMedRow = (i: number) => setMedicines(medicines.filter((_, idx) => idx !== i));
  const updateMed = (i: number, k: keyof MedItem, v: string) => { const m = [...medicines]; m[i][k] = v; setMedicines(m); };

  const activeQueue = appointments.filter(a => ['PENDING','SCHEDULED','CHECKED_IN'].includes(a.status));

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Doctor Portal', path: '/doctor/dashboard' }, { label: 'Consultation Workspace' }]}
      title="Consultation Workspace"
      subtitle="Clinical examination, diagnosis, prescription and lab requests"
      actions={[
        { label: 'Appointments', icon: <RefreshCw size={14} />, onClick: () => navigate('/doctor/appointments'), variant: 'secondary' },
        { label: 'Download Rx PDF', icon: <Download size={14} />, onClick: () => selectedApp && window.open(`${REPORT_BASE_URL}/prescription/${selectedApp.id}`, '_blank'), variant: 'secondary' },
      ]}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left: Patient Queue */}
        <div className="lg:col-span-1">
          <PageCard className="flex flex-col gap-3">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Waiting Patients ({activeQueue.length})</h3>
            {loading ? (
              <div className="flex flex-col gap-2">
                {[1,2,3].map(i => <div key={i} className="h-14 bg-slate-50 rounded-xl animate-pulse" />)}
              </div>
            ) : activeQueue.length === 0 ? (
              <p className="text-xs text-center text-slate-400 py-8">No waiting patients</p>
            ) : (
              <div className="flex flex-col gap-2 max-h-96 overflow-y-auto">
                {activeQueue.map((app, i) => (
                  <div
                    key={app.id}
                    onClick={() => { setSelectedApp(app); setChiefComplaint(app.symptoms || ''); setDiagnosis(app.diagnosis || ''); }}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      selectedApp?.id === app.id ? 'border-[#0A4D8C] bg-blue-50' : 'border-slate-100 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-[#0A4D8C] text-white flex items-center justify-center font-black text-xs">
                          {app.patient?.fullName?.charAt(0)}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-800">{app.patient?.fullName}</p>
                          <p className="text-[10px] text-slate-400">{app.patient?.hospitalId} · {app.appointmentTime}</p>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">T-0{i+1}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </PageCard>
        </div>

        {/* Right: Consultation Form */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          {/* Vitals */}
          <PageCard>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Patient Vitals</h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {[
                { label: 'BP (mmHg)', val: vitalsBP, set: setVitalsBP },
                { label: 'Pulse (bpm)', val: vitalsPulse, set: setVitalsPulse },
                { label: 'Temp (°C)', val: vitalsTemp, set: setVitalsTemp },
                { label: 'SpO2 (%)', val: vitalsSpO2, set: setVitalsSpO2 },
                { label: 'Sugar (mg/dL)', val: vitalsSugar, set: setVitalsSugar },
              ].map((v, i) => (
                <div key={i} className="flex flex-col gap-1">
                  <label className="text-[9px] font-bold text-slate-400 uppercase">{v.label}</label>
                  <input value={v.val} onChange={e => v.set(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10" />
                </div>
              ))}
            </div>
          </PageCard>

          {/* Clinical Notes */}
          <PageCard>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Clinical Notes</h3>
            <div className="flex flex-col gap-3">
              <div>
                <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Chief Complaint / Symptoms</label>
                <textarea value={chiefComplaint} onChange={e => setChiefComplaint(e.target.value)} rows={2}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10 resize-none"
                  placeholder="Patient presents with..." />
              </div>
              <div>
                <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Diagnosis *</label>
                <input value={diagnosis} onChange={e => setDiagnosis(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10"
                  placeholder="Clinical diagnosis" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Treatment Plan</label>
                  <textarea value={treatmentPlan} onChange={e => setTreatmentPlan(e.target.value)} rows={2}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10 resize-none"
                    placeholder="Management plan..." />
                </div>
                <div>
                  <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Follow-up Date</label>
                  <input type="date" value={followupDate} onChange={e => setFollowupDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10" />
                </div>
              </div>
            </div>
          </PageCard>

          {/* Prescription */}
          <PageCard>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Prescription (Rx)</h3>
              <button onClick={addMedRow} className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#0A4D8C] text-white text-xs font-bold hover:bg-[#083d70] transition-colors">
                <Plus size={12} /> Add Medicine
              </button>
            </div>
            <div className="flex flex-col gap-2">
              {medicines.map((med, i) => (
                <div key={i} className="grid grid-cols-12 gap-2 items-center p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <input value={med.name} onChange={e => updateMed(i, 'name', e.target.value)} placeholder="Medicine name"
                    className="col-span-3 px-2 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10" />
                  <input value={med.strength} onChange={e => updateMed(i, 'strength', e.target.value)} placeholder="Strength"
                    className="col-span-2 px-2 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10" />
                  <div className="col-span-3 flex gap-1">
                    {(['morning','afternoon','night'] as const).map(t => (
                      <input key={t} value={med[t]} onChange={e => updateMed(i, t, e.target.value)} placeholder={t.charAt(0).toUpperCase()}
                        className="w-full px-1 py-1.5 rounded-lg border border-slate-200 text-xs text-center focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10" />
                    ))}
                  </div>
                  <input value={med.duration} onChange={e => updateMed(i, 'duration', e.target.value)} placeholder="Duration"
                    className="col-span-2 px-2 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10" />
                  <button onClick={() => removeMedRow(i)} className="col-span-1 text-red-400 hover:text-red-600 flex items-center justify-center">
                    <Trash2 size={13} />
                  </button>
                  <input value={med.instructions} onChange={e => updateMed(i, 'instructions', e.target.value)} placeholder="Instructions"
                    className="col-span-11 px-2 py-1 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10" />
                </div>
              ))}
            </div>
          </PageCard>

          {/* Submit */}
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="w-full py-3 rounded-2xl bg-[#0A4D8C] text-white font-bold text-sm hover:bg-[#083d70] transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {submitting ? <><RefreshCw size={16} className="animate-spin" /> Saving...</> : <><CheckCircle size={16} /> Complete Consultation & Generate PDF</>}
          </button>
        </div>
      </div>
    </ModulePageLayout>
  );
};

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNotification } from '../../context/NotificationContext';
import { API_BASE_URL } from '../../config';
import { ModulePageLayout, PageCard } from '../../components/ModulePageLayout';
import { Activity, Plus, RefreshCw, CheckCircle } from 'lucide-react';

export const VitalsPage: React.FC = () => {
  const { showNotification } = useNotification();
  const [patients, setPatients] = useState<any[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [vitals, setVitals] = useState({ bloodPressure: '120/80', pulseRate: '72', temperature: '36.8', spo2: '98', bloodSugar: '95', respiratoryRate: '16', painScore: '2' });
  const [recentVitals, setRecentVitals] = useState<any[]>([]);

  useEffect(() => {
    const fetch = async () => {
      try {
        const token = localStorage.getItem('hms_token');
        const res = await axios.get(`${API_BASE_URL}/nurse/patients`, { headers: { Authorization: `Bearer ${token}` } });
        setPatients(res.data);
        if (res.data.length > 0) setSelectedPatient(res.data[0]);
      } catch { } finally { setLoading(false); }
    };
    fetch();
  }, []);

  const handleSave = async () => {
    if (!selectedPatient) { showNotification('Select a patient', 'warning'); return; }
    setSubmitting(true);
    try {
      const token = localStorage.getItem('hms_token');
      await axios.post(`${API_BASE_URL}/nurse/vitals`, {
        patientId: selectedPatient.id, ...vitals, recordedAt: new Date().toISOString()
      }, { headers: { Authorization: `Bearer ${token}` } });
      const newEntry = { ...vitals, patient: selectedPatient.fullName, time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) };
      setRecentVitals([newEntry, ...recentVitals.slice(0, 4)]);
      showNotification(`Vitals recorded for ${selectedPatient.fullName}`, 'success');
    } catch { showNotification('Failed to record vitals', 'error'); }
    finally { setSubmitting(false); }
  };

  const vitalFields = [
    { key: 'bloodPressure', label: 'BP (mmHg)', normal: '120/80', unit: 'mmHg' },
    { key: 'pulseRate', label: 'Pulse Rate', normal: '60-100', unit: 'bpm' },
    { key: 'temperature', label: 'Temperature', normal: '36.1-37.2', unit: '°C' },
    { key: 'spo2', label: 'SpO2', normal: '≥95', unit: '%' },
    { key: 'bloodSugar', label: 'Blood Sugar', normal: '70-140', unit: 'mg/dL' },
    { key: 'respiratoryRate', label: 'Respiratory Rate', normal: '12-20', unit: '/min' },
    { key: 'painScore', label: 'Pain Score', normal: '0-10', unit: '/10' },
  ];

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Nurse Portal', path: '/nurse/dashboard' }, { label: 'Patient Vitals' }]}
      title="Record Patient Vitals"
      subtitle="Log blood pressure, pulse, SpO2, temperature and other vital parameters"
      actions={[
        { label: 'Refresh', icon: <RefreshCw size={14} />, onClick: () => {}, variant: 'secondary' },
        { label: 'Save Vitals', icon: <CheckCircle size={14} />, onClick: handleSave, variant: 'primary', disabled: submitting },
      ]}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <PageCard>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Select Patient</h3>
          <div className="flex flex-col gap-2 max-h-72 overflow-y-auto">
            {loading ? Array.from({length:4}).map((_,i) => <div key={i} className="h-12 bg-slate-50 rounded-xl animate-pulse" />) :
            patients.map(p => (
              <div key={p.id} onClick={() => setSelectedPatient(p)}
                className={`p-3 rounded-xl border cursor-pointer transition-all ${selectedPatient?.id === p.id ? 'border-[#059669] bg-emerald-50' : 'border-slate-100 hover:bg-slate-50'}`}>
                <p className="text-xs font-bold text-slate-800">{p.fullName}</p>
                <p className="text-[10px] text-slate-400">{p.hospitalId} · Bed: {p.bedNumber || '--'}</p>
              </div>
            ))}
          </div>
        </PageCard>

        <div className="lg:col-span-2 flex flex-col gap-4">
          <PageCard>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">
              {selectedPatient ? `Vitals for ${selectedPatient.fullName}` : 'Select a patient'}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {vitalFields.map(f => (
                <div key={f.key} className="bg-slate-50 rounded-xl p-3">
                  <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">{f.label}</label>
                  <input value={(vitals as any)[f.key]} onChange={e => setVitals({...vitals, [f.key]: e.target.value})}
                    className="w-full bg-transparent text-lg font-black text-slate-800 outline-none border-b border-slate-200 focus:border-[#059669]" />
                  <p className="text-[9px] text-slate-400 mt-1">Normal: {f.normal} {f.unit}</p>
                </div>
              ))}
            </div>
          </PageCard>

          {recentVitals.length > 0 && (
            <PageCard>
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Recent Entries (This Session)</h3>
              <div className="flex flex-col gap-2">
                {recentVitals.map((v, i) => (
                  <div key={i} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50">
                    <div>
                      <p className="text-xs font-bold text-slate-700">{v.patient}</p>
                      <p className="text-[10px] text-slate-400">BP: {v.bloodPressure} · Pulse: {v.pulseRate} · SpO2: {v.spo2}%</p>
                    </div>
                    <span className="text-[10px] text-slate-400">{v.time}</span>
                  </div>
                ))}
              </div>
            </PageCard>
          )}
        </div>
      </div>
    </ModulePageLayout>
  );
};

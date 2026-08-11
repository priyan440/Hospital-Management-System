import React, { useState } from 'react';
import { ModulePageLayout, PageCard } from '../../components/ModulePageLayout';
import { FileText, Download, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const ShiftReportPage: React.FC = () => {
  const { user } = useAuth();
  const [shift, setShift] = useState('Morning (07:00–15:00)');
  const [handoverNotes, setHandoverNotes] = useState('');
  const [generated, setGenerated] = useState(false);

  const PATIENT_SUMMARY = [
    { patient: 'Arthur Pendragon', bed: 'GEN-4', vitals: 'Stable – BP 130/90, Pulse 78', meds: 'All given', notes: 'Complains mild post-op pain. Paracetamol administered.' },
    { patient: 'Kavitha Rajan', bed: 'GEN-7', vitals: 'Stable – BP 120/80, Pulse 72', meds: 'All given', notes: 'Appetite improved. Oral diet tolerating well.' },
    { patient: 'Ravi Kumar', bed: 'ICU-2', vitals: 'Monitored – BP 150/100, SpO2 94%', meds: 'Vancomycin pending', notes: 'SpO2 dip noted at 11 AM. Oxygen started at 2L/min. Doctor informed.' },
  ];

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Nurse Portal', path: '/nurse/dashboard' }, { label: 'Shift Handover' }]}
      title="Shift Handover Report"
      subtitle="Generate nursing handover summary for the incoming shift team"
      actions={[
        { label: 'Download PDF', icon: <Download size={14} />, onClick: () => {}, variant: 'secondary' },
        { label: 'Submit Handover', icon: <FileText size={14} />, onClick: () => setGenerated(true), variant: 'primary' },
      ]}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <PageCard>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Shift Details</h3>
          <div className="flex flex-col gap-3">
            <div>
              <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Shift Period</label>
              <select value={shift} onChange={e => setShift(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/10">
                {['Morning (07:00–15:00)', 'Afternoon (15:00–23:00)', 'Night (23:00–07:00)'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Additional Notes</label>
              <textarea value={handoverNotes} onChange={e => setHandoverNotes(e.target.value)} rows={5}
                placeholder="Any special instructions, alerts or pending tasks for incoming shift..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/10" />
            </div>
          </div>
        </PageCard>

        <div className="lg:col-span-2">
          <PageCard>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Patient Status Summary</h3>
            <div className="flex flex-col gap-3">
              {PATIENT_SUMMARY.map((p, i) => (
                <div key={i} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="text-xs font-bold text-slate-800">{p.patient}</p>
                      <p className="text-[10px] text-slate-400">Bed: <strong className="text-[#7C3AED]">{p.bed}</strong></p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700">Stable</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[10px]">
                    <p><span className="text-slate-400">Vitals:</span> <span className="text-slate-700">{p.vitals}</span></p>
                    <p><span className="text-slate-400">Meds:</span> <span className="text-slate-700">{p.meds}</span></p>
                    <p className="col-span-2"><span className="text-slate-400">Notes:</span> <span className="text-slate-700">{p.notes}</span></p>
                  </div>
                </div>
              ))}
            </div>
          </PageCard>
        </div>
      </div>
    </ModulePageLayout>
  );
};

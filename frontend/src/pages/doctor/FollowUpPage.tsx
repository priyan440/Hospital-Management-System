import React, { useState } from 'react';
import { ModulePageLayout, PageCard } from '../../components/ModulePageLayout';
import { ClipboardList, Plus, Calendar, Check } from 'lucide-react';

const MOCK_FOLLOWUPS = [
  { id: 'FU-001', patient: 'Arthur Pendragon', patientId: 'P101', lastVisit: '2026-07-20', followUpDate: '2026-07-27', reason: 'Hypertension follow-up & BP monitoring', status: 'UPCOMING' },
  { id: 'FU-002', patient: 'Kavitha Rajan', patientId: 'P102', lastVisit: '2026-07-19', followUpDate: '2026-07-26', reason: 'Post-antibiotic therapy review', status: 'DUE TODAY' },
  { id: 'FU-003', patient: 'Ravi Kumar', patientId: 'P103', lastVisit: '2026-07-15', followUpDate: '2026-07-22', reason: 'Diabetes management & HbA1c review', status: 'OVERDUE' },
  { id: 'FU-004', patient: 'Priya Singh', patientId: 'P104', lastVisit: '2026-07-24', followUpDate: '2026-07-31', reason: 'Post-operative wound review', status: 'UPCOMING' },
];

export const FollowUpPage: React.FC = () => {
  const [patient, setPatient] = useState('');
  const [date, setDate] = useState('');
  const [reason, setReason] = useState('');

  const statusColors: Record<string,string> = {
    UPCOMING: 'bg-blue-50 text-blue-700',
    'DUE TODAY': 'bg-amber-50 text-amber-700',
    OVERDUE: 'bg-red-50 text-red-600',
  };

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Doctor Portal', path: '/doctor/dashboard' }, { label: 'Follow-up Management' }]}
      title="Follow-up Management"
      subtitle="Schedule and track follow-up consultations for patients"
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <PageCard>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Schedule Follow-up</h3>
          <div className="flex flex-col gap-3">
            <div>
              <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Patient Name / Hospital ID</label>
              <input value={patient} onChange={e => setPatient(e.target.value)} placeholder="Search patient..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10" />
            </div>
            <div>
              <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Follow-up Date</label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10" />
            </div>
            <div>
              <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Reason / Instructions</label>
              <textarea value={reason} onChange={e => setReason(e.target.value)} rows={3} placeholder="Follow-up reason..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10" />
            </div>
            <button className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#0A4D8C] text-white text-sm font-bold hover:bg-[#083d70] transition-colors">
              <Plus size={14} /> Schedule Follow-up
            </button>
          </div>
        </PageCard>

        <div className="lg:col-span-2">
          <PageCard>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Follow-up Schedule ({MOCK_FOLLOWUPS.length})</h3>
            <div className="flex flex-col gap-3">
              {MOCK_FOLLOWUPS.map(fu => (
                <div key={fu.id} className="flex items-start justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 hover:border-slate-200 transition-colors">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#0A4D8C] text-white flex items-center justify-center font-black text-xs shrink-0">
                      {fu.patient.charAt(0)}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">{fu.patient} <span className="text-slate-400 font-mono">({fu.patientId})</span></p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{fu.reason}</p>
                      <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                        <Calendar size={10} /> Follow-up: {fu.followUpDate}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${statusColors[fu.status]}`}>{fu.status}</span>
                    <button className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-[10px] font-bold hover:bg-emerald-600 hover:text-white transition-colors">
                      <Check size={11} /> Done
                    </button>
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

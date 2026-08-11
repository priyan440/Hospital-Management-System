import React, { useState } from 'react';
import { ModulePageLayout, PageCard } from '../../components/ModulePageLayout';
import { Bandage, Plus, CheckCircle } from 'lucide-react';
import { useNotification } from '../../context/NotificationContext';

const MOCK_DRESSINGS = [
  { id: 1, patient: 'Arthur Pendragon', bed: 'GEN-4', woundType: 'Post-op Laparotomy Wound', lastChanged: '2026-07-25', nextDue: '2026-07-27', dressingType: 'Sterile Gauze + Micropore', status: 'CLEAN' },
  { id: 2, patient: 'Ravi Kumar', bed: 'ICU-2', woundType: 'Pressure Ulcer (Grade II)', lastChanged: '2026-07-26', nextDue: '2026-07-27', dressingType: 'Hydrocolloid + Foam', status: 'HEALING' },
  { id: 3, patient: 'Priya Singh', bed: 'GEN-12', woundType: 'Surgical Incision – R Hip', lastChanged: '2026-07-24', nextDue: '2026-07-27', dressingType: 'Povidone-Iodine + Sterile Gauze', status: 'INFECTED' },
];

const statusColor: Record<string,string> = { CLEAN: 'bg-emerald-50 text-emerald-700', HEALING: 'bg-blue-50 text-blue-700', INFECTED: 'bg-red-50 text-red-700' };

export const DressingPage: React.FC = () => {
  const { showNotification } = useNotification();
  const [records, setRecords] = useState(MOCK_DRESSINGS);
  const [note, setNote] = useState('');

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Nurse Portal', path: '/nurse/dashboard' }, { label: 'Wound Dressing' }]}
      title="Wound Dressing Care"
      subtitle="Log post-operative wound care, dressing changes and drain notes"
    >
      <div className="flex flex-col gap-4">
        {records.map(d => (
          <PageCard key={d.id}>
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-bold text-slate-800">{d.patient} <span className="text-slate-400 font-mono text-xs">({d.bed})</span></h3>
                <p className="text-xs text-slate-500 mt-0.5 font-medium">{d.woundType}</p>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${statusColor[d.status]}`}>{d.status}</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-3 text-xs">
              <div className="bg-slate-50 rounded-lg p-2">
                <p className="text-[9px] text-slate-400 uppercase font-bold mb-0.5">Last Changed</p>
                <p className="font-semibold text-slate-700">{d.lastChanged}</p>
              </div>
              <div className="bg-slate-50 rounded-lg p-2">
                <p className="text-[9px] text-slate-400 uppercase font-bold mb-0.5">Next Due</p>
                <p className="font-semibold text-slate-700">{d.nextDue}</p>
              </div>
              <div className="bg-slate-50 rounded-lg p-2">
                <p className="text-[9px] text-slate-400 uppercase font-bold mb-0.5">Dressing Type</p>
                <p className="font-semibold text-slate-700">{d.dressingType}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => showNotification(`Dressing change logged for ${d.patient}`, 'success')}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold hover:bg-emerald-600 hover:text-white transition-colors">
                <CheckCircle size={12} /> Log Dressing Change
              </button>
              <button onClick={() => showNotification('Note added', 'info')}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-50 text-slate-600 text-xs font-bold hover:bg-slate-100 transition-colors">
                <Plus size={12} /> Add Note
              </button>
            </div>
          </PageCard>
        ))}
      </div>
    </ModulePageLayout>
  );
};

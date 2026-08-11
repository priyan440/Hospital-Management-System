import React, { useState } from 'react';
import { ModulePageLayout, PageCard } from '../../components/ModulePageLayout';
import { Droplets, Plus, AlertTriangle } from 'lucide-react';
import { useNotification } from '../../context/NotificationContext';

const MOCK_IV = [
  { id: 1, patient: 'Ravi Kumar', bed: 'ICU-2', fluid: 'Normal Saline (0.9%)', volume: '500 mL', rate: '83 mL/hr', runTime: '6 hours', startTime: '08:00', status: 'RUNNING', given: 250 },
  { id: 2, patient: 'Arthur Pendragon', bed: 'GEN-4', fluid: 'Ringer Lactate', volume: '500 mL', rate: '42 mL/hr', runTime: '12 hours', startTime: '10:00', status: 'RUNNING', given: 125 },
  { id: 3, patient: 'Priya Singh', bed: 'GEN-12', fluid: 'Dextrose 5% (D5W)', volume: '1000 mL', rate: '83 mL/hr', runTime: '12 hours', startTime: '06:00', status: 'COMPLETED', given: 1000 },
];

export const IVFluidPage: React.FC = () => {
  const { showNotification } = useNotification();
  const [records, setRecords] = useState(MOCK_IV);

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Nurse Portal', path: '/nurse/dashboard' }, { label: 'IV Fluid Monitoring' }]}
      title="IV Fluid Monitoring"
      subtitle="Monitor intravenous drip rates, volume infused and fluid balance"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
        <PageCard><p className="text-xl font-black text-[#0891B2]">{records.filter(r => r.status === 'RUNNING').length}</p><p className="text-xs text-slate-500 font-semibold mt-1">Active IVs Running</p></PageCard>
        <PageCard><p className="text-xl font-black text-amber-600">{records.filter(r => r.given / parseInt(r.volume) > 0.8 && r.status === 'RUNNING').length}</p><p className="text-xs text-slate-500 font-semibold mt-1">Near Completion (&gt;80%)</p></PageCard>
        <PageCard><p className="text-xl font-black text-emerald-600">{records.filter(r => r.status === 'COMPLETED').length}</p><p className="text-xs text-slate-500 font-semibold mt-1">Completed Today</p></PageCard>
      </div>

      <div className="flex flex-col gap-4">
        {records.map(iv => {
          const percent = Math.min(100, Math.round((iv.given / parseInt(iv.volume)) * 100));
          return (
            <PageCard key={iv.id} className={iv.status === 'COMPLETED' ? 'opacity-60' : ''}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-bold text-slate-800">{iv.patient} <span className="text-slate-400 text-xs font-mono">({iv.bed})</span></h3>
                  <p className="text-xs text-slate-500 mt-0.5">{iv.fluid} · {iv.volume} @ {iv.rate}</p>
                </div>
                <div className="flex items-center gap-2">
                  {percent >= 80 && iv.status === 'RUNNING' && (
                    <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-50 text-amber-700">
                      <AlertTriangle size={12} />
                      <span className="text-[10px] font-bold">Near Empty</span>
                    </div>
                  )}
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${iv.status === 'RUNNING' ? 'bg-blue-50 text-blue-700' : 'bg-emerald-50 text-emerald-700'}`}>{iv.status}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all" style={{ width: `${percent}%`, backgroundColor: percent >= 80 ? '#D97706' : '#0891B2' }} />
                </div>
                <span className="text-xs font-bold text-slate-600 shrink-0">{iv.given} / {iv.volume} ({percent}%)</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-2">Started: {iv.startTime} · Run time: {iv.runTime}</p>
            </PageCard>
          );
        })}
      </div>
    </ModulePageLayout>
  );
};

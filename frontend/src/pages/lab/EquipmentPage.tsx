import React, { useState } from 'react';
import { ModulePageLayout, PageCard } from '../../components/ModulePageLayout';
import { Package, CheckCircle, AlertTriangle } from 'lucide-react';
import { useNotification } from '../../context/NotificationContext';

const EQUIPMENT = [
  { id: 'EQ-001', name: 'Haematology Analyzer XN-1000', location: 'Lab Room A', lastCalibrated: '2026-07-20', nextCalibration: '2026-08-20', status: 'OPERATIONAL', maintenance: 'None due' },
  { id: 'EQ-002', name: 'Biochemistry Analyzer Cobas 501', location: 'Lab Room A', lastCalibrated: '2026-07-18', nextCalibration: '2026-08-18', status: 'OPERATIONAL', maintenance: 'None due' },
  { id: 'EQ-003', name: 'Centrifuge (High Speed) Rotina 420R', location: 'Sample Processing', lastCalibrated: '2026-07-10', nextCalibration: '2026-07-30', status: 'MAINTENANCE_DUE', maintenance: 'Annual service overdue by 10 days' },
  { id: 'EQ-004', name: 'ECG Machine ECG-12 Lead', location: 'Lab Room B', lastCalibrated: '2026-07-22', nextCalibration: '2026-08-22', status: 'OPERATIONAL', maintenance: 'None due' },
  { id: 'EQ-005', name: 'Urine Analyzer LabMax Pro', location: 'Lab Room B', lastCalibrated: '2026-07-15', nextCalibration: '2026-08-15', status: 'OPERATIONAL', maintenance: 'None due' },
];

export const EquipmentPage: React.FC = () => {
  const { showNotification } = useNotification();
  const [equipment, setEquipment] = useState(EQUIPMENT);

  const statusColors: Record<string,string> = {
    OPERATIONAL: 'bg-emerald-50 text-emerald-700',
    MAINTENANCE_DUE: 'bg-amber-50 text-amber-700',
    OUT_OF_SERVICE: 'bg-red-50 text-red-700',
  };

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Laboratory Portal', path: '/lab/dashboard' }, { label: 'Equipment Log' }]}
      title="Equipment & Calibration Log"
      subtitle="Diagnostic equipment status, maintenance schedule and calibration records"
    >
      <div className="grid grid-cols-3 gap-4 mb-5">
        <PageCard><p className="text-2xl font-black text-emerald-600">{equipment.filter(e => e.status === 'OPERATIONAL').length}</p><p className="text-xs text-slate-500 font-semibold mt-1">Operational</p></PageCard>
        <PageCard><p className="text-2xl font-black text-amber-600">{equipment.filter(e => e.status === 'MAINTENANCE_DUE').length}</p><p className="text-xs text-slate-500 font-semibold mt-1">Maintenance Due</p></PageCard>
        <PageCard><p className="text-2xl font-black text-slate-600">{equipment.length}</p><p className="text-xs text-slate-500 font-semibold mt-1">Total Equipment</p></PageCard>
      </div>

      <div className="flex flex-col gap-3">
        {equipment.map(eq => (
          <PageCard key={eq.id}>
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
                  <Package size={18} className="text-slate-500" />
                </div>
                <div>
                  <p className="font-bold text-slate-800 text-sm">{eq.name}</p>
                  <p className="text-xs text-slate-400 font-mono">{eq.id} · {eq.location}</p>
                  {eq.status === 'MAINTENANCE_DUE' && (
                    <div className="flex items-center gap-1 mt-1">
                      <AlertTriangle size={11} className="text-amber-600" />
                      <p className="text-[10px] text-amber-600 font-semibold">{eq.maintenance}</p>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${statusColors[eq.status]}`}>{eq.status.replace(/_/g,' ')}</span>
                <div className="text-[10px] text-slate-400 text-right">
                  <p>Last calibrated: <strong>{eq.lastCalibrated}</strong></p>
                  <p>Next calibration: <strong>{eq.nextCalibration}</strong></p>
                </div>
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <button onClick={() => showNotification(`Calibration logged for ${eq.name}`, 'success')}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold hover:bg-emerald-600 hover:text-white transition-colors">
                <CheckCircle size={12} /> Log Calibration
              </button>
              <button onClick={() => showNotification('Maintenance request raised', 'info')}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-50 text-slate-600 text-xs font-bold hover:bg-slate-100 transition-colors">
                Request Maintenance
              </button>
            </div>
          </PageCard>
        ))}
      </div>
    </ModulePageLayout>
  );
};

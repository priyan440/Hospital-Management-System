import React, { useState } from 'react';
import { ModulePageLayout, PageCard, StatusBadge } from '../../components/ModulePageLayout';
import { Pill, CheckCircle } from 'lucide-react';
import { useNotification } from '../../context/NotificationContext';

const MOCK_MAR = [
  { id: 1, patient: 'Arthur Pendragon', bed: 'GEN-4', medicine: 'Amoxicillin 500mg', route: 'Oral', schedule: 'Morning', time: '08:00 AM', status: 'PENDING' },
  { id: 2, patient: 'Arthur Pendragon', bed: 'GEN-4', medicine: 'Paracetamol 650mg', route: 'Oral', schedule: 'Morning', time: '08:00 AM', status: 'PENDING' },
  { id: 3, patient: 'Kavitha Rajan', bed: 'GEN-7', medicine: 'Metformin 500mg', route: 'Oral', schedule: 'Afternoon', time: '01:00 PM', status: 'GIVEN' },
  { id: 4, patient: 'Ravi Kumar', bed: 'ICU-2', medicine: 'Vancomycin 1g IV', route: 'IV', schedule: 'Night', time: '08:00 PM', status: 'PENDING' },
  { id: 5, patient: 'Priya Singh', bed: 'GEN-12', medicine: 'Ondansetron 4mg', route: 'IV', schedule: 'As needed', time: 'PRN', status: 'GIVEN' },
];

export const MARPage: React.FC = () => {
  const { showNotification } = useNotification();
  const [records, setRecords] = useState(MOCK_MAR);

  const markGiven = (id: number) => {
    setRecords(r => r.map(m => m.id === id ? { ...m, status: 'GIVEN' } : m));
    showNotification('Medication marked as administered', 'success');
  };

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Nurse Portal', path: '/nurse/dashboard' }, { label: 'Medication Administration' }]}
      title="Medication Administration Record (MAR)"
      subtitle="Track oral doses, injections and IV medication schedules with time verification"
    >
      <PageCard>
        <div className="flex gap-2 mb-4">
          {['ALL', 'PENDING', 'GIVEN'].map(f => (
            <button key={f} className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-50 text-slate-600 hover:bg-[#059669] hover:text-white transition-colors">{f}</button>
          ))}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                {['Patient', 'Bed', 'Medicine', 'Route', 'Schedule', 'Time', 'Status', 'Action'].map(h => (
                  <th key={h} className="text-left text-[10px] font-bold text-slate-400 uppercase px-3 pb-2">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {records.map(r => (
                <tr key={r.id} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="px-3 py-2.5 text-xs font-semibold text-slate-800">{r.patient}</td>
                  <td className="px-3 py-2.5 text-xs font-bold text-[#059669]">{r.bed}</td>
                  <td className="px-3 py-2.5 text-xs text-slate-700">{r.medicine}</td>
                  <td className="px-3 py-2.5"><span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${r.route === 'IV' ? 'bg-blue-50 text-blue-700' : 'bg-slate-50 text-slate-600'}`}>{r.route}</span></td>
                  <td className="px-3 py-2.5 text-xs text-slate-500">{r.schedule}</td>
                  <td className="px-3 py-2.5 text-xs text-slate-500">{r.time}</td>
                  <td className="px-3 py-2.5"><StatusBadge status={r.status} /></td>
                  <td className="px-3 py-2.5">
                    {r.status === 'PENDING' && (
                      <button onClick={() => markGiven(r.id)}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-[10px] font-bold hover:bg-emerald-600 hover:text-white transition-colors">
                        <CheckCircle size={11} /> Give Now
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </PageCard>
    </ModulePageLayout>
  );
};

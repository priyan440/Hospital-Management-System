import React from 'react';
import { ModulePageLayout, PageCard } from '../../components/ModulePageLayout';
import { Scan } from 'lucide-react';

const RADIOLOGY_STUDIES = [
  { id: 'RAD-001', patient: 'Arthur Pendragon', patientId: 'P101', study: 'Chest X-Ray (PA View)', modality: 'X-Ray', requestedBy: 'Dr. Sarah Connor', requestedDate: '2026-07-26', status: 'COMPLETED', findings: 'No active consolidation. Heart size normal. Lung fields clear.' },
  { id: 'RAD-002', patient: 'Kavitha Rajan', patientId: 'P102', study: 'CT Abdomen & Pelvis', modality: 'CT', requestedBy: 'Dr. Sarah Connor', requestedDate: '2026-07-26', status: 'PENDING', findings: '' },
  { id: 'RAD-003', patient: 'Ravi Kumar', patientId: 'P103', study: 'MRI Brain (With Contrast)', modality: 'MRI', requestedBy: 'Dr. Sarah Connor', requestedDate: '2026-07-25', status: 'COMPLETED', findings: 'No significant intracranial lesion identified. No midline shift.' },
  { id: 'RAD-004', patient: 'Priya Singh', patientId: 'P104', study: 'Ultrasound Upper Abdomen', modality: 'Ultrasound', requestedBy: 'Dr. Sarah Connor', requestedDate: '2026-07-25', status: 'COMPLETED', findings: 'Liver – normal echogenicity. GB – no calculi. Kidneys – bilateral normal.' },
];

const modalityColor: Record<string,string> = {
  'X-Ray': '#0A4D8C', 'CT': '#7C3AED', 'MRI': '#059669', 'Ultrasound': '#D97706'
};

export const RadiologyPage: React.FC = () => (
  <ModulePageLayout
    breadcrumbs={[{ label: 'Doctor Portal', path: '/doctor/dashboard' }, { label: 'Radiology Reports' }]}
    title="Radiology Reports"
    subtitle="View X-Ray, CT, MRI and ultrasound reports from the radiology department"
  >
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {RADIOLOGY_STUDIES.map(s => (
        <PageCard key={s.id} className={s.status === 'COMPLETED' ? '' : 'opacity-70'}>
          <div className="flex items-start justify-between mb-3">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase">{s.id}</span>
              <h3 className="font-bold text-slate-800 text-sm mt-0.5">{s.study}</h3>
              <p className="text-xs text-slate-400">{s.patient} · {s.patientId}</p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className="text-[10px] font-bold px-2.5 py-1 rounded-full text-white" style={{ backgroundColor: modalityColor[s.modality] || '#374151' }}>
                {s.modality}
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${s.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                {s.status}
              </span>
            </div>
          </div>
          <div className="bg-slate-50 rounded-xl p-3 mb-3">
            {s.status === 'COMPLETED' ? (
              <p className="text-xs text-slate-600 leading-relaxed">{s.findings}</p>
            ) : (
              <p className="text-xs text-slate-400 italic">Radiology report pending — study in progress</p>
            )}
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-400">
            <span>Requested: {s.requestedDate}</span>
            {s.status === 'COMPLETED' && (
              <button className="px-3 py-1 rounded-lg bg-[#0A4D8C] text-white font-bold hover:bg-[#083d70] transition-colors">
                Download Report
              </button>
            )}
          </div>
        </PageCard>
      ))}
    </div>
  </ModulePageLayout>
);

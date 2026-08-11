import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../../config';
import { ModulePageLayout, PageCard, EmptyState, SkeletonRow } from '../../components/ModulePageLayout';
import { FileHeart, Download, RefreshCw } from 'lucide-react';
import { REPORT_BASE_URL } from '../../config';

export const PatientRecordsPage: React.FC = () => {
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('hms_token');
      // Patient's medical records are completed appointments with diagnosis or prescription
      const res = await axios.get(`${API_BASE_URL}/patient/appointments`, { headers: { Authorization: `Bearer ${token}` } });
      const completed = res.data.filter((a: any) => a.status === 'COMPLETED' || a.diagnosis || a.prescription);
      setRecords(completed);
    } catch { } finally { setLoading(false); }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Patient Portal', path: '/patient/dashboard' }, { label: 'Medical Records' }]}
      title="Medical Records"
      subtitle="Your consultation history, diagnoses and prescriptions"
      actions={[{ label: 'Refresh', icon: <RefreshCw size={14} />, onClick: fetchData, variant: 'secondary' }]}
    >
      <div className="flex flex-col gap-4">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-100 p-5 animate-pulse h-32" />
          ))
        ) : records.length === 0 ? (
          <PageCard>
            <EmptyState message="No medical records yet" icon={<FileHeart size={36} className="text-slate-200" />} />
          </PageCard>
        ) : (
          records.map(r => (
            <PageCard key={r.id}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-bold text-slate-800 text-sm">{r.diagnosis || 'Consultation Visit'}</p>
                  <p className="text-xs text-slate-400 mt-0.5">Dr. {r.doctor?.fullName} · {r.appointmentDate}</p>
                </div>
                <button
                  onClick={() => window.open(`${REPORT_BASE_URL}/prescription/${r.id}`, '_blank')}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#0891B2] text-white text-xs font-bold hover:bg-[#0e7490] transition-colors"
                >
                  <Download size={12} /> Download Rx
                </button>
              </div>
              {r.prescription && (
                <div className="bg-slate-50 rounded-xl p-3 text-xs font-mono text-slate-600 whitespace-pre-wrap">
                  {r.prescription}
                </div>
              )}
            </PageCard>
          ))
        )}
      </div>
    </ModulePageLayout>
  );
};

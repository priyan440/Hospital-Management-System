import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL, REPORT_BASE_URL } from '../../config';
import { ModulePageLayout, PageCard, StatusBadge, SkeletonRow, EmptyState } from '../../components/ModulePageLayout';
import { FlaskConical, Download, RefreshCw } from 'lucide-react';

export const PatientLabReportsPage: React.FC = () => {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('hms_token');
      const res = await axios.get(`${API_BASE_URL}/patient/lab-requests`, { headers: { Authorization: `Bearer ${token}` } });
      setReports(res.data);
    } catch { } finally { setLoading(false); }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Patient Portal', path: '/patient/dashboard' }, { label: 'Lab Reports' }]}
      title="Laboratory Reports"
      subtitle="View your diagnostic test results and download reports"
      actions={[{ label: 'Refresh', icon: <RefreshCw size={14} />, onClick: fetchData, variant: 'secondary' }]}
    >
      <div className="flex flex-col gap-4">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-100 p-5 animate-pulse h-24" />
          ))
        ) : reports.length === 0 ? (
          <PageCard>
            <EmptyState message="No lab reports available" icon={<FlaskConical size={36} className="text-slate-200" />} />
          </PageCard>
        ) : (
          reports.map(r => (
            <PageCard key={r.id}>
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="font-bold text-slate-800">{r.testName}</p>
                  <p className="text-xs text-slate-400 mt-0.5">LAB-{r.id} · {r.requestedDate?.split('T')[0]}</p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={r.status || 'PENDING'} />
                  {r.status === 'COMPLETED' && (
                    <button
                      onClick={() => window.open(`${REPORT_BASE_URL}/lab/${r.id}`, '_blank')}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#0891B2] text-white text-xs font-bold hover:bg-[#06738D] transition-colors"
                    >
                      <Download size={12} /> Download
                    </button>
                  )}
                </div>
              </div>
              {r.resultValue && (
                <div className="bg-slate-50 rounded-xl p-3 text-xs font-mono text-slate-600 whitespace-pre-wrap">
                  {r.resultValue}
                </div>
              )}
              {r.interpretation && (
                <p className="text-xs text-slate-500 mt-2 italic">{r.interpretation}</p>
              )}
            </PageCard>
          ))
        )}
      </div>
    </ModulePageLayout>
  );
};

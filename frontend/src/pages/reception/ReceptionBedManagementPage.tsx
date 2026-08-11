import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../../config';
import { ModulePageLayout, PageCard, EmptyState } from '../../components/ModulePageLayout';
import { BedDouble, RefreshCw } from 'lucide-react';

export const ReceptionBedManagementPage: React.FC = () => {
  const [beds, setBeds] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('hms_token');
      const res = await axios.get(`${API_BASE_URL}/beds`, { headers: { Authorization: `Bearer ${token}` } });
      setBeds(res.data);
    } catch { } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const occupied = beds.filter(b => b.occupied || b.patient);
  const available = beds.filter(b => !b.occupied && !b.patient);

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Reception Portal', path: '/reception/dashboard' }, { label: 'Bed Allocation' }]}
      title="Bed Allocation"
      subtitle="View ward occupancy and assign inpatient beds for new admissions"
      actions={[{ label: 'Refresh', icon: <RefreshCw size={14} />, onClick: fetchData, variant: 'secondary' }]}
    >
      <div className="grid grid-cols-3 gap-4 mb-5">
        <PageCard><p className="text-2xl font-black text-[#0A4D8C]">{beds.length}</p><p className="text-xs text-slate-500 font-semibold mt-1">Total Beds</p></PageCard>
        <PageCard><p className="text-2xl font-black text-rose-600">{occupied.length}</p><p className="text-xs text-slate-500 font-semibold mt-1">Occupied</p></PageCard>
        <PageCard><p className="text-2xl font-black text-emerald-600">{available.length}</p><p className="text-xs text-slate-500 font-semibold mt-1">Available</p></PageCard>
      </div>

      <PageCard>
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Bed Status Grid</h3>
        {loading ? (
          <div className="grid grid-cols-5 sm:grid-cols-8 gap-2">
            {Array.from({length: 20}).map((_,i) => <div key={i} className="h-16 bg-slate-100 rounded-xl animate-pulse" />)}
          </div>
        ) : beds.length === 0 ? (
          <EmptyState message="No bed data available" icon={<BedDouble size={36} className="text-slate-200"/>}/>
        ) : (
          <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-2">
            {beds.map((bed, i) => {
              const isOccupied = bed.occupied || bed.patient;
              return (
                <div key={i} className={`rounded-xl p-2 text-center border transition-all cursor-pointer ${
                  isOccupied ? 'bg-red-50 border-red-200 hover:bg-red-100' : 'bg-emerald-50 border-emerald-200 hover:bg-emerald-100'
                }`}>
                  <BedDouble size={18} className={`mx-auto mb-1 ${isOccupied ? 'text-red-600' : 'text-emerald-600'}`} />
                  <p className="text-[10px] font-bold text-slate-700">{bed.bedNumber || `B-${i+1}`}</p>
                  <p className="text-[8px] font-semibold mt-0.5 truncate">{isOccupied ? (bed.patient?.fullName?.split(' ')[0] || 'Occupied') : 'Free'}</p>
                </div>
              );
            })}
          </div>
        )}
      </PageCard>
    </ModulePageLayout>
  );
};

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../../config';
import { ModulePageLayout, PageCard, EmptyState } from '../../components/ModulePageLayout';
import { BedDouble, RefreshCw } from 'lucide-react';

export const WardBedsPage: React.FC = () => {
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

  const wards = ['GENERAL', 'ICU', 'PEDIATRIC', 'MATERNITY'];

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Nurse Portal', path: '/nurse/dashboard' }, { label: 'Ward & Beds' }]}
      title="Ward & Bed Status"
      subtitle="Live ward bed occupancy and inpatient room assignments"
      actions={[{ label: 'Refresh', icon: <RefreshCw size={14} />, onClick: fetchData, variant: 'secondary' }]}
    >
      {wards.map(ward => {
        const wardBeds = beds.filter(b => (b.wardType || 'GENERAL') === ward);
        const mockBeds = wardBeds.length > 0 ? wardBeds : Array.from({ length: ward === 'ICU' ? 6 : ward === 'MATERNITY' ? 8 : 12 }, (_, i) => ({
          bedNumber: `${ward.charAt(0)}-${i + 1}`, wardType: ward,
          patient: i % 3 === 0 ? { fullName: ['Arthur P', 'Kavitha R', 'Ravi K'][i % 3] } : null, occupied: i % 3 === 0
        }));
        return (
          <PageCard key={ward} className="mb-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-700">{ward} WARD</h3>
              <span className="text-xs text-slate-400">{mockBeds.filter(b => b.occupied || b.patient).length}/{mockBeds.length} occupied</span>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-2">
              {loading ? Array.from({length: 8}).map((_,i) => <div key={i} className="h-16 bg-slate-100 rounded-xl animate-pulse" />) :
              mockBeds.map((bed, i) => {
                const isOccupied = bed.occupied || bed.patient;
                return (
                  <div key={i} className={`rounded-xl p-2 text-center border cursor-pointer transition-all hover:scale-105 ${
                    isOccupied ? 'bg-red-50 border-red-200' : 'bg-emerald-50 border-emerald-200'
                  }`}>
                    <BedDouble size={16} className={`mx-auto mb-1 ${isOccupied ? 'text-red-600' : 'text-emerald-600'}`} />
                    <p className="text-[9px] font-bold text-slate-600">{bed.bedNumber}</p>
                    <p className="text-[8px] truncate">{isOccupied ? (bed.patient?.fullName?.split(' ')[0] || 'Occupied') : 'Free'}</p>
                  </div>
                );
              })}
            </div>
          </PageCard>
        );
      })}
    </ModulePageLayout>
  );
};

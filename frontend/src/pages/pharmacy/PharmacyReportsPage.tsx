import React from 'react';
import { ModulePageLayout, PageCard } from '../../components/ModulePageLayout';
import { BarChart3 } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, AreaChart, Area } from 'recharts';

const salesData = [
  { day: 'Mon', sales: 18000, items: 85 }, { day: 'Tue', sales: 24000, items: 112 },
  { day: 'Wed', sales: 16000, items: 78 }, { day: 'Thu', sales: 28000, items: 130 },
  { day: 'Fri', sales: 22000, items: 105 }, { day: 'Sat', sales: 14000, items: 62 },
];

export const PharmacyReportsPage: React.FC = () => (
  <ModulePageLayout
    breadcrumbs={[{ label: 'Pharmacy Portal', path: '/pharmacy/dashboard' }, { label: 'Pharmacy Reports' }]}
    title="Pharmacy Reports"
    subtitle="Daily sales, low stock alerts and pharmacy analytics"
  >
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      {[
        { label: 'Weekly Sales', value: '₹ 1,22,000', color: '#DC2626' },
        { label: 'Items Dispensed', value: '572', color: '#D97706' },
        { label: 'Low Stock Items', value: '4', color: '#7C3AED' },
        { label: 'Near Expiry (30 days)', value: '7', color: '#059669' },
      ].map((k,i) => (
        <PageCard key={i}>
          <p className="text-2xl font-black" style={{ color: k.color }}>{k.value}</p>
          <p className="text-xs text-slate-400 font-medium mt-0.5">{k.label}</p>
        </PageCard>
      ))}
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <PageCard>
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Daily Sales Revenue (₹)</h3>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={salesData}>
            <defs>
              <linearGradient id="sales" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#DC2626" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#DC2626" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="day" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip />
            <Area type="monotone" dataKey="sales" stroke="#DC2626" fill="url(#sales)" strokeWidth={2} name="Sales ₹" />
          </AreaChart>
        </ResponsiveContainer>
      </PageCard>

      <PageCard>
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Items Dispensed per Day</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={salesData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="day" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip />
            <Bar dataKey="items" fill="#D97706" radius={[6,6,0,0]} name="Items" />
          </BarChart>
        </ResponsiveContainer>
      </PageCard>
    </div>

    <PageCard>
      <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Top 5 Dispensed Medicines (This Week)</h3>
      <div className="flex flex-col gap-2">
        {[
          { name: 'Paracetamol 650mg', count: 142, percent: 95 },
          { name: 'Amoxicillin 500mg', count: 98, percent: 66 },
          { name: 'Metformin 500mg', count: 87, percent: 58 },
          { name: 'Amlodipine 5mg', count: 74, percent: 50 },
          { name: 'Omeprazole 20mg', count: 65, percent: 44 },
        ].map((m, i) => (
          <div key={i} className="flex items-center gap-3">
            <span className="text-xs text-slate-400 font-bold w-4">{i+1}</span>
            <div className="flex-1">
              <div className="flex justify-between mb-1">
                <span className="text-xs font-semibold text-slate-700">{m.name}</span>
                <span className="text-xs text-slate-400">{m.count} units</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-[#DC2626] rounded-full" style={{ width: `${m.percent}%` }} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </PageCard>
  </ModulePageLayout>
);

import React from 'react';
import { ModulePageLayout, PageCard } from '../../components/ModulePageLayout';
import { BarChart3 } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, AreaChart, Area } from 'recharts';

const weeklyData = [
  { day: 'Mon', appointments: 32, revenue: 28000, registrations: 6 },
  { day: 'Tue', appointments: 40, revenue: 35000, registrations: 8 },
  { day: 'Wed', appointments: 28, revenue: 22000, registrations: 4 },
  { day: 'Thu', appointments: 45, revenue: 42000, registrations: 10 },
  { day: 'Fri', appointments: 38, revenue: 31000, registrations: 7 },
  { day: 'Sat', appointments: 20, revenue: 18000, registrations: 3 },
];

export const ReceptionReportsPage: React.FC = () => (
  <ModulePageLayout
    breadcrumbs={[{ label: 'Reception Portal', path: '/reception/dashboard' }, { label: 'Daily Reports' }]}
    title="Reception Reports"
    subtitle="Daily registration, revenue and appointment statistics"
  >
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      {[
        { label: 'Total Appointments (Week)', value: '203', color: '#7C3AED' },
        { label: 'New Patients (Week)', value: '38', color: '#059669' },
        { label: 'Revenue Collected', value: '₹ 1,76,000', color: '#D97706' },
        { label: 'Pending Payments', value: '₹ 24,500', color: '#DC2626' },
      ].map((k, i) => (
        <PageCard key={i}>
          <p className="text-2xl font-black" style={{ color: k.color }}>{k.value}</p>
          <p className="text-xs text-slate-400 font-medium mt-0.5">{k.label}</p>
        </PageCard>
      ))}
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <PageCard>
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Appointments per Day</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={weeklyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="day" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip />
            <Bar dataKey="appointments" fill="#7C3AED" radius={[6,6,0,0]} name="Appointments" />
          </BarChart>
        </ResponsiveContainer>
      </PageCard>

      <PageCard>
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Daily Revenue (₹)</h3>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={weeklyData}>
            <defs>
              <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#D97706" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#D97706" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="day" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip />
            <Area type="monotone" dataKey="revenue" stroke="#D97706" fill="url(#rev)" strokeWidth={2} name="Revenue ₹" />
          </AreaChart>
        </ResponsiveContainer>
      </PageCard>
    </div>
  </ModulePageLayout>
);

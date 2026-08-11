import React from 'react';
import { ModulePageLayout, PageCard } from '../../components/ModulePageLayout';
import { BarChart3 } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, Legend, BarChart, Bar } from 'recharts';

const volumeData = [
  { day: 'Mon', total: 28, completed: 26, emergency: 2 },
  { day: 'Tue', total: 34, completed: 32, emergency: 2 },
  { day: 'Wed', total: 40, completed: 38, emergency: 4 },
  { day: 'Thu', total: 32, completed: 30, emergency: 1 },
  { day: 'Fri', total: 45, completed: 42, emergency: 3 },
  { day: 'Sat', total: 30, completed: 28, emergency: 2 },
];

const diagnosisData = [
  { name: 'URTI', value: 35, color: '#0A4D8C' },
  { name: 'Hypertension', value: 25, color: '#00A6B4' },
  { name: 'Diabetes T2', value: 20, color: '#3B82F6' },
  { name: 'Bronchitis', value: 12, color: '#F59E0B' },
  { name: 'Others', value: 8, color: '#10B981' },
];

export const DoctorReportsPage: React.FC = () => (
  <ModulePageLayout
    breadcrumbs={[{ label: 'Doctor Portal', path: '/doctor/dashboard' }, { label: 'Reports & Analytics' }]}
    title="Reports & Analytics"
    subtitle="Consultation volume, diagnosis trends and performance metrics"
  >
    {/* KPI Summary */}
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      {[
        { label: 'Total Consultations (Week)', value: '209', trend: '+12%' },
        { label: 'Avg. Consultation Time', value: '18 min', trend: '-2 min' },
        { label: 'Patient Satisfaction', value: '96%', trend: '+1%' },
        { label: 'Prescriptions Issued', value: '187', trend: '+8%' },
      ].map((k, i) => (
        <PageCard key={i}>
          <p className="text-2xl font-black text-slate-800">{k.value}</p>
          <p className="text-xs text-slate-400 font-medium mt-0.5">{k.label}</p>
          <p className="text-[10px] text-emerald-600 font-bold mt-1">{k.trend} vs last week</p>
        </PageCard>
      ))}
    </div>

    {/* Charts */}
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <PageCard>
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Consultation Volume (This Week)</h3>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={volumeData}>
            <defs>
              <linearGradient id="total" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0A4D8C" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#0A4D8C" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="day" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip />
            <Area type="monotone" dataKey="total" stroke="#0A4D8C" fill="url(#total)" strokeWidth={2} name="Total" />
            <Area type="monotone" dataKey="completed" stroke="#10B981" fill="none" strokeWidth={2} name="Completed" />
          </AreaChart>
        </ResponsiveContainer>
      </PageCard>

      <PageCard>
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Top Diagnoses Distribution</h3>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie data={diagnosisData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${((percent || 0)*100).toFixed(0)}%`} labelLine={false} fontSize={9}>
              {diagnosisData.map((d, i) => <Cell key={i} fill={d.color} />)}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </PageCard>
    </div>

    {/* Monthly bar chart */}
    <PageCard>
      <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Monthly Appointments Overview</h3>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={[
          { month: 'Apr', count: 185 }, { month: 'May', count: 210 },
          { month: 'Jun', count: 198 }, { month: 'Jul', count: 237 },
        ]}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis dataKey="month" tick={{ fontSize: 10 }} />
          <YAxis tick={{ fontSize: 10 }} />
          <Tooltip />
          <Bar dataKey="count" fill="#0A4D8C" radius={[6, 6, 0, 0]} name="Consultations" />
        </BarChart>
      </ResponsiveContainer>
    </PageCard>
  </ModulePageLayout>
);

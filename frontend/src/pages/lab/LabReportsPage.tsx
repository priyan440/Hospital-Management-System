import React from 'react';
import { ModulePageLayout, PageCard } from '../../components/ModulePageLayout';
import { BarChart3 } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell } from 'recharts';

const weekData = [
  { day: 'Mon', total: 42, completed: 40 }, { day: 'Tue', total: 55, completed: 53 },
  { day: 'Wed', total: 38, completed: 36 }, { day: 'Thu', total: 61, completed: 58 },
  { day: 'Fri', total: 49, completed: 47 }, { day: 'Sat', total: 30, completed: 28 },
];
const testTypes = [
  { name: 'Haematology', value: 35, color: '#0A4D8C' }, { name: 'Biochemistry', value: 28, color: '#D97706' },
  { name: 'Microbiology', value: 15, color: '#059669' }, { name: 'Radiology', value: 12, color: '#7C3AED' },
  { name: 'Other', value: 10, color: '#6B7280' }
];

export const LabReportsPage: React.FC = () => (
  <ModulePageLayout
    breadcrumbs={[{ label: 'Laboratory Portal', path: '/lab/dashboard' }, { label: 'Lab Analytics' }]}
    title="Laboratory Analytics"
    subtitle="Diagnostic volume statistics, turnaround time and performance reports"
  >
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      {[
        { label: 'Tests Completed (Week)', value: '262', color: '#059669' },
        { label: 'Avg. Turnaround Time', value: '2.4 hrs', color: '#0A4D8C' },
        { label: 'Critical Values Reported', value: '4', color: '#DC2626' },
        { label: 'Pending Reports', value: '8', color: '#D97706' },
      ].map((k,i) => (
        <PageCard key={i}>
          <p className="text-2xl font-black" style={{ color: k.color }}>{k.value}</p>
          <p className="text-xs text-slate-400 font-medium mt-0.5">{k.label}</p>
        </PageCard>
      ))}
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <PageCard>
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Test Volume (This Week)</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={weekData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="day" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip />
            <Bar dataKey="total" fill="#D97706" radius={[6,6,0,0]} name="Total" />
            <Bar dataKey="completed" fill="#059669" radius={[6,6,0,0]} name="Completed" />
          </BarChart>
        </ResponsiveContainer>
      </PageCard>

      <PageCard>
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Test Type Distribution</h3>
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie data={testTypes} cx="50%" cy="50%" outerRadius={75} dataKey="value"
              label={({ name, percent }) => `${name} ${((percent || 0)*100).toFixed(0)}%`} labelLine={false} fontSize={9}>
              {testTypes.map((d,i) => <Cell key={i} fill={d.color} />)}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </PageCard>
    </div>
  </ModulePageLayout>
);

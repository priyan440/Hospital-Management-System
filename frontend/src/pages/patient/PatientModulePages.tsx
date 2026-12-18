import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL, REPORT_BASE_URL } from '../../config';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { DataTable, StatusBadge, EnterpriseModal, type ColumnDef } from '../../components/EnterpriseUI';
import { RazorpayCheckoutModal } from '../../components/RazorpayCheckoutModal';
import {
  Calendar, Clock, Download, XCircle, RefreshCw, CreditCard, Stethoscope,
  Pill, Activity, ShieldAlert, Users, Bell, MessageSquareHeart, PhoneCall,
  MapPin, ShieldCheck, UserSquare2, Plus, Trash2, CheckCircle2
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

const authHeader = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

/* ── 1. MY APPOINTMENTS (Cancel, Reschedule, Pay, Token & PDF) ── */
export const MyAppointmentsPage: React.FC = () => {
  const { showNotification } = useNotification();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [cancelTarget, setCancelTarget] = useState<any>(null);
  const [cancelReason, setCancelReason] = useState('Schedule conflict');

  const [reschedTarget, setReschedTarget] = useState<any>(null);
  const [newDate, setNewDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [slots, setSlots] = useState<{ timeSlot: string; available: boolean }[]>([]);
  const [newSlot, setNewSlot] = useState('');

  const [payAppId, setPayAppId] = useState<number | null>(null);

  const fetchApps = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/patient/appointments`, { headers: authHeader() });
      setAppointments(res.data || []);
    } catch {
      showNotification('Failed to load appointments', 'error');
    } finally {
      setLoading(false);
    }
  }, [showNotification]);

  useEffect(() => { fetchApps(); }, [fetchApps]);

  useEffect(() => {
    if (!reschedTarget || !newDate) return;
    axios.get(`${API_BASE_URL}/doctors/${reschedTarget.doctor?.hospitalId}/slots?date=${newDate}`, { headers: authHeader() })
      .then(res => { setSlots(res.data || []); setNewSlot(''); })
      .catch(() => setSlots([]));
  }, [reschedTarget, newDate]);

  const handleCancel = async () => {
    if (!cancelTarget) return;
    try {
      await axios.post(`${API_BASE_URL}/patient/appointments/${cancelTarget.id}/cancel`, { reason: cancelReason }, { headers: authHeader() });
      showNotification('Appointment cancelled. Refund initiated if applicable.', 'success');
      setCancelTarget(null);
      fetchApps();
    } catch (err: any) {
      showNotification(err.response?.data?.message || 'Unable to cancel', 'error');
    }
  };

  const handleReschedule = async () => {
    if (!reschedTarget || !newDate || !newSlot) return;
    try {
      await axios.put(`${API_BASE_URL}/patient/appointments/${reschedTarget.id}/reschedule`, { appointmentDate: newDate, timeSlot: newSlot }, { headers: authHeader() });
      showNotification('Appointment rescheduled successfully.', 'success');
      setReschedTarget(null);
      fetchApps();
    } catch (err: any) {
      showNotification(err.response?.data?.message || 'Unable to reschedule', 'error');
    }
  };

  const cols: ColumnDef<any>[] = [
    { key: 'tokenNumber', header: 'Token', sortable: true, render: r => <span className="font-mono font-bold text-[#0B3B69]">{r.tokenNumber}</span> },
    { key: 'doctor', header: 'Doctor', render: r => (
      <div>
        <p className="font-semibold text-slate-900">Dr. {r.doctor?.fullName}</p>
        <p className="text-[11px] text-slate-500">{r.doctor?.specialization || r.department || 'General'}</p>
      </div>
    )},
    { key: 'appointmentDate', header: 'Date & Time', sortable: true, render: r => <span>{r.appointmentDate} • {r.timeSlot}</span> },
    { key: 'status', header: 'Status', render: r => <StatusBadge status={r.status} /> },
    { key: 'paymentStatus', header: 'Payment', render: r => <StatusBadge status={r.paymentStatus || 'UNPAID'} /> },
    { key: 'actions', header: 'Actions', render: r => {
      const active = !['COMPLETED', 'CANCELLED', 'REJECTED'].includes((r.status || '').toUpperCase());
      return (
        <div className="flex items-center gap-1.5 flex-wrap">
          {active && r.paymentStatus !== 'PAID' && (
            <button onClick={() => setPayAppId(r.id)} className="px-2.5 py-1 bg-[#0B3B69] text-white text-[11px] font-semibold rounded hover:bg-[#082d52] inline-flex items-center gap-1">
              <CreditCard size={12} /> Pay
            </button>
          )}
          {active && (
            <>
              <button onClick={() => { setReschedTarget(r); setNewDate(r.appointmentDate); }} className="px-2.5 py-1 bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11px] font-semibold rounded hover:bg-indigo-100 inline-flex items-center gap-1">
                <RefreshCw size={12} /> Reschedule
              </button>
              <button onClick={() => setCancelTarget(r)} className="px-2.5 py-1 bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-semibold rounded hover:bg-rose-100 inline-flex items-center gap-1">
                <XCircle size={12} /> Cancel
              </button>
            </>
          )}
          <a href={`${REPORT_BASE_URL}/appointment/${r.id}`} target="_blank" rel="noreferrer" className="p-1.5 border border-slate-200 rounded text-slate-600 hover:bg-slate-50" title="Download Confirmation PDF">
            <Download size={13} />
          </a>
        </div>
      );
    }},
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">My Appointments</h2>
          <p className="text-xs text-slate-500 mt-0.5">Manage upcoming consultations, reschedule slots, cancel bookings, or download tokens</p>
        </div>
        <button onClick={() => navigate('/patient/appointments')} className="px-3.5 py-2 bg-[#0B3B69] text-white text-xs font-semibold rounded-lg hover:bg-[#082d52] inline-flex items-center gap-1.5">
          <Plus size={14} /> Book New
        </button>
      </div>

      <DataTable
        data={appointments}
        columns={cols}
        loading={loading}
        searchPlaceholder="Search token or doctor..."
        searchFilter={(r, q) => (r.tokenNumber || '').toLowerCase().includes(q) || (r.doctor?.fullName || '').toLowerCase().includes(q)}
      />

      <EnterpriseModal open={!!cancelTarget} onClose={() => setCancelTarget(null)} title="Cancel Appointment" subtitle={`Token ${cancelTarget?.tokenNumber}`}>
        <div className="space-y-4 text-sm">
          <p className="text-xs text-slate-600">If you have already paid online, cancelling will automatically initiate a refund and release the slot.</p>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Cancellation Reason</label>
            <select value={cancelReason} onChange={e => setCancelReason(e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white">
              <option>Schedule conflict</option>
              <option>Feeling better</option>
              <option>Booked wrong doctor/department</option>
              <option>Travel / Emergency</option>
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button onClick={() => setCancelTarget(null)} className="px-4 py-2 bg-slate-100 rounded-lg text-xs font-semibold">Keep</button>
            <button onClick={handleCancel} className="px-4 py-2 bg-rose-600 text-white rounded-lg text-xs font-semibold hover:bg-rose-700">Confirm Cancellation</button>
          </div>
        </div>
      </EnterpriseModal>

      <EnterpriseModal open={!!reschedTarget} onClose={() => setReschedTarget(null)} title="Reschedule Appointment" subtitle={`Dr. ${reschedTarget?.doctor?.fullName}`}>
        <div className="space-y-4 text-sm">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">New Date</label>
            <input type="date" value={newDate} min={new Date().toISOString().split('T')[0]} onChange={e => setNewDate(e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Available Time Slots</label>
            <div className="grid grid-cols-3 gap-2">
              {slots.map(s => (
                <button
                  key={s.timeSlot}
                  disabled={!s.available}
                  onClick={() => setNewSlot(s.timeSlot)}
                  className={`py-2 rounded-lg text-xs font-semibold border ${
                    !s.available ? 'bg-slate-100 text-slate-400 line-through' : newSlot === s.timeSlot ? 'bg-[#0B3B69] text-white border-[#0B3B69]' : 'bg-white border-slate-200'
                  }`}
                >
                  {s.timeSlot}
                </button>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button onClick={() => setReschedTarget(null)} className="px-4 py-2 bg-slate-100 rounded-lg text-xs font-semibold">Cancel</button>
            <button disabled={!newSlot} onClick={handleReschedule} className="px-4 py-2 bg-[#0B3B69] text-white rounded-lg text-xs font-semibold disabled:opacity-50">Confirm Reschedule</button>
          </div>
        </div>
      </EnterpriseModal>

      <RazorpayCheckoutModal open={payAppId !== null} onClose={() => setPayAppId(null)} appointmentId={payAppId || undefined} paymentType="CONSULTATION" onSuccess={fetchApps} />
    </div>
  );
};

/* ── 2. DOCTOR DIRECTORY ── */
export const MyDoctorsPage: React.FC = () => {
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState<any[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    axios.get(`${API_BASE_URL}/doctors`, { headers: authHeader() }).then(r => setDoctors(r.data || []));
  }, []);

  const filtered = doctors.filter(d =>
    `${d.fullName} ${d.specialization} ${d.department}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Doctor Directory</h2>
          <p className="text-xs text-slate-500 mt-0.5">Browse SP Hospitals specialists, availability, and consultation fees</p>
        </div>
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by name or specialization..."
          className="px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg w-full sm:w-72"
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(doc => (
          <div key={doc.hospitalId} className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-start justify-between">
                <div className="w-10 h-10 rounded-lg bg-[#0B3B69]/10 text-[#0B3B69] flex items-center justify-center">
                  <Stethoscope size={18} />
                </div>
                <StatusBadge status={doc.statusAvailability || 'Available'} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Dr. {doc.fullName}</h3>
                <p className="text-xs font-semibold text-teal-700">{doc.specialization || 'General Medicine'}</p>
                <p className="text-xs text-slate-500 mt-1">{doc.qualification || 'MBBS, MD'} • {doc.experience || '10 Years'}</p>
              </div>
              <div className="text-xs text-slate-600 pt-2 border-t border-slate-100 space-y-1">
                <div className="flex justify-between"><span>Hours</span><span className="font-medium">{doc.availableTime || '09:00 AM - 05:00 PM'}</span></div>
                <div className="flex justify-between"><span>Consultation Fee</span><span className="font-bold text-[#0B3B69]">₹{doc.consultationFee || 500}</span></div>
              </div>
            </div>
            <button onClick={() => navigate('/patient/appointments')} className="w-full py-2 bg-[#0B3B69] text-white text-xs font-semibold rounded-lg hover:bg-[#082d52]">
              Book Appointment
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ── 3. PRESCRIPTIONS ── */
export const PrescriptionsPage: React.FC = () => {
  const [apps, setApps] = useState<any[]>([]);
  useEffect(() => {
    axios.get(`${API_BASE_URL}/patient/appointments`, { headers: authHeader() })
      .then(r => setApps((r.data || []).filter((a: any) => a.prescription && a.prescription.trim().length > 0)));
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Prescriptions</h2>
        <p className="text-xs text-slate-500 mt-0.5">Active and historical prescriptions with PDF downloads</p>
      </div>
      {apps.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-sm text-slate-400">No prescriptions recorded yet.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {apps.map(a => (
            <div key={a.id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-bold text-slate-900">Dr. {a.doctor?.fullName}</p>
                  <p className="text-xs text-slate-500">{a.appointmentDate} • Token {a.tokenNumber}</p>
                </div>
                <a href={`${REPORT_BASE_URL}/prescription/${a.id}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#0B3B69] text-white text-xs font-semibold rounded-lg">
                  <Download size={13} /> PDF
                </a>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-xs text-slate-700 whitespace-pre-line">
                {a.prescription}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* ── 4. MEDICINE REMINDERS (DB-Backed) ── */
export const MedicineReminderPage: React.FC = () => {
  const { showNotification } = useNotification();
  const [list, setList] = useState<any[]>([]);
  const [form, setForm] = useState({ medicineName: '', dosage: '1 Tablet', frequency: 'Twice Daily', reminderTime: '08:00 AM' });

  const load = () => axios.get(`${API_BASE_URL}/patient/reminders`, { headers: authHeader() }).then(r => setList(r.data || []));
  useEffect(() => { load(); }, []);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    await axios.post(`${API_BASE_URL}/patient/reminders`, form, { headers: authHeader() });
    setForm({ medicineName: '', dosage: '1 Tablet', frequency: 'Twice Daily', reminderTime: '08:00 AM' });
    showNotification('Medicine reminder saved', 'success');
    load();
  };

  const toggle = async (id: number) => {
    await axios.put(`${API_BASE_URL}/patient/reminders/${id}/toggle`, {}, { headers: authHeader() });
    load();
  };

  const remove = async (id: number) => {
    await axios.delete(`${API_BASE_URL}/patient/reminders/${id}`, { headers: authHeader() });
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Medicine Reminders</h2>
        <p className="text-xs text-slate-500 mt-0.5">Manage your daily medication schedule</p>
      </div>
      <form onSubmit={add} className="bg-white rounded-xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-600 mb-1">Medicine Name</label>
          <input required value={form.medicineName} onChange={e => setForm({ ...form, medicineName: e.target.value })} placeholder="e.g. Metformin 500mg" className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Dosage</label>
          <input value={form.dosage} onChange={e => setForm({ ...form, dosage: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Time</label>
          <input value={form.reminderTime} onChange={e => setForm({ ...form, reminderTime: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
        </div>
        <button type="submit" className="py-2 px-4 bg-[#0B3B69] text-white text-xs font-semibold rounded-lg hover:bg-[#082d52]">Add Reminder</button>
      </form>
      <div className="space-y-2.5">
        {list.map(r => (
          <div key={r.id} className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center"><Pill size={16} /></div>
              <div>
                <p className="text-sm font-bold text-slate-900">{r.medicineName} <span className="text-xs font-normal text-slate-500">({r.dosage})</span></p>
                <p className="text-xs text-slate-500">{r.frequency} • {r.reminderTime}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => toggle(r.id)} className={`px-3 py-1 rounded-full text-xs font-semibold ${r.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                {r.active ? 'Active' : 'Paused'}
              </button>
              <button onClick={() => remove(r.id)} className="p-1.5 text-slate-400 hover:text-rose-600"><Trash2 size={15} /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ── 5. HEALTH & BMI ANALYTICS (DB-Backed) ── */
export const HealthDashboardPage: React.FC = () => {
  const { showNotification } = useNotification();
  const [metrics, setMetrics] = useState<any[]>([]);
  const [form, setForm] = useState({ weightKg: '70', heightCm: '172', bloodPressure: '120/80', bloodSugar: '95', heartRate: '72' });

  const load = () => axios.get(`${API_BASE_URL}/patient/health-metrics`, { headers: authHeader() }).then(r => setMetrics(r.data || []));
  useEffect(() => { load(); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await axios.post(`${API_BASE_URL}/patient/health-metrics`, {
      ...form,
      weightKg: Number(form.weightKg),
      heightCm: Number(form.heightCm),
      bloodSugar: Number(form.bloodSugar),
      heartRate: Number(form.heartRate),
      recordedDate: new Date().toISOString().split('T')[0],
    }, { headers: authHeader() });
    showNotification('Health metric recorded', 'success');
    load();
  };

  const latest = metrics[0];
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Health & BMI Analytics</h2>
        <p className="text-xs text-slate-500 mt-0.5">Track your BMI, blood pressure, blood sugar, and heart rate over time</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={submit} className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900">Log New Measurement</h3>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div><label className="text-xs font-semibold text-slate-600">Weight (kg)</label><input type="number" step="0.1" value={form.weightKg} onChange={e => setForm({ ...form, weightKg: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg mt-1" /></div>
            <div><label className="text-xs font-semibold text-slate-600">Height (cm)</label><input type="number" value={form.heightCm} onChange={e => setForm({ ...form, heightCm: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg mt-1" /></div>
            <div><label className="text-xs font-semibold text-slate-600">BP (mmHg)</label><input value={form.bloodPressure} onChange={e => setForm({ ...form, bloodPressure: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg mt-1" /></div>
            <div><label className="text-xs font-semibold text-slate-600">Blood Sugar</label><input type="number" value={form.bloodSugar} onChange={e => setForm({ ...form, bloodSugar: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg mt-1" /></div>
          </div>
          <button type="submit" className="w-full py-2.5 bg-[#0B3B69] text-white text-xs font-semibold rounded-lg">Calculate BMI & Save</button>
          {latest && (
            <div className="p-3 bg-teal-50 border border-teal-200 rounded-lg text-xs text-teal-900">
              Latest BMI: <strong className="text-sm">{latest.bmi}</strong> ({latest.bmi < 18.5 ? 'Underweight' : latest.bmi < 25 ? 'Normal' : latest.bmi < 30 ? 'Overweight' : 'Obese'})
            </div>
          )}
        </form>
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5">
          <h3 className="text-sm font-bold text-slate-900 mb-4">BMI & Weight Trend</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={[...metrics].reverse()}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="recordedDate" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="bmi" stroke="#0B3B69" fill="#0B3B69" fillOpacity={0.12} name="BMI" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ── 6. FAMILY & INSURANCE (DB-Backed) ── */
export const FamilyMembersPage: React.FC = () => {
  const { showNotification } = useNotification();
  const [members, setMembers] = useState<any[]>([]);
  const [form, setForm] = useState({ fullName: '', relationship: 'Spouse', age: '30', gender: 'Female', bloodGroup: 'O+', phone: '' });

  const load = () => axios.get(`${API_BASE_URL}/patient/family`, { headers: authHeader() }).then(r => setMembers(r.data || []));
  useEffect(() => { load(); }, []);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    await axios.post(`${API_BASE_URL}/patient/family`, { ...form, age: Number(form.age) }, { headers: authHeader() });
    setForm({ fullName: '', relationship: 'Spouse', age: '30', gender: 'Female', bloodGroup: 'O+', phone: '' });
    showNotification('Family member added', 'success');
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Family Member Profiles</h2>
        <p className="text-xs text-slate-500 mt-0.5">Manage dependent family members linked to your SP Hospitals account</p>
      </div>
      <form onSubmit={add} className="bg-white rounded-xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
        <div className="sm:col-span-2"><label className="text-xs font-semibold text-slate-600">Full Name</label><input required value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg mt-1" /></div>
        <div><label className="text-xs font-semibold text-slate-600">Relationship</label><select value={form.relationship} onChange={e => setForm({ ...form, relationship: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg mt-1 bg-white"><option>Spouse</option><option>Child</option><option>Parent</option><option>Sibling</option></select></div>
        <div><label className="text-xs font-semibold text-slate-600">Blood Group</label><input value={form.bloodGroup} onChange={e => setForm({ ...form, bloodGroup: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg mt-1" /></div>
        <button type="submit" className="py-2 px-4 bg-[#0B3B69] text-white text-xs font-semibold rounded-lg">Add Member</button>
      </form>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {members.map(m => (
          <div key={m.id} className="bg-white rounded-xl border border-slate-200 p-4 flex items-start justify-between">
            <div>
              <p className="text-sm font-bold text-slate-900">{m.fullName}</p>
              <p className="text-xs text-teal-700 font-semibold">{m.relationship} • {m.age} yrs</p>
              <p className="text-xs text-slate-500 mt-1">Blood: {m.bloodGroup}</p>
            </div>
            <button onClick={() => axios.delete(`${API_BASE_URL}/patient/family/${m.id}`, { headers: authHeader() }).then(load)} className="text-slate-400 hover:text-rose-600"><Trash2 size={15} /></button>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ── 7. FEEDBACK & COMPLAINTS (DB-Backed) ── */
export const FeedbackPage: React.FC = () => {
  const { showNotification } = useNotification();
  const [items, setItems] = useState<any[]>([]);
  const [form, setForm] = useState({ category: 'FEEDBACK', department: 'General Medicine', rating: 5, subject: '', message: '' });

  const load = () => axios.get(`${API_BASE_URL}/patient/feedback`, { headers: authHeader() }).then(r => setItems(r.data || []));
  useEffect(() => { load(); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await axios.post(`${API_BASE_URL}/patient/feedback`, form, { headers: authHeader() });
    setForm({ category: 'FEEDBACK', department: 'General Medicine', rating: 5, subject: '', message: '' });
    showNotification('Thank you! Your feedback has been submitted.', 'success');
    load();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <form onSubmit={submit} className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2"><MessageSquareHeart size={18} className="text-teal-600" /> Submit Feedback or Complaint</h2>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div><label className="text-xs font-semibold text-slate-600">Type</label><select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg mt-1 bg-white"><option value="FEEDBACK">Feedback</option><option value="COMPLAINT">Complaint</option><option value="SUGGESTION">Suggestion</option></select></div>
          <div><label className="text-xs font-semibold text-slate-600">Rating (1-5)</label><input type="number" min={1} max={5} value={form.rating} onChange={e => setForm({ ...form, rating: Number(e.target.value) })} className="w-full px-3 py-2 border border-slate-200 rounded-lg mt-1" /></div>
        </div>
        <div><label className="text-xs font-semibold text-slate-600">Subject</label><input required value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg mt-1" /></div>
        <div><label className="text-xs font-semibold text-slate-600">Details</label><textarea required rows={3} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg mt-1" /></div>
        <button type="submit" className="px-4 py-2 bg-[#0B3B69] text-white text-xs font-semibold rounded-lg">Submit</button>
      </form>
      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
        <h3 className="text-sm font-bold text-slate-900">Your Submissions</h3>
        {items.length === 0 ? <p className="text-xs text-slate-400">No submissions yet.</p> : items.map(i => (
          <div key={i.id} className="p-3 rounded-lg bg-slate-50 border border-slate-100">
            <div className="flex justify-between items-center"><p className="text-xs font-bold text-slate-800">{i.subject}</p><StatusBadge status={i.status} /></div>
            <p className="text-xs text-slate-600 mt-1">{i.message}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ── 8. PATIENT PROFILE & DIGITAL HEALTH CARD ── */
export const PatientProfilePage: React.FC = () => {
  const { showNotification } = useNotification();
  const [profile, setProfile] = useState<any>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    axios.get(`${API_BASE_URL}/patient/profile`, { headers: authHeader() }).then(r => setProfile(r.data || {}));
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await axios.put(`${API_BASE_URL}/patient/profile`, profile, { headers: authHeader() });
      setProfile(res.data);
      showNotification('Patient profile updated successfully', 'success');
    } catch {
      showNotification('Failed to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 h-fit">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-[#0B3B69] text-white font-bold text-lg flex items-center justify-center">
            {profile.fullName?.charAt(0) || 'P'}
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">{profile.fullName}</h3>
            <p className="text-xs font-mono text-teal-700 font-semibold">{profile.hospitalId}</p>
          </div>
        </div>
        <div className="p-4 rounded-xl bg-slate-900 text-white space-y-2 text-xs">
          <div className="flex justify-between items-center"><span className="font-bold tracking-wider text-teal-400">SP HOSPITALS HEALTH CARD</span><UserSquare2 size={16} /></div>
          <p className="text-sm font-bold">{profile.fullName}</p>
          <div className="flex justify-between text-slate-300"><span>ID: {profile.hospitalId}</span><span>Blood: {profile.bloodGroup || '—'}</span></div>
          <p className="text-[11px] text-slate-400">Emergency: {profile.emergencyContactPhone || profile.phone || '—'}</p>
        </div>
      </div>

      <form onSubmit={save} className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-base font-bold text-slate-900">Edit Personal & Clinical Profile</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div><label className="text-xs font-semibold text-slate-600">Full Name</label><input value={profile.fullName || ''} onChange={e => setProfile({ ...profile, fullName: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg mt-1" /></div>
          <div><label className="text-xs font-semibold text-slate-600">Phone</label><input value={profile.phone || ''} onChange={e => setProfile({ ...profile, phone: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg mt-1" /></div>
          <div><label className="text-xs font-semibold text-slate-600">Email</label><input value={profile.email || ''} onChange={e => setProfile({ ...profile, email: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg mt-1" /></div>
          <div><label className="text-xs font-semibold text-slate-600">Blood Group</label><select value={profile.bloodGroup || ''} onChange={e => setProfile({ ...profile, bloodGroup: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg mt-1 bg-white"><option value="">Select</option><option>A+</option><option>A-</option><option>B+</option><option>B-</option><option>O+</option><option>O-</option><option>AB+</option><option>AB-</option></select></div>
          <div><label className="text-xs font-semibold text-slate-600">Emergency Contact Name</label><input value={profile.emergencyContactName || ''} onChange={e => setProfile({ ...profile, emergencyContactName: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg mt-1" /></div>
          <div><label className="text-xs font-semibold text-slate-600">Emergency Contact Phone</label><input value={profile.emergencyContactPhone || ''} onChange={e => setProfile({ ...profile, emergencyContactPhone: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg mt-1" /></div>
          <div><label className="text-xs font-semibold text-slate-600">Insurance Provider</label><input value={profile.insuranceProvider || ''} onChange={e => setProfile({ ...profile, insuranceProvider: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg mt-1" /></div>
          <div><label className="text-xs font-semibold text-slate-600">Policy Number</label><input value={profile.insurancePolicyNumber || ''} onChange={e => setProfile({ ...profile, insurancePolicyNumber: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg mt-1" /></div>
          <div className="sm:col-span-2"><label className="text-xs font-semibold text-slate-600">Allergies</label><input value={profile.allergies || ''} onChange={e => setProfile({ ...profile, allergies: e.target.value })} placeholder="e.g. Penicillin, Peanuts" className="w-full px-3 py-2 border border-slate-200 rounded-lg mt-1" /></div>
          <div className="sm:col-span-2"><label className="text-xs font-semibold text-slate-600">Chronic Medical Conditions</label><input value={profile.medicalConditions || ''} onChange={e => setProfile({ ...profile, medicalConditions: e.target.value })} placeholder="e.g. Hypertension, Type 2 Diabetes" className="w-full px-3 py-2 border border-slate-200 rounded-lg mt-1" /></div>
        </div>
        <button type="submit" disabled={saving} className="px-5 py-2.5 bg-[#0B3B69] text-white text-xs font-semibold rounded-lg hover:bg-[#082d52]">
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </div>
  );
};

/* ── 9. EMERGENCY & SUPPORT / REMAINING ROUTES ── */
export const EmergencyInfoPage: React.FC = () => (
  <div className="bg-white rounded-xl border border-rose-200 p-6 space-y-4">
    <div className="flex items-center gap-3 text-rose-700">
      <ShieldAlert size={28} />
      <div>
        <h2 className="text-xl font-bold">SP Hospitals 24/7 Emergency & Trauma Care</h2>
        <p className="text-xs text-rose-600">Immediate ambulance dispatch & emergency triage</p>
      </div>
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
      <div className="p-4 rounded-lg bg-rose-50 border border-rose-100"><p className="text-xs font-semibold text-rose-700">Emergency Helpline</p><p className="text-lg font-bold text-rose-900 mt-1 flex items-center gap-2"><PhoneCall size={16} /> 1800-108-911</p></div>
      <div className="p-4 rounded-lg bg-slate-50 border border-slate-200"><p className="text-xs font-semibold text-slate-600">Ambulance Desk</p><p className="text-lg font-bold text-slate-900 mt-1">+91 44 2829 3333</p></div>
      <div className="p-4 rounded-lg bg-slate-50 border border-slate-200"><p className="text-xs font-semibold text-slate-600">Trauma Wing</p><p className="text-sm font-bold text-slate-900 mt-1 flex items-center gap-1"><MapPin size={15} /> Ground Floor, Block A</p></div>
    </div>
  </div>
);

export const NotificationsPage: React.FC = () => {
  const [list, setList] = useState<any[]>([]);
  useEffect(() => { axios.get(`${API_BASE_URL}/notifications`, { headers: authHeader() }).then(r => setList(r.data || [])); }, []);
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
      <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2"><Bell size={18} /> Notification Center</h2>
      {list.length === 0 ? <p className="text-xs text-slate-400">No notifications.</p> : list.map(n => (
        <div key={n.id} className="p-3 rounded-lg bg-slate-50 border border-slate-100">
          <p className="text-xs font-bold text-slate-800">{n.title}</p>
          <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
        </div>
      ))}
    </div>
  );
};

export const PatientRadiologyPage: React.FC = () => <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">Radiology & Imaging reports ordered by your physician will appear here.</div>;
export const HealthTimelinePage: React.FC = () => <HealthDashboardPage />;
export const DownloadsPage: React.FC = () => <PrescriptionsPage />;
export const SupportPage: React.FC = () => <EmergencyInfoPage />;
export const HospitalNavigationPage: React.FC = () => <EmergencyInfoPage />;
export const InsurancePage: React.FC = () => <PatientProfilePage />;

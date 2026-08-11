import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNotification } from '../../context/NotificationContext';
import { API_BASE_URL } from '../../config';
import { ModulePageLayout, PageCard, StatusBadge, SkeletonRow, EmptyState } from '../../components/ModulePageLayout';
import { Calendar, Search, Plus, Download, CheckCircle, RefreshCw } from 'lucide-react';

export const BookAppointmentPage: React.FC = () => {
  const { showNotification } = useNotification();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [patientId, setPatientId] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('10:00 AM');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('hms_token');
      const [appRes, docRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/appointments`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${API_BASE_URL}/doctors`, { headers: { Authorization: `Bearer ${token}` } })
      ]);
      setAppointments(appRes.data);
      setDoctors(docRes.data);
      if (docRes.data.length > 0) setDoctorId(docRes.data[0].hospitalId);
    } catch { } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId.trim() || !date) { showNotification('Fill in patient ID and date', 'warning'); return; }
    setSubmitting(true);
    try {
      const token = localStorage.getItem('hms_token');
      await axios.post(`${API_BASE_URL}/appointments`, {
        patientHospitalId: patientId, doctorHospitalId: doctorId,
        appointmentDate: date, appointmentTime: time, notes
      }, { headers: { Authorization: `Bearer ${token}` } });
      showNotification('Appointment booked successfully!', 'success');
      setPatientId(''); setNotes(''); setDate('');
      fetchData();
    } catch (err: any) { showNotification(err.response?.data?.message || 'Failed to book appointment', 'error'); }
    finally { setSubmitting(false); }
  };

  const filtered = appointments.filter(a =>
    !search ||
    a.patient?.fullName?.toLowerCase().includes(search.toLowerCase()) ||
    a.patient?.hospitalId?.toLowerCase().includes(search.toLowerCase()) ||
    a.doctor?.fullName?.toLowerCase().includes(search.toLowerCase())
  );

  const TIME_SLOTS = ['09:00 AM','09:30 AM','10:00 AM','10:30 AM','11:00 AM','11:30 AM','12:00 PM','02:00 PM','02:30 PM','03:00 PM','03:30 PM','04:00 PM'];

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Reception Portal', path: '/reception/dashboard' }, { label: 'Book Appointment' }]}
      title="Book Appointment"
      subtitle="Schedule OPD appointments with patient and doctor selection"
      actions={[{ label: 'Refresh', icon: <RefreshCw size={14} />, onClick: fetchData, variant: 'secondary' }]}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Booking Form */}
        <PageCard>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">New Appointment</h3>
          <form onSubmit={handleBook} className="flex flex-col gap-3">
            <div>
              <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Patient Hospital ID *</label>
              <input value={patientId} onChange={e => setPatientId(e.target.value)} placeholder="e.g. P101" required
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10" />
            </div>
            <div>
              <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Select Doctor</label>
              <select value={doctorId} onChange={e => setDoctorId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10">
                {doctors.map(d => <option key={d.hospitalId} value={d.hospitalId}>{d.fullName} – {d.specialization}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Appointment Date *</label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)} required
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10" />
            </div>
            <div>
              <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Time Slot</label>
              <div className="grid grid-cols-3 gap-1.5">
                {TIME_SLOTS.slice(0, 6).map(t => (
                  <button key={t} type="button" onClick={() => setTime(t)}
                    className={`py-1.5 rounded-lg text-[10px] font-bold transition-all ${time === t ? 'bg-[#0A4D8C] text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}>
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Notes</label>
              <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2} placeholder="Chief complaint..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10" />
            </div>
            <button type="submit" disabled={submitting}
              className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#7C3AED] text-white text-sm font-bold hover:bg-[#6D28D9] transition-colors disabled:opacity-60">
              {submitting ? <><RefreshCw size={14} className="animate-spin" /> Booking...</> : <><Plus size={14} /> Book Appointment</>}
            </button>
          </form>
        </PageCard>

        {/* Appointments Table */}
        <div className="lg:col-span-2">
          <PageCard>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">All Appointments</h3>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={13} />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..."
                  className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10 w-44" />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100">
                    {['Patient', 'Doctor', 'Date', 'Time', 'Status', 'Token'].map(h => (
                      <th key={h} className="text-left text-[10px] font-bold text-slate-400 uppercase px-3 pb-2">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {loading ? Array.from({length:5}).map((_,i) => <SkeletonRow key={i} cols={6} />) :
                  filtered.length === 0 ? (
                    <tr><td colSpan={6}><EmptyState message="No appointments found" icon={<Calendar size={36} className="text-slate-200"/>}/></td></tr>
                  ) : filtered.slice(0, 15).map(app => (
                    <tr key={app.id} className="border-b border-slate-50 hover:bg-slate-50">
                      <td className="px-3 py-2.5 text-xs font-semibold text-slate-800">{app.patient?.fullName}</td>
                      <td className="px-3 py-2.5 text-xs text-slate-500">{app.doctor?.fullName}</td>
                      <td className="px-3 py-2.5 text-xs text-slate-400">{app.appointmentDate}</td>
                      <td className="px-3 py-2.5 text-xs text-slate-400">{app.appointmentTime || '--'}</td>
                      <td className="px-3 py-2.5"><StatusBadge status={app.status} /></td>
                      <td className="px-3 py-2.5 text-xs font-bold text-[#0A4D8C] font-mono">{app.tokenNumber || '--'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </PageCard>
        </div>
      </div>
    </ModulePageLayout>
  );
};

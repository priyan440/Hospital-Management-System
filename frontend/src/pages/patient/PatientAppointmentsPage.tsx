import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../../config';
import { useNotification } from '../../context/NotificationContext';
import { ModulePageLayout, PageCard, StatusBadge, SkeletonRow, EmptyState } from '../../components/ModulePageLayout';
import { Calendar, RefreshCw, Plus } from 'lucide-react';

export const PatientAppointmentsPage: React.FC = () => {
  const { showNotification } = useNotification();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Booking Form State
  const [doctorHospitalId, setDoctorHospitalId] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('10:00 AM');
  const [symptoms, setSymptoms] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('hms_token');
      const headers = { Authorization: `Bearer ${token}` };
      
      const [appRes, docRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/patient/appointments`, { headers }),
        axios.get(`${API_BASE_URL}/doctors`, { headers })
      ]);
      
      setAppointments(appRes.data);
      setDoctors(docRes.data);
      if (docRes.data.length > 0) {
        setDoctorHospitalId(docRes.data[0].hospitalId);
      }
    } catch {
      showNotification('Failed to fetch data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!doctorHospitalId || !date) {
      showNotification('Please select a doctor and date.', 'warning');
      return;
    }
    setSubmitting(true);
    try {
      const token = localStorage.getItem('hms_token');
      await axios.post(`${API_BASE_URL}/patient/appointments`, {
        doctorHospitalId,
        appointmentDate: date,
        timeSlot: time,
        symptoms,
        appointmentType: 'OPD',
        priority: 'ROUTINE'
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      showNotification('Appointment requested successfully!', 'success');
      setDate('');
      setSymptoms('');
      fetchData();
    } catch (err: any) {
      const errMsg = err.response?.data?.message || 'Failed to request appointment.';
      showNotification(errMsg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const TIME_SLOTS = ['09:00 AM','09:30 AM','10:00 AM','10:30 AM','11:00 AM','11:30 AM','12:00 PM','02:00 PM','02:30 PM','03:00 PM','03:30 PM','04:00 PM'];

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Patient Portal', path: '/patient/dashboard' }, { label: 'My Appointments' }]}
      title="My Appointments"
      subtitle="View all your scheduled and past appointments or request a new one"
      actions={[{ label: 'Refresh', icon: <RefreshCw size={14} />, onClick: fetchData, variant: 'secondary' }]}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Booking Form */}
        <PageCard>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 font-black">Request Appointment</h3>
          <form onSubmit={handleBook} className="flex flex-col gap-3">
            <div>
              <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Select Doctor</label>
              <select
                value={doctorHospitalId}
                onChange={e => setDoctorHospitalId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0891B2]/10"
              >
                {doctors.map(d => (
                  <option key={d.hospitalId} value={d.hospitalId}>
                    {d.fullName} – {d.specialization}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Preferred Date *</label>
              <input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0891B2]/10"
              />
            </div>
            <div>
              <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Preferred Time Slot</label>
              <div className="grid grid-cols-3 gap-1.5">
                {TIME_SLOTS.slice(0, 6).map(t => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTime(t)}
                    className={`py-1.5 rounded-lg text-[10px] font-bold transition-all ${
                      time === t ? 'bg-[#0891B2] text-white shadow-xs' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Chief Complaint / Symptoms</label>
              <textarea
                value={symptoms}
                onChange={e => setSymptoms(e.target.value)}
                rows={3}
                placeholder="Fever, cough, chest pain, checkup, etc..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#0891B2]/10"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#0891B2] text-white text-sm font-bold hover:bg-[#06738D] transition-colors disabled:opacity-60"
            >
              {submitting ? (
                <><RefreshCw size={14} className="animate-spin" /> Requesting...</>
              ) : (
                <><Plus size={14} /> Request Appointment</>
              )}
            </button>
          </form>
        </PageCard>

        {/* Appointment List */}
        <div className="lg:col-span-2">
          <PageCard>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 font-black">My Appointment List</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100">
                    {['#', 'Doctor', 'Specialization', 'Date', 'Time Slot', 'Status', 'Token'].map(h => (
                      <th key={h} className="text-left text-[10px] font-bold text-slate-400 uppercase px-3 pb-2">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} cols={7} />)
                  ) : appointments.length === 0 ? (
                    <tr>
                      <td colSpan={7}>
                        <EmptyState message="No appointments booked yet" icon={<Calendar size={36} className="text-slate-200" />} />
                      </td>
                    </tr>
                  ) : (
                    appointments.map((app, i) => (
                      <tr key={app.id || i} className="border-b border-slate-50 hover:bg-slate-50">
                        <td className="px-3 py-2.5 text-xs text-slate-400">{i + 1}</td>
                        <td className="px-3 py-2.5">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-lg bg-[#0891B2] text-white flex items-center justify-center font-black text-[10px]">
                              {app.doctor?.fullName?.charAt(0)}
                            </div>
                            <span className="font-semibold text-slate-800 text-xs">{app.doctor?.fullName}</span>
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-xs text-slate-500">{app.doctor?.specialization || 'Consultant'}</td>
                        <td className="px-3 py-2.5 text-xs text-slate-500">{app.appointmentDate}</td>
                        <td className="px-3 py-2.5 text-xs text-slate-400">{app.timeSlot || app.appointmentTime || '--'}</td>
                        <td className="px-3 py-2.5">
                          <StatusBadge status={app.status} />
                        </td>
                        <td className="px-3 py-2.5 text-xs font-bold text-[#0891B2] font-mono">{app.tokenNumber || '--'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </PageCard>
        </div>
      </div>
    </ModulePageLayout>
  );
};

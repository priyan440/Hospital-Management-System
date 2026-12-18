import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config';
import { StatCard, StatusBadge } from '../components/EnterpriseUI';
import {
  Calendar, FlaskConical, Pill, CreditCard, Bot, Clock,
  ArrowRight, Activity, Bell, FileHeart, UserSquare2, ShieldAlert
} from 'lucide-react';

export const PatientDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState<any>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [labs, setLabs] = useState<any[]>([]);
  const [bills, setBills] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      const [profRes, appRes, labRes, billRes, txRes, notifRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/patient/profile`, { headers }),
        axios.get(`${API_BASE_URL}/patient/appointments`, { headers }),
        axios.get(`${API_BASE_URL}/patient/lab-requests`, { headers }),
        axios.get(`${API_BASE_URL}/patient/bills`, { headers }),
        axios.get(`${API_BASE_URL}/payments/history`, { headers }).catch(() => ({ data: [] })),
        axios.get(`${API_BASE_URL}/notifications`, { headers }).catch(() => ({ data: [] })),
      ]);
      setProfile(profRes.data);
      setAppointments(appRes.data || []);
      setLabs(labRes.data || []);
      setBills(billRes.data || []);
      setTransactions(txRes.data || []);
      setNotifications(notifRes.data || []);
    } catch {
      // handled gracefully with empty states
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const activeAppointments = appointments.filter(a => !['COMPLETED', 'CANCELLED', 'REJECTED'].includes((a.status || '').toUpperCase()));
  const nextAppointment = activeAppointments[0] || null;
  const pendingLabs = labs.filter(l => (l.status || '').toUpperCase() !== 'COMPLETED');
  const activePrescriptions = appointments.filter(a => a.prescription && a.prescription.trim().length > 0);
  const unpaidBills = bills.filter(b => (b.status || '').toUpperCase() !== 'PAID');
  const unpaidTotal = unpaidBills.reduce((sum, b) => sum + (b.totalAmount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Compact Patient Header Summary */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#0B3B69] text-white font-bold text-lg flex items-center justify-center shrink-0">
            {user?.fullName?.charAt(0) || 'P'}
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Welcome, {profile?.fullName || user?.fullName}</h2>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1">
              <span className="font-mono font-semibold text-[#0B3B69] bg-[#0B3B69]/8 px-2 py-0.5 rounded">
                ID: {profile?.hospitalId || user?.hospitalId}
              </span>
              <span>Blood Group: <strong className="text-slate-800">{profile?.bloodGroup || 'Not set'}</strong></span>
              <span>Phone: <strong className="text-slate-800">{profile?.phone || '—'}</strong></span>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => navigate('/patient/appointments')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#0B3B69] text-white text-xs font-semibold rounded-lg hover:bg-[#082d52]"
          >
            <Calendar size={14} /> Book Appointment
          </button>
          <button
            onClick={() => navigate('/patient/medikiosk')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-teal-600 text-white text-xs font-semibold rounded-lg hover:bg-teal-700"
          >
            <Bot size={14} /> Ask MediKiosk AI
          </button>
          <button
            onClick={() => navigate('/patient/emergency')}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold rounded-lg hover:bg-rose-100"
          >
            <ShieldAlert size={14} /> Emergency
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Active Appointments"
          value={loading ? '—' : activeAppointments.length}
          subtitle="Upcoming consultations"
          icon={<Calendar size={20} />}
          tone="navy"
          onClick={() => navigate('/patient/my-appointments')}
        />
        <StatCard
          label="Pending Lab Reports"
          value={loading ? '—' : pendingLabs.length}
          subtitle={`${labs.length} total tests`}
          icon={<FlaskConical size={20} />}
          tone="teal"
          onClick={() => navigate('/patient/lab-reports')}
        />
        <StatCard
          label="Active Prescriptions"
          value={loading ? '—' : activePrescriptions.length}
          subtitle="Downloadable Rx"
          icon={<Pill size={20} />}
          tone="emerald"
          onClick={() => navigate('/patient/prescriptions')}
        />
        <StatCard
          label="Unpaid Invoices"
          value={loading ? '—' : `₹${unpaidTotal.toLocaleString()}`}
          subtitle={`${unpaidBills.length} pending bill(s)`}
          icon={<CreditCard size={20} />}
          tone={unpaidBills.length > 0 ? 'amber' : 'emerald'}
          onClick={() => navigate('/patient/bills')}
        />
      </div>

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Next Appointment & Quick Actions */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-900">Next Scheduled Appointment</h3>
              <button onClick={() => navigate('/patient/my-appointments')} className="text-xs font-semibold text-[#0B3B69] hover:underline inline-flex items-center gap-1">
                View All <ArrowRight size={13} />
              </button>
            </div>
            {nextAppointment ? (
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold bg-[#0B3B69] text-white px-2 py-0.5 rounded">
                      Token {nextAppointment.tokenNumber}
                    </span>
                    <StatusBadge status={nextAppointment.status} />
                  </div>
                  <p className="text-sm font-bold text-slate-900 mt-1">Dr. {nextAppointment.doctor?.fullName}</p>
                  <p className="text-xs text-slate-500">
                    {nextAppointment.doctor?.specialization || nextAppointment.department || 'General'} • {nextAppointment.appointmentDate} at {nextAppointment.timeSlot}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => navigate('/patient/my-appointments')}
                    className="px-3 py-1.5 text-xs font-semibold bg-white border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-100"
                  >
                    Manage / Reschedule
                  </button>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-xs text-slate-400">
                No upcoming appointments. <button onClick={() => navigate('/patient/appointments')} className="text-[#0B3B69] font-semibold hover:underline">Book a consultation</button>.
              </div>
            )}
          </div>

          {/* Recent Medical Activity */}
          <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-900">Recent Medical Activity</h3>
              <button onClick={() => navigate('/patient/records')} className="text-xs font-semibold text-[#0B3B69] hover:underline">Full Records</button>
            </div>
            {appointments.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No medical activity recorded yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {appointments.slice(0, 4).map(app => (
                  <div key={app.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-slate-100 text-[#0B3B69] flex items-center justify-center shrink-0">
                        <FileHeart size={15} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-800 truncate">Dr. {app.doctor?.fullName} • {app.diagnosis || app.symptoms || 'Consultation'}</p>
                        <p className="text-[11px] text-slate-400">{app.appointmentDate} • {app.timeSlot}</p>
                      </div>
                    </div>
                    <StatusBadge status={app.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Recent Payments & Notifications */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-900">Recent Payments</h3>
              <button onClick={() => navigate('/patient/bills')} className="text-xs font-semibold text-[#0B3B69] hover:underline">Billing</button>
            </div>
            {transactions.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No online transactions yet.</p>
            ) : (
              <div className="space-y-2.5">
                {transactions.slice(0, 3).map(tx => (
                  <div key={tx.id} className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-between">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-800 truncate">{tx.description}</p>
                      <p className="text-[10px] font-mono text-slate-400">{tx.transactionId}</p>
                    </div>
                    <div className="text-right shrink-0 ml-2">
                      <p className="text-xs font-bold text-slate-900">₹{tx.totalAmount}</p>
                      <StatusBadge status={tx.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5"><Bell size={14} className="text-teal-600" /> Notification Center</h3>
            </div>
            {notifications.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">You're all caught up.</p>
            ) : (
              <div className="space-y-2">
                {notifications.slice(0, 4).map(n => (
                  <div key={n.id} className="p-2.5 rounded-lg border border-slate-100 bg-slate-50/70">
                    <p className="text-xs font-semibold text-slate-800">{n.title}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{n.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-2xs grid grid-cols-2 gap-2">
            <button onClick={() => navigate('/patient/health')} className="p-2.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 flex items-center gap-2">
              <Activity size={14} className="text-teal-600" /> BMI & Health
            </button>
            <button onClick={() => navigate('/patient/reminders')} className="p-2.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 flex items-center gap-2">
              <Clock size={14} className="text-[#0B3B69]" /> Reminders
            </button>
            <button onClick={() => navigate('/patient/profile')} className="p-2.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 flex items-center gap-2 col-span-2">
              <UserSquare2 size={14} className="text-[#0B3B69]" /> Digital Health Card & Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

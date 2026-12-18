import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Users, UserCheck, ShieldAlert, HeartPulse, Pill, 
  TrendingUp, CircleDollarSign, CalendarDays, ClipboardList,
  Lock, Trash2, UserPlus, KeyRound, Search, Filter, Copy, 
  RefreshCw, X, UserMinus, Building, Settings, ShieldCheck, Database
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, BarChart, Bar
} from 'recharts';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { UserProfileCard } from '../components/UserProfileCard';
import { API_BASE_URL, REPORT_BASE_URL } from '../config';

interface AdminDashboardProps {
  currentPath?: string;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ currentPath = '/dashboard' }) => {
  const { user } = useAuth();
  const { showNotification } = useNotification();

  // --- DASHBOARD OVERVIEW STATE ---
  const [stats, setStats] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'hospital' | 'inventory' | 'settings'>('overview');

  // --- USERS MANAGEMENT STATE ---
  const [usersList, setUsersList] = useState<any[]>([]);
  const [counters, setCounters] = useState<any[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Password reset modal state
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [resetTargetUser, setResetTargetUser] = useState<any>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isResettingPassword, setIsResettingPassword] = useState(false);

  // Create user modal state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createRole, setCreateRole] = useState('DOCTOR');
  const [createName, setCreateName] = useState('');
  const [createPhone, setCreatePhone] = useState('');
  const [createEmail, setCreateEmail] = useState('');
  const [createPassword, setCreatePassword] = useState('');
  const [createConfirmPassword, setCreateConfirmPassword] = useState('');
  const [createSpecialization, setCreateSpecialization] = useState('');
  const [createAge, setCreateAge] = useState('');
  const [createGender, setCreateGender] = useState('Male');
  const [createAddress, setCreateAddress] = useState('');
  const [isCreatingUser, setIsCreatingUser] = useState(false);

  // --- INVENTORY STATE ---
  const [medicines, setMedicines] = useState<any[]>([]);
  const [purchaseRequestText, setPurchaseRequestText] = useState('');

  // --- SETTINGS STATE ---
  const [hospName, setHospName] = useState('SP Hospitals Group');
  const [hospAddress, setHospAddress] = useState('Central Avenue, Medical Plaza');
  const [hospPhone, setHospPhone] = useState('+1 (555) 999-0000');
  const [hospEmail, setHospEmail] = useState('info@sphospitals.com');

  // --- ACTIVITY LOGS STATE ---
  const [logCategoryFilter, setLogCategoryFilter] = useState('');
  const [logSearchTerm, setLogSearchTerm] = useState('');

  const fetchOverviewData = async () => {
    try {
      const token = localStorage.getItem('hms_token');
      const headers = { Authorization: `Bearer ${token}` };
      const statsRes = await axios.get(`${API_BASE_URL}/admin/stats`, { headers });
      const logsRes = await axios.get(`${API_BASE_URL}/admin/logs`, { headers });
      const medRes = await axios.get(`${API_BASE_URL}/pharmacy/medicines`, { headers });
      setStats(statsRes.data);
      setLogs(logsRes.data);
      setMedicines(medRes.data);
    } catch (err) {
      console.error(err);
      showNotification('Failed to fetch dashboard statistics.', 'error');
    }
  };

  // Fetch users and counters
  const fetchUsersAndCounters = async () => {
    setUsersLoading(true);
    try {
      const token = localStorage.getItem('hms_token');
      const headers = { Authorization: `Bearer ${token}` };
      const usersRes = await axios.get(`${API_BASE_URL}/admin/users`, { headers });
      const countersRes = await axios.get(`${API_BASE_URL}/admin/counters`, { headers });
      setUsersList(usersRes.data);
      setCounters(countersRes.data);
    } catch (err) {
      console.error(err);
      showNotification('Failed to load user management details.', 'error');
    } finally {
      setUsersLoading(false);
    }
  };

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      if (currentPath === '/users') {
        await fetchUsersAndCounters();
      } else {
        await fetchOverviewData();
      }
      setLoading(false);
    };
    init();
  }, [currentPath]);

  // Toggle user status: ACTIVE -> DISABLED -> ACTIVE
  const handleToggleStatus = async (user: any) => {
    const newStatus = user.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE';
    try {
      await axios.put(`${API_BASE_URL}/admin/users/${user.hospitalId}/status`, {
        status: newStatus
      });
      showNotification(`Account status of ${user.fullName} updated to ${newStatus}.`, 'success');
      fetchUsersAndCounters();
    } catch (err: any) {
      const errMsg = err.response?.data?.message || 'Failed to update user status.';
      showNotification(errMsg, 'error');
    }
  };

  // Delete User Account
  const handleDeleteUser = async (user: any) => {
    if (!window.confirm(`Are you absolutely sure you want to delete the account for ${user.fullName} (${user.hospitalId})?`)) {
      return;
    }
    try {
      await axios.delete(`${API_BASE_URL}/admin/users/${user.hospitalId}`);
      showNotification(`Successfully deleted user account ${user.hospitalId}.`, 'success');
      fetchUsersAndCounters();
    } catch (err: any) {
      const errMsg = err.response?.data?.message || 'Failed to delete user account.';
      showNotification(errMsg, 'error');
    }
  };

  // Submit Password Reset
  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword.trim()) {
      showNotification('Password cannot be empty.', 'warning');
      return;
    }
    if (newPassword !== confirmPassword) {
      showNotification('Passwords do not match.', 'error');
      return;
    }
    setIsResettingPassword(true);
    try {
      await axios.put(`${API_BASE_URL}/admin/users/${resetTargetUser.hospitalId}/reset-password`, {
        password: newPassword
      });
      showNotification(`Password for ${resetTargetUser.fullName} has been reset.`, 'success');
      setIsResetModalOpen(false);
      setNewPassword('');
      setConfirmPassword('');
      setResetTargetUser(null);
    } catch (err: any) {
      const errMsg = err.response?.data?.message || 'Failed to reset password.';
      showNotification(errMsg, 'error');
    } finally {
      setIsResettingPassword(false);
    }
  };

  // Submit User Creation
  const handleCreateUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createName.trim() || !createPhone.trim() || !createPassword.trim()) {
      showNotification('Please fill in Name, Phone, and Password.', 'warning');
      return;
    }
    if (createPassword !== createConfirmPassword) {
      showNotification('Passwords do not match.', 'error');
      return;
    }
    setIsCreatingUser(true);
    try {
      const payload: any = {
        fullName: createName.trim(),
        phone: createPhone.trim(),
        email: createEmail.trim() || null,
        password: createPassword.trim(),
        role: createRole,
      };

      if (createRole === 'DOCTOR') {
        payload.specialization = createSpecialization.trim() || 'General Medicine';
      } else if (createRole === 'PATIENT') {
        payload.age = createAge ? parseInt(createAge) : null;
        payload.gender = createGender;
        payload.address = createAddress.trim() || null;
      }

      const res = await axios.post(`${API_BASE_URL}/admin/users`, payload);
      showNotification(`User created successfully! Assigned ID: ${res.data.hospitalId}`, 'success');
      setIsCreateModalOpen(false);
      
      // Reset inputs
      setCreateName('');
      setCreatePhone('');
      setCreateEmail('');
      setCreatePassword('');
      setCreateConfirmPassword('');
      setCreateSpecialization('');
      setCreateAge('');
      setCreateAddress('');
      setCreateGender('Male');

      fetchUsersAndCounters();
    } catch (err: any) {
      const errMsg = err.response?.data?.message || 'Failed to create user account.';
      showNotification(errMsg, 'error');
    } finally {
      setIsCreatingUser(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    showNotification('Copied to clipboard!', 'info');
  };

  const triggerBackup = () => {
    showNotification('Starting database backup sequence...', 'info');
    setTimeout(() => {
      // Mock SQL Backup Download file trigger
      const element = document.createElement("a");
      const file = new Blob(["/* SP HOSPITALS BACKUP SQL DUMP */\nCREATE DATABASE IF NOT EXISTS sp_hospitals;"], {type: 'text/plain'});
      element.href = URL.createObjectURL(file);
      element.download = `sp_hospitals_backup_${Date.now()}.sql`;
      document.body.appendChild(element);
      element.click();
      showNotification('Database backup generated and downloaded successfully.', 'success');
    }, 1500);
  };

  const handleSaveHospSettings = (e: React.FormEvent) => {
    e.preventDefault();
    showNotification('Hospital gateway profile saved.', 'success');
  };

  const handleSendPurchaseRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!purchaseRequestText.trim()) {
      showNotification('Please detail items to purchase.', 'warning');
      return;
    }
    showNotification(`Purchase request submitted successfully: "${purchaseRequestText}"`, 'success');
    setPurchaseRequestText('');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[350px]">
        <span className="w-8 h-8 border-4 border-[#0A4D8C] border-t-transparent rounded-full animate-spin"></span>
      </div>
    );
  }

  // --- VIEW: USERS MANAGEMENT & COUNTERS ---
  if (currentPath === '/users') {
    const filteredUsers = usersList.filter(user => {
      const matchesSearch = user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            user.hospitalId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            (user.phone && user.phone.includes(searchTerm));
      const matchesRole = roleFilter === '' || user.role === roleFilter;
      const matchesStatus = statusFilter === '' || user.status === statusFilter;
      return matchesSearch && matchesRole && matchesStatus;
    });

    return (
      <div className="flex flex-col gap-6 pb-12">
        <UserProfileCard user={user} />
        <div className="flex flex-col lg:flex-row gap-6">
        {/* Main Users Table Card */}
        <div className="flex-1 p-6 rounded-3xl glass-card border border-slate-100 flex flex-col gap-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-[#0A4D8C]">Hospital Staff & Patients</h3>
              <p className="text-xs text-slate-400">View, create, search, and manage clinical accounts and statuses.</p>
            </div>
            
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#0A4D8C] to-[#00A6B4] text-white font-bold text-xs shadow-md shadow-[#0a4d8c20] hover:shadow-lg hover:opacity-95 transition-all flex items-center gap-2 self-start"
            >
              <UserPlus size={16} /> Create User Account
            </button>
          </div>

          {/* Filters Area */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50/50 p-3 rounded-2xl border border-slate-100">
            <div className="relative flex items-center">
              <Search className="absolute left-3 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="Search by Name or Hospital ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10 text-xs font-semibold text-slate-600 placeholder-slate-400"
              />
            </div>
            
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none text-xs font-semibold text-slate-600"
            >
              <option value="">All Roles</option>
              <option value="PATIENT">Patients</option>
              <option value="DOCTOR">Doctors</option>
              <option value="NURSE">Nurses</option>
              <option value="RECEPTIONIST">Receptionists</option>
              <option value="PHARMACIST">Pharmacists</option>
              <option value="LABORATORY">Lab Technicians</option>
              <option value="CASHIER">Cashiers</option>
              <option value="ADMIN">Administrators</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none text-xs font-semibold text-slate-600"
            >
              <option value="">All Statuses</option>
              <option value="ACTIVE">Active Accounts</option>
              <option value="DISABLED">Disabled Accounts</option>
            </select>
          </div>

          {/* Table Container */}
          <div className="overflow-x-auto rounded-xl border border-slate-100">
            {usersLoading ? (
              <div className="py-20 text-center">
                <span className="w-6 h-6 border-2 border-[#0A4D8C] border-t-transparent rounded-full animate-spin inline-block"></span>
              </div>
            ) : filteredUsers.length > 0 ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/70 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="py-3 px-4">Hospital ID</th>
                    <th className="py-3 px-4">Full Name</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Mobile & Email</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-slate-50/50 transition-colors text-xs font-semibold text-slate-600">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-[#0A4D8C]">{user.hospitalId}</span>
                          <button
                            onClick={() => copyToClipboard(user.hospitalId)}
                            className="p-1 rounded text-slate-400 hover:text-[#0A4D8C] hover:bg-slate-100 transition-all"
                            title="Copy ID"
                          >
                            <Copy size={12} />
                          </button>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-800 font-bold">{user.fullName}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          user.role === 'ADMIN' ? 'bg-indigo-50 text-indigo-600' :
                          user.role === 'DOCTOR' ? 'bg-teal-50 text-teal-600' :
                          user.role === 'PATIENT' ? 'bg-blue-50 text-blue-600' :
                          user.role === 'NURSE' ? 'bg-orange-50 text-orange-600' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {user.role === 'LABORATORY' ? 'LAB TECH' : user.role}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-col">
                          <span>{user.phone || 'N/A'}</span>
                          <span className="text-[10px] font-medium text-slate-400">{user.email || 'No Email'}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                          user.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'
                        }`}>
                          {user.status || 'ACTIVE'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center gap-2">
                          {/* Reset Password Button */}
                          <button
                            onClick={() => {
                              setResetTargetUser(user);
                              setIsResetModalOpen(true);
                            }}
                            className="p-2 rounded-xl bg-slate-50 border border-slate-100 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 hover:border-indigo-100 transition-all"
                            title="Reset Password"
                          >
                            <KeyRound size={14} />
                          </button>

                          {/* Toggle status (Disable/Enable) */}
                          {user.role !== 'ADMIN' && (
                            <button
                              onClick={() => handleToggleStatus(user)}
                              className={`p-2 rounded-xl border transition-all ${
                                user.status === 'ACTIVE'
                                  ? 'bg-orange-50 border-orange-100 text-orange-500 hover:bg-orange-100'
                                  : 'bg-emerald-50 border-emerald-100 text-emerald-600 hover:bg-emerald-100'
                              }`}
                              title={user.status === 'ACTIVE' ? 'Disable Account' : 'Enable Account'}
                            >
                              <UserMinus size={14} />
                            </button>
                          )}

                          {/* Delete Account */}
                          {user.role !== 'ADMIN' && (
                            <button
                              onClick={() => handleDeleteUser(user)}
                              className="p-2 rounded-xl bg-red-50 border border-red-100 text-red-500 hover:bg-red-100 hover:text-red-700 transition-all"
                              title="Delete Account"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="py-20 text-center italic text-slate-400">No users found matching current filters.</div>
            )}
          </div>
        </div>

        {/* Counters & Role Prefixes Side Card */}
        <div className="w-full lg:w-80 p-6 rounded-3xl glass-card border border-slate-100 flex flex-col gap-5 shadow-sm self-start">
          <div>
            <h4 className="font-bold text-[#0A4D8C]">ID Generator Counters</h4>
            <p className="text-xs text-slate-400">Current numeric limits tracking auto-generated hospital IDs.</p>
          </div>

          <div className="flex flex-col gap-3.5">
            {counters.map((c) => (
              <div key={c.role} className="p-3.5 rounded-2xl bg-[#F7FBFF] border border-slate-100 flex justify-between items-center">
                <div className="flex flex-col">
                  <span className="text-xs font-extrabold text-slate-700">
                    {c.role === 'LABORATORY' ? 'Lab Technician' : c.role.charAt(0) + c.role.slice(1).toLowerCase()}
                  </span>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                    Prefix: {
                      c.role === 'ADMIN' ? 'ADMIN' :
                      c.role === 'DOCTOR' ? 'D' :
                      c.role === 'PATIENT' ? 'P' :
                      c.role === 'RECEPTIONIST' ? 'R' :
                      c.role === 'LABORATORY' ? 'L' :
                      c.role === 'PHARMACIST' ? 'PH' :
                      c.role === 'CASHIER' ? 'CA' : 'N'
                    }
                  </span>
                </div>
                <span className="text-sm font-black text-[#00A6B4] bg-[#00a6b410] px-3 py-1 rounded-xl">
                  {c.lastNumber}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* MODAL: RESET PASSWORD */}
        {isResetModalOpen && resetTargetUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 backdrop-blur-sm px-4">
            <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-100">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-bold text-[#0A4D8C] text-sm uppercase tracking-wider">Reset Security Access</h4>
                <button onClick={() => setIsResetModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                  <X size={18} />
                </button>
              </div>

              <p className="text-xs text-slate-400 mb-5">
                Set a new password for <span className="font-bold text-slate-700">{resetTargetUser.fullName} ({resetTargetUser.hospitalId})</span>.
              </p>

              <form onSubmit={handleResetPasswordSubmit} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1">New Password</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700"
                  />
                </div>
                
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1">Confirm Password</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isResettingPassword}
                  className="w-full mt-2 py-3 rounded-xl bg-[#0A4D8C] hover:bg-[#083c6d] text-white font-bold text-xs transition-colors flex items-center justify-center"
                >
                  {isResettingPassword ? (
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    'Reset Password'
                  )}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: CREATE USER */}
        {isCreateModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 backdrop-blur-sm px-4">
            <div className="w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4 border-b border-slate-50 pb-3">
                <div className="flex items-center gap-2">
                  <UserPlus className="text-[#0A4D8C]" size={20} />
                  <h4 className="font-extrabold text-[#0A4D8C] text-sm uppercase tracking-wider">Create Account</h4>
                </div>
                <button onClick={() => setIsCreateModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleCreateUserSubmit} className="flex flex-col gap-3.5">
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1">Role Type</label>
                    <select
                      value={createRole}
                      onChange={(e) => setCreateRole(e.target.value)}
                      className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none text-xs font-semibold text-slate-600"
                    >
                      <option value="DOCTOR">Doctor</option>
                      <option value="PATIENT">Patient</option>
                      <option value="NURSE">Nurse</option>
                      <option value="RECEPTIONIST">Receptionist</option>
                      <option value="PHARMACIST">Pharmacist</option>
                      <option value="LABORATORY">Lab Technician</option>
                      <option value="CASHIER">Cashier</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1">Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Name"
                      value={createName}
                      onChange={(e) => setCreateName(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1">Mobile</label>
                    <input
                      type="text"
                      required
                      placeholder="+1 (555) 000-0000"
                      value={createPhone}
                      onChange={(e) => setCreatePhone(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1">Email</label>
                    <input
                      type="email"
                      placeholder="email@example.com"
                      value={createEmail}
                      onChange={(e) => setCreateEmail(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700"
                    />
                  </div>
                </div>

                {createRole === 'DOCTOR' && (
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1">Specialization</label>
                    <input
                      type="text"
                      placeholder="e.g. Cardiology, Neurology"
                      value={createSpecialization}
                      onChange={(e) => setCreateSpecialization(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700"
                    />
                  </div>
                )}

                {createRole === 'PATIENT' && (
                  <div className="flex flex-col gap-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1">Age</label>
                        <input
                          type="number"
                          placeholder="Age"
                          value={createAge}
                          onChange={(e) => setCreateAge(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700"
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1">Gender</label>
                        <select
                          value={createGender}
                          onChange={(e) => setCreateGender(e.target.value)}
                          className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600"
                        >
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1">Home Address</label>
                      <input
                        type="text"
                        placeholder="Home Address"
                        value={createAddress}
                        onChange={(e) => setCreateAddress(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700"
                      />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1">Password</label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={createPassword}
                      onChange={(e) => setCreatePassword(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1">Confirm Password</label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={createConfirmPassword}
                      onChange={(e) => setCreateConfirmPassword(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isCreatingUser}
                  className="w-full mt-3 py-3 rounded-xl bg-[#0A4D8C] hover:bg-[#083c6d] text-white font-bold text-xs transition-colors flex items-center justify-center"
                >
                  {isCreatingUser ? (
                    <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    'Generate Account'
                  )}
                </button>
              </form>
            </div>
          </div>
        )}
        </div>
      </div>
    );
  }

  // --- VIEW: FULL ACTIVITY LOGS (WITH LOGIN FILTERS) ---
  if (currentPath === '/activity-logs') {
    const filteredLogs = logs.filter(log => {
      const matchesSearch = log.activity.toLowerCase().includes(logSearchTerm.toLowerCase());
      const matchesCategory = logCategoryFilter === '' || log.category === logCategoryFilter;
      return matchesSearch && matchesCategory;
    });

    return (
      <div className="flex flex-col gap-6 pb-12">
        <UserProfileCard user={user} />
        <div className="p-6 rounded-3xl glass-card border border-slate-100 flex flex-col gap-6 shadow-sm">
        <div className="flex justify-between items-center border-b border-slate-50 pb-4">
          <div>
            <h3 className="text-lg font-bold text-[#0A4D8C]">Hospital Activity Feed</h3>
            <p className="text-xs text-slate-400">View real-time event logs, clinical consulting activity, and login history.</p>
          </div>
          <button
            onClick={fetchOverviewData}
            className="p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-500 transition-colors"
            title="Refresh Logs"
          >
            <RefreshCw size={16} />
          </button>
        </div>

        {/* Filter Area */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50/50 p-3.5 rounded-2xl border border-slate-100">
          <div className="relative flex items-center">
            <Search className="absolute left-3 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Search by log activity text..."
              value={logSearchTerm}
              onChange={(e) => setLogSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10 text-xs font-semibold text-slate-600 placeholder-slate-400"
            />
          </div>

          <div className="flex gap-2 items-center">
            <Filter size={16} className="text-slate-400 shrink-0" />
            <select
              value={logCategoryFilter}
              onChange={(e) => setLogCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none text-xs font-semibold text-slate-600"
            >
              <option value="">All Logs</option>
              <option value="LOGIN">Login History Only</option>
              <option value="SYSTEM">System events</option>
              <option value="APPOINTMENT">Appointments</option>
              <option value="BILLING">Billing receipts</option>
              <option value="INVENTORY">Inventory status</option>
              <option value="LAB">Diagnostics & Labs</option>
            </select>
          </div>
        </div>

        {/* Logs Feed List */}
        <div className="flex flex-col gap-3.5 max-h-[60vh] overflow-y-auto pr-2">
          {filteredLogs.length > 0 ? (
            filteredLogs.map((log) => (
              <div 
                key={log.id} 
                className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 p-4 rounded-2xl bg-white border border-slate-100 hover:shadow-md hover:border-slate-200 transition-all"
              >
                <div className="flex items-start gap-3">
                  <span className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${
                    log.category === 'LOGIN' ? 'bg-emerald-500' :
                    log.category === 'BILLING' ? 'bg-green-500' :
                    log.category === 'APPOINTMENT' ? 'bg-blue-500' :
                    log.category === 'LAB' ? 'bg-purple-500' :
                    log.category === 'INVENTORY' ? 'bg-orange-500' : 'bg-slate-400'
                  }`} />
                  <div>
                    <p className="text-xs font-bold text-slate-700">{log.activity}</p>
                    <span className="text-[10px] text-slate-400">
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>

                <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase self-start sm:self-center tracking-wider ${
                  log.category === 'LOGIN' ? 'bg-emerald-50 text-emerald-600' :
                  log.category === 'BILLING' ? 'bg-green-50 text-green-600' :
                  log.category === 'APPOINTMENT' ? 'bg-blue-50 text-blue-600' :
                  log.category === 'LAB' ? 'bg-purple-50 text-purple-600' :
                  log.category === 'INVENTORY' ? 'bg-orange-50 text-orange-600' : 'bg-slate-100 text-slate-600'
                }`}>
                  {log.category}
                </span>
              </div>
            ))
          ) : (
            <div className="py-20 text-center italic text-slate-400">No activity feed items matching criteria.</div>
          )}
        </div>
        </div>
      </div>
    );
  }

  // --- VIEW: STATS OVERVIEW & SUBTABS ---
  const revenueData = [
    { name: 'Mon', revenue: (stats?.revenue || 100000) * 0.2 },
    { name: 'Tue', revenue: (stats?.revenue || 100000) * 0.35 },
    { name: 'Wed', revenue: (stats?.revenue || 100000) * 0.5 },
    { name: 'Thu', revenue: (stats?.revenue || 100000) * 0.7 },
    { name: 'Fri', revenue: (stats?.revenue || 100000) * 0.85 },
    { name: 'Sat', revenue: stats?.revenue || 100000 },
  ];

  const departmentData = [
    { name: 'Cardiology', value: 30 },
    { name: 'Neurology', value: 15 },
    { name: 'Pediatrics', value: 25 },
    { name: 'Orthopedics', value: 20 },
    { name: 'ICU Wards', value: stats?.occupiedBeds || 4 },
  ];

  return (
    <div className="flex flex-col gap-6 h-full pb-12">
      {/* Top User Profile Card */}
      <UserProfileCard user={user} />

      {/* Sub Tabs Navigation */}
      <div className="flex gap-2.5 overflow-x-auto pb-1 border-b border-slate-100">
        <button
          onClick={() => setActiveSubTab('overview')}
          className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-all ${
            activeSubTab === 'overview' ? 'bg-[#0A4D8C] text-white shadow-sm' : 'text-slate-500 hover:bg-slate-50'
          }`}
        >
          Overview Statistics
        </button>
        <button
          onClick={() => setActiveSubTab('hospital')}
          className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-all ${
            activeSubTab === 'hospital' ? 'bg-[#0A4D8C] text-white shadow-sm' : 'text-slate-500 hover:bg-slate-50'
          }`}
        >
          Hospital & Wards
        </button>
        <button
          onClick={() => setActiveSubTab('inventory')}
          className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-all ${
            activeSubTab === 'inventory' ? 'bg-[#0A4D8C] text-white shadow-sm' : 'text-slate-500 hover:bg-slate-50'
          }`}
        >
          Inventory Catalog
        </button>
        <button
          onClick={() => setActiveSubTab('settings')}
          className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-all ${
            activeSubTab === 'settings' ? 'bg-[#0A4D8C] text-white shadow-sm' : 'text-slate-500 hover:bg-slate-50'
          }`}
        >
          Settings & Maintenance
        </button>
      </div>

      {activeSubTab === 'overview' && (
        <>
          {/* Overview Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="p-5 rounded-2xl glass-card flex items-center justify-between border border-slate-100">
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Patients</span>
                <span className="text-2xl font-extrabold text-slate-800">{stats.totalPatients}</span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0A4D8C] flex items-center justify-center shrink-0">
                <Users size={20} />
              </div>
            </div>

            <div className="p-5 rounded-2xl glass-card flex items-center justify-between border border-slate-100">
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Doctors Count</span>
                <span className="text-2xl font-extrabold text-slate-800">{stats.totalDoctors}</span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-teal-50 text-[#00A6B4] flex items-center justify-center shrink-0">
                <UserCheck size={20} />
              </div>
            </div>

            <div className="p-5 rounded-2xl glass-card flex items-center justify-between border border-slate-100">
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Revenue (INR)</span>
                <span className="text-2xl font-extrabold text-slate-800">₹{stats.revenue.toLocaleString()}</span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-green-50 text-[#16A34A] flex items-center justify-center shrink-0">
                <CircleDollarSign size={20} />
              </div>
            </div>

            <div className="p-5 rounded-2xl glass-card flex items-center justify-between border border-slate-100">
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Beds Available</span>
                <span className="text-2xl font-extrabold text-slate-800">{stats.availableBeds} / {stats.totalBeds}</span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-500 flex items-center justify-center shrink-0">
                <HeartPulse size={20} />
              </div>
            </div>
          </div>

          {/* Grid Charts */}
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 p-6 rounded-2xl glass-card border border-slate-100 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-[#0A4D8C] text-sm uppercase tracking-wider">Revenue Growth Trend</h4>
                <span className="text-xs font-bold text-green-600 flex items-center gap-1">
                  <TrendingUp size={14} /> +12% this week
                </span>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={revenueData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0A4D8C" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#0A4D8C" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <Tooltip />
                    <Area type="monotone" dataKey="revenue" stroke="#0A4D8C" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="p-6 rounded-2xl glass-card border border-slate-100 flex flex-col gap-4">
              <h4 className="font-bold text-[#0A4D8C] text-sm uppercase tracking-wider">Department Inpatient Rates</h4>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={departmentData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                    <Tooltip />
                    <Bar dataKey="value" fill="#00A6B4" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Warnings & Recent Activity Log */}
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl glass-card border border-slate-100 flex flex-col gap-4">
              <h4 className="font-bold text-[#0A4D8C] text-sm uppercase tracking-wider flex items-center gap-2">
                <Pill size={18} /> Medicine Inventory Status
              </h4>
              <div className="flex-1 flex flex-col gap-4 justify-center">
                <div className="flex justify-between items-center p-3.5 rounded-xl bg-orange-50 border border-orange-100">
                  <div className="flex items-center gap-3">
                    <ShieldAlert className="text-orange-500 shrink-0" size={18} />
                    <span className="text-xs font-semibold text-slate-700">Low Stock Warnings</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-600 font-bold text-xs">
                    {stats.lowStockCount} items
                  </span>
                </div>
                
                <div className="flex justify-between items-center p-3.5 rounded-xl bg-[#F7FBFF] border border-slate-100">
                  <span className="text-xs font-semibold text-slate-600">Active Pharmacy Catalog</span>
                  <span className="font-bold text-slate-800 text-sm">{medicines.length} medicines</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-2 p-6 rounded-2xl glass-card border border-slate-100 flex flex-col gap-4">
              <h4 className="font-bold text-[#0A4D8C] text-sm uppercase tracking-wider flex items-center gap-2">
                <ClipboardList size={18} /> Recent Activity Feed
              </h4>
              <div className="max-h-60 overflow-y-auto flex flex-col gap-3 pr-2">
                {logs.length > 0 ? (
                  logs.slice(0, 10).map((log) => (
                    <div key={log.id} className="flex justify-between items-start gap-4 p-2.5 rounded-lg hover:bg-slate-50 transition-colors border-b border-slate-50">
                      <div className="flex gap-2">
                        <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                          log.category === 'LOGIN' ? 'bg-emerald-500' :
                          log.category === 'BILLING' ? 'bg-green-500' :
                          log.category === 'APPOINTMENT' ? 'bg-blue-500' :
                          log.category === 'LAB' ? 'bg-purple-500' : 'bg-slate-400'
                        }`} />
                        <p className="text-xs font-medium text-slate-600">{log.activity}</p>
                      </div>
                      <span className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">
                        {log.category}
                      </span>
                    </div>
                  ))
                ) : (
                  <span className="text-xs text-slate-400 italic">No activity registered.</span>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {activeSubTab === 'hospital' && (
        <div className="grid md:grid-cols-2 gap-6">
          {/* Bed Occupancy Grid */}
          <div className="p-6 rounded-3xl glass-card border border-slate-100 flex flex-col gap-4 shadow-sm">
            <h4 className="font-bold text-[#0A4D8C] text-sm uppercase tracking-wider flex items-center gap-2">
              <Building size={18} /> Ward & Bed Occupancy
            </h4>
            <div className="flex flex-col gap-3">
              <div className="flex justify-between items-center p-3 rounded-2xl bg-orange-50/50 border border-orange-100/50 text-xs font-bold">
                <span className="text-slate-600">ICU Wards (B-ICU-*)</span>
                <span className="text-[#0A4D8C]">
                  {stats.icuBedsOccupied} occupied / 3 total
                </span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-2xl bg-blue-50/50 border border-blue-100/50 text-xs font-bold">
                <span className="text-slate-600">Private Rooms (B-PVT-*)</span>
                <span className="text-[#0A4D8C]">
                  {stats.privateBedsOccupied} occupied / 2 total
                </span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-2xl bg-teal-50/50 border border-teal-100/50 text-xs font-bold">
                <span className="text-slate-600">General Wards (B-GEN-*)</span>
                <span className="text-[#0A4D8C]">
                  {stats.generalBedsOccupied} occupied / 4 total
                </span>
              </div>
            </div>
          </div>

          {/* Doctor Schedules */}
          <div className="p-6 rounded-3xl glass-card border border-slate-100 flex flex-col gap-4 shadow-sm">
            <h4 className="font-bold text-[#0A4D8C] text-sm uppercase tracking-wider flex items-center gap-2">
              <CalendarDays size={18} /> Shift & Staff Scheduling
            </h4>
            <div className="text-xs text-slate-500 font-semibold flex flex-col gap-3">
              <div className="p-3 border-b border-slate-50 flex justify-between">
                <span>Morning Shift (08:00 AM - 04:00 PM)</span>
                <span className="font-bold text-slate-700">D101, N101, R101</span>
              </div>
              <div className="p-3 border-b border-slate-50 flex justify-between">
                <span>Evening Shift (04:00 PM - 12:00 AM)</span>
                <span className="font-bold text-slate-700">D102, PH101</span>
              </div>
              <div className="p-3 flex justify-between">
                <span>Night Shift (12:00 AM - 08:00 AM)</span>
                <span className="font-bold text-slate-700">L101, On-Call Staff</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeSubTab === 'inventory' && (
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1 p-6 rounded-3xl glass-card border border-slate-100 flex flex-col gap-4 shadow-sm">
            <h4 className="font-bold text-[#0A4D8C] text-sm uppercase tracking-wider flex items-center gap-2">
              <Pill size={18} /> Medicine Inventory Catalogue
            </h4>
            <div className="overflow-x-auto text-xs font-semibold">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase text-[10px]">
                    <th className="py-2.5">Name</th>
                    <th className="py-2.5">Category</th>
                    <th className="py-2.5">Stock Quantity</th>
                    <th className="py-2.5">Threshold</th>
                    <th className="py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {medicines.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50/50">
                      <td className="py-3 font-bold text-slate-700">{m.name}</td>
                      <td className="py-3 text-slate-500">{m.category}</td>
                      <td className="py-3 text-slate-800 font-bold">{m.stockQuantity} units</td>
                      <td className="py-3 text-slate-400">{m.lowStockThreshold}</td>
                      <td className="py-3 text-right">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                          m.stockQuantity < m.lowStockThreshold ? 'bg-orange-50 text-orange-600' : 'bg-emerald-50 text-emerald-600'
                        }`}>
                          {m.stockQuantity < m.lowStockThreshold ? 'Low Stock' : 'Good'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Purchase Requests */}
          <div className="w-full lg:w-80 p-6 rounded-3xl glass-card border border-slate-100 flex flex-col gap-4 shadow-sm self-start">
            <h4 className="font-bold text-[#0A4D8C] text-sm uppercase tracking-wider flex items-center gap-2">
              <ClipboardList size={18} /> Log Purchase Order
            </h4>
            <p className="text-xs text-slate-400">File procurement order details for expired or low stock medicines.</p>
            <form onSubmit={handleSendPurchaseRequest} className="flex flex-col gap-3">
              <textarea
                rows={4}
                required
                placeholder="e.g. Paracetamol 650mg - 200 boxes&#10;Lipid test tubes - 50 sets"
                value={purchaseRequestText}
                onChange={(e) => setPurchaseRequestText(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/20 text-xs font-semibold"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#0A4D8C] hover:bg-[#083c6d] text-white text-xs font-bold transition-all"
              >
                Send Request
              </button>
            </form>
          </div>
        </div>
      )}

      {activeSubTab === 'settings' && (
        <div className="grid md:grid-cols-2 gap-6">
          {/* Hospital Profile Form */}
          <form onSubmit={handleSaveHospSettings} className="p-6 rounded-3xl glass-card border border-slate-100 flex flex-col gap-4 shadow-sm">
            <h4 className="font-bold text-[#0A4D8C] text-sm uppercase tracking-wider flex items-center gap-2">
              <Building size={18} /> Hospital Gateway Settings
            </h4>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Hospital Name</label>
                <input
                  type="text"
                  value={hospName}
                  onChange={(e) => setHospName(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Contact Phone</label>
                <input
                  type="text"
                  value={hospPhone}
                  onChange={(e) => setHospPhone(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Email Address</label>
              <input
                type="email"
                value={hospEmail}
                onChange={(e) => setHospEmail(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Physical Address</label>
              <input
                type="text"
                value={hospAddress}
                onChange={(e) => setHospAddress(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700"
              />
            </div>

            <button type="submit" className="w-full mt-2 py-2.5 rounded-xl bg-[#0a4d8c] text-white text-xs font-bold">
              Save Settings
            </button>
          </form>

          {/* Database Backup & Role Permissions check */}
          <div className="flex flex-col gap-6">
            <div className="p-6 rounded-3xl glass-card border border-slate-100 flex flex-col gap-4 shadow-sm">
              <h4 className="font-bold text-[#0A4D8C] text-sm uppercase tracking-wider flex items-center gap-2">
                <Database size={18} /> Database Maintenance
              </h4>
              <p className="text-xs text-slate-400">Trigger standard database configuration dump or execute tables optimization operations.</p>
              <button
                onClick={triggerBackup}
                className="w-full py-3 rounded-xl bg-[#00A6B4] hover:bg-[#008f9c] text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
              >
                <Database size={16} /> Dump Database Backup (SQL)
              </button>
            </div>

            <div className="p-6 rounded-3xl glass-card border border-slate-100 flex flex-col gap-3 shadow-sm text-xs font-semibold">
              <h4 className="font-bold text-[#0A4D8C] text-sm uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck size={18} /> Role Permissions Preview
              </h4>
              <div className="flex justify-between items-center py-2 border-b border-slate-50">
                <span className="text-slate-600">Admin</span>
                <span className="text-emerald-500 font-bold">FULL CONTROL (CRUD)</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-50">
                <span className="text-slate-600">Doctor / Lab Tech</span>
                <span className="text-blue-500 font-bold">CONSULTATION / DIAGNOSTIC (WRITE)</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-slate-600">Patient</span>
                <span className="text-slate-400 font-bold">SELF PORTAL (VIEW ONLY)</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

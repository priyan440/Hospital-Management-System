import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { EcgLine } from '../components/EcgLine';
import { 
  HeartPulse, KeyRound, User2, Eye, EyeOff, ArrowLeft, 
  Mail, Phone, User, Copy, CheckCircle2, Lock, ShieldCheck 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const { showNotification } = useNotification();
  const navigate = useNavigate();

  // Navigation views: 'login' | 'register' | 'forgot'
  const [view, setView] = useState<'login' | 'register' | 'forgot'>('login');

  // --- LOGIN STATE ---
  const [hospitalId, setHospitalId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // --- REGISTER STATE ---
  const [regRole, setRegRole] = useState('PATIENT');
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regSpecialization, setRegSpecialization] = useState('');
  const [regAge, setRegAge] = useState('');
  const [regGender, setRegGender] = useState('Male');
  const [regAddress, setRegAddress] = useState('');
  const [generatedId, setGeneratedId] = useState<string | null>(null);
  const [isRegistering, setIsRegistering] = useState(false);

  // --- FORGOT PASSWORD STATE ---
  const [forgotStep, setForgotStep] = useState(1);
  const [forgotId, setForgotId] = useState('');
  const [forgotPhone, setForgotPhone] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [sentOtp, setSentOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newConfirmPassword, setNewConfirmPassword] = useState('');
  const [isResetting, setIsResetting] = useState(false);

  // --- ACTIONS ---
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hospitalId.trim() || !password.trim()) {
      showNotification('Please fill in all credentials.', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      const loggedUser = await login(hospitalId.trim(), password.trim());
      showNotification(`Welcome back, ${loggedUser.fullName}!`, 'success');
      navigate('/dashboard');
    } catch (err: any) {
      const errMsg = err.response?.data?.message || 'Authentication failed. Please verify credentials.';
      showNotification(errMsg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regPhone.trim() || !regPassword.trim()) {
      showNotification('Please fill in Name, Mobile, and Password.', 'warning');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      showNotification('Passwords do not match.', 'error');
      return;
    }

    setIsRegistering(true);
    try {
      const payload: any = {
        fullName: regName.trim(),
        phone: regPhone.trim(),
        email: regEmail.trim() || null,
        password: regPassword.trim(),
        role: regRole,
      };

      if (regRole === 'DOCTOR') {
        payload.specialization = regSpecialization.trim() || 'General Medicine';
      } else if (regRole === 'PATIENT') {
        payload.age = regAge ? parseInt(regAge) : null;
        payload.gender = regGender;
        payload.address = regAddress.trim() || null;
      }

      const res = await axios.post('http://localhost:8085/api/auth/register', payload);
      setGeneratedId(res.data.hospitalId);
      showNotification('Account created successfully!', 'success');
    } catch (err: any) {
      const errMsg = err.response?.data?.message || 'Registration failed.';
      showNotification(errMsg, 'error');
    } finally {
      setIsRegistering(false);
    }
  };

  const handleForgotVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotId.trim() || !forgotPhone.trim()) {
      showNotification('Please fill in Hospital ID and Mobile.', 'warning');
      return;
    }
    setIsResetting(true);
    try {
      const res = await axios.post('http://localhost:8085/api/auth/forgot-password/verify', {
        hospitalId: forgotId.trim(),
        phone: forgotPhone.trim()
      });
      setSentOtp(res.data.otp);
      showNotification(`Verification OTP sent: ${res.data.otp}`, 'success');
      setForgotStep(2);
    } catch (err: any) {
      const errMsg = err.response?.data?.message || 'Verification failed.';
      showNotification(errMsg, 'error');
    } finally {
      setIsResetting(false);
    }
  };

  const handleForgotOtpVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (forgotOtp.trim() === sentOtp) {
      showNotification('OTP Verified successfully.', 'success');
      setForgotStep(3);
    } else {
      showNotification('Invalid OTP. Please try again.', 'error');
    }
  };

  const handleForgotReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword.trim()) {
      showNotification('Please enter a new password.', 'warning');
      return;
    }
    if (newPassword !== newConfirmPassword) {
      showNotification('Passwords do not match.', 'error');
      return;
    }
    setIsResetting(true);
    try {
      await axios.post('http://localhost:8085/api/auth/forgot-password/reset', {
        hospitalId: forgotId.trim(),
        phone: forgotPhone.trim(),
        password: newPassword.trim()
      });
      showNotification('Password updated successfully. You can now login.', 'success');
      setView('login');
      setForgotStep(1);
      setForgotId('');
      setForgotPhone('');
      setForgotOtp('');
      setNewPassword('');
      setNewConfirmPassword('');
    } catch (err: any) {
      const errMsg = err.response?.data?.message || 'Password reset failed.';
      showNotification(errMsg, 'error');
    } finally {
      setIsResetting(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    showNotification('ID copied to clipboard!', 'info');
  };

  const resetRegisterFields = () => {
    setGeneratedId(null);
    setRegName('');
    setRegPhone('');
    setRegEmail('');
    setRegPassword('');
    setRegConfirmPassword('');
    setRegSpecialization('');
    setRegAge('');
    setRegAddress('');
    setRegGender('Male');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7FBFF] px-4 py-8 relative overflow-hidden">
      {/* Background Blobs */}
      <div className="absolute w-[400px] h-[400px] bg-[#0A4D8C]/5 rounded-full blur-[100px] top-10 left-10 pointer-events-none" />
      <div className="absolute w-[300px] h-[300px] bg-[#00A6B4]/5 rounded-full blur-[80px] bottom-10 right-10 pointer-events-none" />

      {/* Main glass card container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-lg p-8 rounded-3xl glass-panel relative z-10 border border-white/60 shadow-2xl flex flex-col items-center"
      >
        {/* Animated Brand Emblem */}
        <div className="w-16 h-16 rounded-2xl overflow-hidden shadow-lg shadow-[#0a4d8c20] mb-3 animate-float flex items-center justify-center bg-white p-1">
          <img src="/logo.png" alt="Logo" className="w-full h-full object-contain" />
        </div>

        <h2 className="text-2xl font-extrabold text-[#0A4D8C] tracking-wide mb-1">
          SP HOSPITALS
        </h2>
        
        {/* Subtitle depending on active view */}
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-4">
          {view === 'login' && 'Clinical Portal Gateway'}
          {view === 'register' && 'New User Registration'}
          {view === 'forgot' && 'Credential Recovery Desk'}
        </p>

        {/* ECG Line separator */}
        <div className="w-48 mb-6 opacity-80">
          <EcgLine color="#00A6B4" />
        </div>

        <AnimatePresence mode="wait">
          {/* VIEW: LOGIN */}
          {view === 'login' && (
            <motion.form
              key="login-form"
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 15 }}
              onSubmit={handleLoginSubmit}
              className="w-full flex flex-col gap-4.5"
            >
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider pl-1">
                  Hospital ID
                </label>
                <div className="relative flex items-center">
                  <User2 className="absolute left-3 text-slate-400" size={18} />
                  <input
                    type="text"
                    placeholder="e.g. D101, P101, R101, N101, ADMIN001"
                    value={hospitalId}
                    onChange={(e) => setHospitalId(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/20 focus:border-[#0A4D8C] text-sm text-slate-700 font-medium placeholder-slate-300 transition-all"
                  />
                </div>
                <span className="text-[10px] text-slate-400 italic pl-1">
                  Enter your system-assigned unique ID. No email required.
                </span>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider pl-1">
                  Password
                </label>
                <div className="relative flex items-center">
                  <KeyRound className="absolute left-3 text-slate-400" size={18} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-200 bg-white/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/20 focus:border-[#0A4D8C] text-sm text-slate-700 font-medium placeholder-slate-300 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 text-slate-400 hover:text-slate-600 focus:outline-none"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between px-1 text-xs">
                <label className="flex items-center gap-2 text-slate-500 font-semibold cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded text-[#0A4D8C] focus:ring-[#0A4D8C] border-slate-300"
                  />
                  Remember Me
                </label>
                <button
                  type="button"
                  onClick={() => setView('forgot')}
                  className="text-[#00A6B4] font-bold hover:underline"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-2 py-3.5 rounded-xl bg-gradient-to-r from-[#0A4D8C] to-[#00A6B4] text-white font-bold shadow-lg shadow-[#0a4d8c20] hover:shadow-xl hover:opacity-95 transition-all transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center"
              >
                {isSubmitting ? (
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  'Access Clinical Portal'
                )}
              </button>

              <div className="text-center mt-3 text-xs font-semibold text-slate-400">
                New User?{' '}
                <button
                  type="button"
                  onClick={() => {
                    resetRegisterFields();
                    setView('register');
                  }}
                  className="text-[#0A4D8C] hover:underline"
                >
                  Register here
                </button>
              </div>
            </motion.form>
          )}

          {/* VIEW: REGISTER */}
          {view === 'register' && (
            <motion.div
              key="register-form"
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              className="w-full"
            >
              {generatedId ? (
                /* Registration Success Screen */
                <div className="flex flex-col items-center text-center p-4">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center mb-4"
                  >
                    <CheckCircle2 size={40} />
                  </motion.div>
                  <h3 className="text-lg font-bold text-slate-800 mb-1">Registration Complete</h3>
                  <p className="text-xs text-slate-400 mb-6">Your account has been created. Use the generated ID below to login.</p>

                  <div className="bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 flex items-center gap-4 mb-8 w-full justify-between">
                    <div className="text-left">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block leading-none mb-1">Your Hospital ID</span>
                      <span className="text-2xl font-extrabold text-[#0A4D8C] tracking-wide">{generatedId}</span>
                    </div>
                    <button
                      onClick={() => copyToClipboard(generatedId)}
                      className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-[#0A4D8C] hover:bg-slate-50 transition-colors shadow-sm"
                      title="Copy ID"
                    >
                      <Copy size={18} />
                    </button>
                  </div>

                  <button
                    onClick={() => {
                      setView('login');
                      setHospitalId(generatedId);
                    }}
                    className="w-full py-3.5 rounded-xl bg-[#0A4D8C] text-white font-bold shadow-md hover:bg-[#083c6d] transition-all"
                  >
                    Proceed to Login
                  </button>
                </div>
              ) : (
                /* Registration Form */
                <form onSubmit={handleRegisterSubmit} className="w-full flex flex-col gap-3.5">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1">
                        Select Role
                      </label>
                      <select
                        value={regRole}
                        onChange={(e) => setRegRole(e.target.value)}
                        className="w-full px-3 py-3 rounded-xl border border-slate-200 bg-white/70 focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/20 text-sm text-slate-700 font-semibold"
                      >
                        <option value="PATIENT">Patient</option>
                        <option value="DOCTOR">Doctor</option>
                        <option value="NURSE">Nurse</option>
                        <option value="RECEPTIONIST">Receptionist</option>
                        <option value="PHARMACIST">Pharmacist</option>
                        <option value="LABORATORY">Lab Technician</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1">
                        Full Name
                      </label>
                      <div className="relative flex items-center">
                        <User className="absolute left-3 text-slate-400" size={16} />
                        <input
                          type="text"
                          required
                          placeholder="e.g. Dr. Alex Grey"
                          value={regName}
                          onChange={(e) => setRegName(e.target.value)}
                          className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 bg-white/70 text-sm text-slate-700"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1">
                        Mobile Number
                      </label>
                      <div className="relative flex items-center">
                        <Phone className="absolute left-3 text-slate-400" size={16} />
                        <input
                          type="text"
                          required
                          placeholder="+1 (555) 000-0000"
                          value={regPhone}
                          onChange={(e) => setRegPhone(e.target.value)}
                          className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 bg-white/70 text-sm text-slate-700"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1">
                        Email Address
                      </label>
                      <div className="relative flex items-center">
                        <Mail className="absolute left-3 text-slate-400" size={16} />
                        <input
                          type="email"
                          placeholder="name@example.com"
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 bg-white/70 text-sm text-slate-700"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Role Conditional Fields */}
                  {regRole === 'DOCTOR' && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="flex flex-col gap-1.5"
                    >
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1">
                        Doctor Specialization
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Cardiology, Pediatrics"
                        value={regSpecialization}
                        onChange={(e) => setRegSpecialization(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white/70 text-sm text-slate-700"
                      />
                    </motion.div>
                  )}

                  {regRole === 'PATIENT' && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="flex flex-col gap-3.5"
                    >
                      <div className="grid grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1">
                            Age
                          </label>
                          <input
                            type="number"
                            placeholder="32"
                            value={regAge}
                            onChange={(e) => setRegAge(e.target.value)}
                            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white/70 text-sm text-slate-700"
                          />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1">
                            Gender
                          </label>
                          <select
                            value={regGender}
                            onChange={(e) => setRegGender(e.target.value)}
                            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white/70 text-sm text-slate-700 font-semibold"
                          >
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1">
                          Home Address
                        </label>
                        <input
                          type="text"
                          placeholder="Street, City, State"
                          value={regAddress}
                          onChange={(e) => setRegAddress(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white/70 text-sm text-slate-700"
                        />
                      </div>
                    </motion.div>
                  )}

                  {/* Passwords */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1">
                        Password
                      </label>
                      <input
                        type="password"
                        required
                        placeholder="••••••••"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white/70 text-sm text-slate-700"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-1">
                        Confirm Password
                      </label>
                      <input
                        type="password"
                        required
                        placeholder="••••••••"
                        value={regConfirmPassword}
                        onChange={(e) => setRegConfirmPassword(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white/70 text-sm text-slate-700"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isRegistering}
                    className="w-full mt-3 py-3.5 rounded-xl bg-gradient-to-r from-[#0A4D8C] to-[#00A6B4] text-white font-bold shadow-md hover:opacity-95 transition-all flex items-center justify-center"
                  >
                    {isRegistering ? (
                      <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      'Create Account'
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setView('login')}
                    className="w-full py-2.5 text-xs text-slate-400 font-bold hover:text-slate-600 flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <ArrowLeft size={14} /> Back to Login Gateway
                  </button>
                </form>
              )}
            </motion.div>
          )}

          {/* VIEW: FORGOT PASSWORD */}
          {view === 'forgot' && (
            <motion.div
              key="forgot-form"
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              className="w-full"
            >
              {/* Recovery Form Steps */}
              {forgotStep === 1 && (
                /* Step 1: Input Hospital ID & Phone */
                <form onSubmit={handleForgotVerify} className="w-full flex flex-col gap-4.5">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider pl-1">
                      Hospital ID
                    </label>
                    <div className="relative flex items-center">
                      <User2 className="absolute left-3 text-slate-400" size={18} />
                      <input
                        type="text"
                        required
                        placeholder="e.g. D101, P101, R101"
                        value={forgotId}
                        onChange={(e) => setForgotId(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white/70 text-sm text-slate-700"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider pl-1">
                      Registered Mobile Number
                    </label>
                    <div className="relative flex items-center">
                      <Phone className="absolute left-3 text-slate-400" size={18} />
                      <input
                        type="text"
                        required
                        placeholder="+1 (555) 101-0002"
                        value={forgotPhone}
                        onChange={(e) => setForgotPhone(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white/70 text-sm text-slate-700"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isResetting}
                    className="w-full mt-2 py-3.5 rounded-xl bg-gradient-to-r from-[#0A4D8C] to-[#00A6B4] text-white font-bold shadow-md hover:opacity-95 transition-all flex items-center justify-center"
                  >
                    {isResetting ? (
                      <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      'Request OTP Verification'
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setView('login');
                      setForgotStep(1);
                    }}
                    className="w-full py-2.5 text-xs text-slate-400 font-bold hover:text-slate-600 flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <ArrowLeft size={14} /> Back to Login Gateway
                  </button>
                </form>
              )}

              {forgotStep === 2 && (
                /* Step 2: Enter OTP */
                <form onSubmit={handleForgotOtpVerify} className="w-full flex flex-col gap-4.5">
                  <div className="bg-blue-50/50 border border-blue-100 rounded-2xl p-4 text-center">
                    <ShieldCheck className="text-[#0A4D8C] mx-auto mb-2" size={24} />
                    <p className="text-xs font-bold text-slate-700">Verification Code Required</p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      A mock verification OTP has been triggered for phone: <span className="font-bold text-slate-700">{forgotPhone}</span>
                    </p>
                    
                    {/* OTP Banner Box for Demo convenience */}
                    <div className="mt-3 py-1.5 px-3 rounded-lg bg-blue-100/70 border border-blue-200 inline-block">
                      <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block">Mock OTP Received</span>
                      <span className="text-lg font-black text-[#0A4D8C] tracking-widest">{sentOtp}</span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider pl-1">
                      Enter 6-Digit OTP
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 123456"
                      maxLength={6}
                      value={forgotOtp}
                      onChange={(e) => setForgotOtp(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white/70 text-center tracking-[8px] font-extrabold text-lg text-slate-700"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full mt-2 py-3.5 rounded-xl bg-gradient-to-r from-[#0A4D8C] to-[#00A6B4] text-white font-bold shadow-md transition-all"
                  >
                    Confirm Code
                  </button>

                  <button
                    type="button"
                    onClick={() => setForgotStep(1)}
                    className="w-full py-2.5 text-xs text-slate-400 font-bold hover:text-slate-600 flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <ArrowLeft size={14} /> Back to Phone Input
                  </button>
                </form>
              )}

              {forgotStep === 3 && (
                /* Step 3: Choose New Password */
                <form onSubmit={handleForgotReset} className="w-full flex flex-col gap-4.5">
                  <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-4 text-center">
                    <Lock className="text-emerald-500 mx-auto mb-2" size={24} />
                    <p className="text-xs font-bold text-slate-700">Set New Security Access</p>
                    <p className="text-[11px] text-slate-400 mt-1">Credentials verified. Enter your new password below.</p>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider pl-1">
                      New Password
                    </label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white/70 text-sm text-slate-700"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider pl-1">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={newConfirmPassword}
                      onChange={(e) => setNewConfirmPassword(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white/70 text-sm text-slate-700"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isResetting}
                    className="w-full mt-2 py-3.5 rounded-xl bg-[#0A4D8C] hover:bg-[#083c6d] text-white font-bold shadow-md transition-all flex items-center justify-center"
                  >
                    {isResetting ? (
                      <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      'Save Password'
                    )}
                  </button>
                </form>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

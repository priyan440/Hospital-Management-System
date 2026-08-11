import React from 'react';
import { useNavigate } from 'react-router-dom';
import { EcgLine } from '../components/EcgLine';
import { 
  Heart, Calendar, ShieldCheck, Award, ChevronRight, 
  PhoneCall, MapPin, Mail, Sparkles, Building2, UserCheck
} from 'lucide-react';
import { motion } from 'framer-motion';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FBFF] overflow-x-hidden relative">
      {/* Decorative floating blurred background shapes */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-sky-200/40 rounded-full blur-[120px] pointer-events-none -z-10" />
      <div className="absolute bottom-10 left-0 w-[400px] h-[400px] bg-[#00a6b412] rounded-full blur-[100px] pointer-events-none -z-10" />

      {/* Top Navbar */}
      <header className="px-6 py-4 glass-panel sticky top-0 z-50 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="Logo" className="w-10 h-10 object-contain rounded-xl shadow-xs" />
          <div className="flex flex-col">
            <span className="font-extrabold text-[#0A4D8C] tracking-wide text-lg">SP HOSPITALS</span>
            <span className="text-[9px] text-[#00A6B4] font-bold tracking-widest uppercase">Caring for Life</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/login')}
            className="px-5 py-2.5 rounded-xl text-[#0A4D8C] font-semibold hover:bg-slate-50 transition-colors"
          >
            Portal Login
          </button>
          <button 
            onClick={() => navigate('/login')}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0A4D8C] to-[#00A6B4] text-white font-semibold shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5"
          >
            Book Appointment
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-6 py-20 relative">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto flex flex-col items-center"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 text-[#0A4D8C] text-xs font-bold mb-6 border border-blue-100 animate-float">
            <Sparkles size={14} /> Trust, Excellence & Compassionate Care
          </div>

          <h2 className="text-4xl sm:text-6xl font-extrabold text-slate-800 leading-tight mb-4">
            SP HOSPITALS
          </h2>
          <p className="text-lg sm:text-2xl text-[#00A6B4] font-medium tracking-wide mb-8 italic">
            "Caring for Life, Healing with Compassion"
          </p>

          <p className="text-sm sm:text-lg text-slate-500 max-w-2xl mb-10 leading-relaxed">
            Welcome to SP Hospitals, a world-class healthcare institution dedicated to providing state-of-the-art diagnostics, treatments, and intensive therapies led by globally recognized physicians.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 mb-16">
            <button
              onClick={() => navigate('/login')}
              className="px-8 py-4 rounded-xl bg-[#0A4D8C] text-white font-bold shadow-lg shadow-blue-900/10 hover:shadow-xl hover:bg-blue-800 transition-all flex items-center gap-2 group"
            >
              Portal Login <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => navigate('/login')}
              className="px-8 py-4 rounded-xl glass-card text-slate-700 font-bold border border-slate-200 hover:bg-white/80 hover:border-slate-300 transition-all"
            >
              Emergency Admission
            </button>
          </div>
        </motion.div>

        {/* ECG Line visual overlay */}
        <div className="w-full max-w-xl mx-auto">
          <EcgLine color="#00A6B4" />
        </div>
      </section>

      {/* Hospital Stats Cards */}
      <section className="py-12 bg-white border-y border-slate-100">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="text-center">
            <p className="text-3xl font-extrabold text-[#0A4D8C]">45+</p>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mt-1">Specialists</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-extrabold text-[#0A4D8C]">99.8%</p>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mt-1">Success Rate</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-extrabold text-[#0A4D8C]">150+</p>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mt-1">Smart Beds</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-extrabold text-[#0A4D8C]">24 / 7</p>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mt-1">Emergency Care</p>
          </div>
        </div>
      </section>

      {/* Why Choose Us features */}
      <section className="py-20 max-w-6xl mx-auto px-6">
        <h3 className="text-2xl sm:text-3xl font-bold text-center text-slate-800 mb-12">
          Enterprise Health Infrastructure
        </h3>
        
        <div className="grid md:grid-cols-3 gap-8">
          <div className="p-6 rounded-2xl glass-card flex flex-col gap-4 border border-slate-100">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#0A4D8C] flex items-center justify-center">
              <ShieldCheck size={24} />
            </div>
            <h4 className="font-bold text-slate-800 text-lg">Integrated Patient Portal</h4>
            <p className="text-sm text-slate-400 leading-relaxed">
              Book consultations, download cryptographic PDF invoices, prescription seals, and review laboratory diagnostics securely.
            </p>
          </div>

          <div className="p-6 rounded-2xl glass-card flex flex-col gap-4 border border-slate-100">
            <div className="w-12 h-12 rounded-xl bg-teal-50 text-[#00A6B4] flex items-center justify-center">
              <Calendar size={24} />
            </div>
            <h4 className="font-bold text-slate-800 text-lg">Automated Department Queues</h4>
            <p className="text-sm text-slate-400 leading-relaxed">
              Instant appointment token generation reduces waiting times. Realtime notification keeps lab techs and pharmacists synced.
            </p>
          </div>

          <div className="p-6 rounded-2xl glass-card flex flex-col gap-4 border border-slate-100">
            <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-500 flex items-center justify-center">
              <Award size={24} />
            </div>
            <h4 className="font-bold text-slate-800 text-lg">Sealed Digital PDF Records</h4>
            <p className="text-sm text-slate-400 leading-relaxed">
              Every document is signed by our clinicians, containing authentication QR codes for rapid outpatient checks.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-slate-900 text-slate-400 py-12 px-6 border-t border-slate-800">
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-8 mb-8">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2 text-white">
              <Heart size={20} fill="#00A6B4" stroke="#00A6B4" />
              <span className="font-bold text-lg">SP HOSPITALS</span>
            </div>
            <p className="text-xs text-slate-500">
              "Caring for Life, Healing with Compassion"<br />
              Enterprise healthcare systems provider.
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            <h5 className="text-white font-semibold text-sm">Contact Desk</h5>
            <div className="flex items-center gap-2 text-xs">
              <PhoneCall size={14} className="text-[#00A6B4]" /> +1 (555) 123-4567
            </div>
            <div className="flex items-center gap-2 text-xs">
              <Mail size={14} className="text-[#00A6B4]" /> contact@sphospitals.com
            </div>
            <div className="flex items-center gap-2 text-xs">
              <MapPin size={14} className="text-[#00A6B4]" /> 123 Healthcare Blvd, Medical District
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <h5 className="text-white font-semibold text-sm">Quick Links</h5>
            <button onClick={() => navigate('/login')} className="text-left text-xs hover:text-white transition-colors">Staff Login</button>
            <button onClick={() => navigate('/login')} className="text-left text-xs hover:text-white transition-colors">Patient Admission Portal</button>
            <button onClick={() => navigate('/login')} className="text-left text-xs hover:text-white transition-colors">Careers & Internship</button>
          </div>
        </div>
        
        <div className="max-w-6xl mx-auto pt-8 border-t border-slate-800 text-center text-xs text-slate-600">
          &copy; {new Date().getFullYear()} SP HOSPITALS. All Rights Reserved. Cryptographic portal gateway.
        </div>
      </footer>
    </div>
  );
};

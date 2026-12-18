import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../../config';
import { Bot, Send, ShieldAlert, ShieldCheck, Calendar, ArrowRight } from 'lucide-react';

interface ChatMessage {
  sender: 'user' | 'bot';
  text: string;
  emergency?: boolean;
  recommendedDepartment?: string;
  recommendedDoctors?: any[];
  followUpQuestions?: string[];
  suggestedAction?: { label: string; path: string };
}

export const PatientMediKioskPage: React.FC = () => {
  const navigate = useNavigate();
  const [authorized, setAuthorized] = useState(true);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: 'bot',
      text: 'Hello! I am MediKiosk AI, your SP Hospitals virtual care assistant. I can help triage symptoms to the right department, summarize your authorized medical records, or guide you to book an appointment.',
      followUpQuestions: [
        'Summarize my medical records and appointments',
        'I have chest pain and shortness of breath',
        'I have a persistent headache and dizziness',
        'Which department should I visit for knee pain?',
      ],
    },
  ]);

  const sendMessage = async (textToSend?: string) => {
    const msg = (textToSend ?? input).trim();
    if (!msg || loading) return;

    setMessages(prev => [...prev, { sender: 'user', text: msg }]);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        `${API_BASE_URL}/medikiosk/chat`,
        { message: msg, authorized },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = res.data;
      setMessages(prev => [
        ...prev,
        {
          sender: 'bot',
          text: data.reply,
          emergency: data.emergency,
          recommendedDepartment: data.recommendedDepartment,
          recommendedDoctors: data.recommendedDoctors,
          followUpQuestions: data.followUpQuestions,
          suggestedAction: data.suggestedAction,
        },
      ]);
    } catch {
      setMessages(prev => [
        ...prev,
        { sender: 'bot', text: 'Unable to reach MediKiosk AI right now. Please try again or contact reception.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Bot size={22} className="text-teal-600" /> MediKiosk AI Health Assistant
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Adaptive symptom navigation, department routing, and authorized record summaries</p>
        </div>
        <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer">
          <input type="checkbox" checked={authorized} onChange={e => setAuthorized(e.target.checked)} className="rounded text-[#0B3B69]" />
          <ShieldCheck size={14} className="text-teal-600" /> Authorize Record Access
        </label>
      </div>

      {/* Disclaimer */}
      <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-2.5 text-xs text-amber-800 flex items-center gap-2">
        <ShieldAlert size={15} className="shrink-0" />
        <span><strong>Clinical Notice:</strong> MediKiosk AI does not confirm diagnoses or prescribe medication. Always consult a licensed SP Hospitals physician.</span>
      </div>

      {/* Chat Container */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs flex flex-col h-[540px] overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] rounded-xl p-3.5 text-sm space-y-2.5 ${
                  m.sender === 'user'
                    ? 'bg-[#0B3B69] text-white'
                    : m.emergency
                    ? 'bg-rose-50 border border-rose-300 text-rose-900'
                    : 'bg-slate-50 border border-slate-200 text-slate-800'
                }`}
              >
                <p className="whitespace-pre-line leading-relaxed">{m.text}</p>

                {m.recommendedDoctors && m.recommendedDoctors.length > 0 && (
                  <div className="pt-2 space-y-1.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Recommended Specialists ({m.recommendedDepartment})
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {m.recommendedDoctors.map(d => (
                        <div key={d.hospitalId} className="bg-white p-2.5 rounded-lg border border-slate-200 flex items-center justify-between gap-2">
                          <div>
                            <p className="text-xs font-bold text-slate-900">Dr. {d.fullName}</p>
                            <p className="text-[11px] text-slate-500">{d.specialization} • ₹{d.consultationFee}</p>
                          </div>
                          <button
                            onClick={() => navigate('/patient/appointments')}
                            className="px-2 py-1 bg-[#0B3B69] text-white text-[11px] font-semibold rounded hover:bg-[#082d52]"
                          >
                            Book
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {m.suggestedAction && (
                  <button
                    onClick={() => navigate(m.suggestedAction!.path)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                      m.emergency ? 'bg-rose-600 text-white' : 'bg-teal-600 text-white'
                    }`}
                  >
                    <Calendar size={13} /> {m.suggestedAction.label} <ArrowRight size={13} />
                  </button>
                )}

                {m.followUpQuestions && m.followUpQuestions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {m.followUpQuestions.map((q, qi) => (
                      <button
                        key={qi}
                        onClick={() => sendMessage(q)}
                        className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-700 hover:border-[#0B3B69] hover:text-[#0B3B69]"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && <div className="text-xs text-slate-400">MediKiosk AI is analyzing...</div>}
        </div>

        <form
          onSubmit={e => { e.preventDefault(); sendMessage(); }}
          className="p-3 border-t border-slate-200 bg-slate-50 flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Describe your symptoms, ask about a prescription, or request a record summary..."
            className="flex-1 px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B3B69]/20"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-4 py-2.5 bg-[#0B3B69] text-white text-sm font-semibold rounded-lg hover:bg-[#082d52] disabled:opacity-50 inline-flex items-center gap-1.5"
          >
            <Send size={15} /> Send
          </button>
        </form>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL, REPORT_BASE_URL } from '../../config';
import { useNotification } from '../../context/NotificationContext';
import { ModulePageLayout, PageCard, StatusBadge, SkeletonRow, EmptyState } from '../../components/ModulePageLayout';
import { CreditCard, Download, RefreshCw, Check } from 'lucide-react';

export const PatientBillsPage: React.FC = () => {
  const { showNotification } = useNotification();
  const [bills, setBills] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [payingId, setPayingId] = useState<number | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('hms_token');
      const res = await axios.get(`${API_BASE_URL}/patient/bills`, { headers: { Authorization: `Bearer ${token}` } });
      setBills(res.data);
    } catch { } finally { setLoading(false); }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handlePay = async (billId: number) => {
    setPayingId(billId);
    try {
      const token = localStorage.getItem('hms_token');
      await axios.post(`${API_BASE_URL}/patient/bills/${billId}/pay`, {
        paymentMethod: 'UPI'
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      showNotification('Bill paid successfully via UPI Sandbox!', 'success');
      fetchData();
    } catch {
      showNotification('Failed to pay bill.', 'error');
    } finally {
      setPayingId(null);
    }
  };

  const total = bills.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
  const paid = bills.filter(b => b.status === 'PAID').reduce((sum, b) => sum + (b.totalAmount || 0), 0);
  const pending = total - paid;

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Patient Portal', path: '/patient/dashboard' }, { label: 'Bills & Payments' }]}
      title="Bills & Payments"
      subtitle="View all your hospital bills and pay them instantly online"
      actions={[{ label: 'Refresh', icon: <RefreshCw size={14} />, onClick: fetchData, variant: 'secondary' }]}
    >
      <div className="grid grid-cols-3 gap-4 mb-5">
        <PageCard><p className="text-2xl font-black text-slate-800">₹ {total.toLocaleString()}</p><p className="text-xs text-slate-500 font-semibold mt-1">Total Billed</p></PageCard>
        <PageCard><p className="text-2xl font-black text-emerald-600">₹ {paid.toLocaleString()}</p><p className="text-xs text-slate-500 font-semibold mt-1">Paid</p></PageCard>
        <PageCard><p className="text-2xl font-black text-red-600">₹ {pending.toLocaleString()}</p><p className="text-xs text-slate-500 font-semibold mt-1">Pending</p></PageCard>
      </div>

      <PageCard>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                {['Invoice', 'Date', 'Amount', 'Status', 'PDF', 'Action'].map(h => (
                  <th key={h} className="text-left text-[10px] font-bold text-slate-400 uppercase px-3 pb-2">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => <SkeletonRow key={i} cols={6} />)
              ) : bills.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <EmptyState message="No bills found" icon={<CreditCard size={36} className="text-slate-200" />} />
                  </td>
                </tr>
              ) : (
                bills.map(b => (
                  <tr key={b.id} className="border-b border-slate-50 hover:bg-slate-50">
                    <td className="px-3 py-2.5 text-xs font-bold text-[#0891B2] font-mono">INV{String(b.id).padStart(5, '0')}</td>
                    <td className="px-3 py-2.5 text-xs text-slate-500">{b.billingDate?.split('T')[0] || '--'}</td>
                    <td className="px-3 py-2.5 text-xs font-bold text-slate-700">₹ {b.totalAmount?.toLocaleString()}</td>
                    <td className="px-3 py-2.5">
                      <StatusBadge status={b.status || 'UNPAID'} />
                    </td>
                    <td className="px-3 py-2.5">
                      <button
                        onClick={() => window.open(`${REPORT_BASE_URL}/invoice/${b.id}`, '_blank')}
                        className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-50 text-slate-600 text-[10px] font-bold hover:bg-[#0A4D8C] hover:text-white transition-colors"
                      >
                        <Download size={10} /> PDF
                      </button>
                    </td>
                    <td className="px-3 py-2.5">
                      {b.status !== 'PAID' ? (
                        <button
                          onClick={() => handlePay(b.id)}
                          disabled={payingId === b.id}
                          className="flex items-center gap-1 px-3 py-1 rounded-lg bg-[#0891B2] text-white text-[10px] font-bold hover:bg-[#06738D] transition-colors disabled:opacity-50"
                        >
                          {payingId === b.id ? 'Paying...' : 'Pay Bill'}
                        </button>
                      ) : (
                        <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-0.5">
                          <Check size={12} /> Settled
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </PageCard>
    </ModulePageLayout>
  );
};

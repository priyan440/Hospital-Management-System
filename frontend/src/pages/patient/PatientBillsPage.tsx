import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { API_BASE_URL, REPORT_BASE_URL } from '../../config';
import { useNotification } from '../../context/NotificationContext';
import { StatCard, DataTable, StatusBadge, type ColumnDef } from '../../components/EnterpriseUI';
import { RazorpayCheckoutModal } from '../../components/RazorpayCheckoutModal';
import { Receipt, CreditCard, Download, CheckCircle2, Clock, RefreshCw } from 'lucide-react';

export const PatientBillsPage: React.FC = () => {
  const { showNotification } = useNotification();
  const [bills, setBills] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'invoices' | 'transactions'>('invoices');
  const [payBillId, setPayBillId] = useState<number | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      const [billRes, txRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/patient/bills`, { headers }),
        axios.get(`${API_BASE_URL}/payments/history`, { headers }).catch(() => ({ data: [] })),
      ]);
      setBills(billRes.data || []);
      setTransactions(txRes.data || []);
    } catch {
      showNotification('Failed to fetch billing records', 'error');
    } finally {
      setLoading(false);
    }
  }, [showNotification]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const unpaid = bills.filter(b => b.status !== 'PAID');
  const paid = bills.filter(b => b.status === 'PAID');
  const unpaidTotal = unpaid.reduce((s, b) => s + (b.totalAmount || 0), 0);
  const paidTotal = paid.reduce((s, b) => s + (b.totalAmount || 0), 0);

  const billCols: ColumnDef<any>[] = [
    { key: 'invoiceNumber', header: 'Invoice #', sortable: true, render: r => <span className="font-mono font-semibold text-[#0B3B69]">{r.invoiceNumber}</span> },
    { key: 'doctor', header: 'Doctor', render: r => r.doctor ? `Dr. ${r.doctor.fullName}` : 'Hospital Services' },
    { key: 'breakdown', header: 'Breakdown', render: r => (
      <span className="text-xs text-slate-500">
        Consult ₹{r.consultationFee || 0} • Lab ₹{r.labCharges || 0} • Med ₹{r.medicineCharges || 0}
      </span>
    )},
    { key: 'totalAmount', header: 'Total', sortable: true, render: r => <span className="font-bold text-slate-900">₹{r.totalAmount?.toLocaleString()}</span> },
    { key: 'status', header: 'Status', render: r => <StatusBadge status={r.status} /> },
    { key: 'actions', header: 'Actions', render: r => (
      <div className="flex items-center gap-2">
        {r.status !== 'PAID' && (
          <button
            onClick={() => setPayBillId(r.id)}
            className="inline-flex items-center gap-1 px-3 py-1 bg-[#0B3B69] text-white text-xs font-semibold rounded-md hover:bg-[#082d52]"
          >
            <CreditCard size={13} /> Pay Now
          </button>
        )}
        <a
          href={`${REPORT_BASE_URL}/invoice/${r.id}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 px-2.5 py-1 border border-slate-200 rounded-md text-xs font-semibold text-slate-600 hover:bg-slate-50"
        >
          <Download size={13} /> Invoice
        </a>
      </div>
    )},
  ];

  const txCols: ColumnDef<any>[] = [
    { key: 'transactionId', header: 'Transaction ID', sortable: true, render: r => <span className="font-mono font-semibold text-[#0B3B69]">{r.transactionId}</span> },
    { key: 'description', header: 'Description', render: r => <span className="text-xs">{r.description}</span> },
    { key: 'totalAmount', header: 'Total Paid', sortable: true, render: r => <span className="font-bold">₹{r.totalAmount}</span> },
    { key: 'paymentMethod', header: 'Method', render: r => r.paymentMethod || 'Online' },
    { key: 'status', header: 'Status', render: r => <StatusBadge status={r.status} /> },
    { key: 'refundStatus', header: 'Refund', render: r => r.refundStatus && r.refundStatus !== 'NONE' ? <StatusBadge status={r.refundStatus} /> : '—' },
    { key: 'receipt', header: 'Receipt', render: r => (
      r.status === 'SUCCESS' || r.status === 'REFUNDED' ? (
        <a
          href={`${REPORT_BASE_URL}/receipt/${r.transactionId}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 px-2.5 py-1 border border-slate-200 rounded-md text-xs font-semibold text-slate-600 hover:bg-slate-50"
        >
          <Download size={13} /> Receipt PDF
        </a>
      ) : <span className="text-xs text-slate-400">—</span>
    )},
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Bills & Online Payments</h2>
          <p className="text-xs text-slate-500 mt-0.5">Pay outstanding hospital, lab, or pharmacy invoices securely via Razorpay</p>
        </div>
        <button onClick={fetchData} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-white border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50">
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Outstanding Balance" value={`₹${unpaidTotal.toLocaleString()}`} subtitle={`${unpaid.length} unpaid invoice(s)`} icon={<Clock size={20} />} tone="amber" />
        <StatCard label="Total Paid" value={`₹${paidTotal.toLocaleString()}`} subtitle={`${paid.length} settled invoice(s)`} icon={<CheckCircle2 size={20} />} tone="emerald" />
        <StatCard label="Online Transactions" value={transactions.length} subtitle="Verified payment history" icon={<CreditCard size={20} />} tone="navy" />
      </div>

      <div className="flex items-center gap-2 border-b border-slate-200">
        <button
          onClick={() => setTab('invoices')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 flex items-center gap-1.5 ${tab === 'invoices' ? 'border-[#0B3B69] text-[#0B3B69]' : 'border-transparent text-slate-500'}`}
        >
          <Receipt size={14} /> Invoices ({bills.length})
        </button>
        <button
          onClick={() => setTab('transactions')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 flex items-center gap-1.5 ${tab === 'transactions' ? 'border-[#0B3B69] text-[#0B3B69]' : 'border-transparent text-slate-500'}`}
        >
          <CreditCard size={14} /> Payment History ({transactions.length})
        </button>
      </div>

      {tab === 'invoices' ? (
        <DataTable
          data={bills}
          columns={billCols}
          loading={loading}
          searchPlaceholder="Search invoice number..."
          searchFilter={(r, q) => (r.invoiceNumber || '').toLowerCase().includes(q)}
          emptyTitle="No invoices found"
          emptySubtitle="Your hospital, lab, and pharmacy invoices will appear here."
        />
      ) : (
        <DataTable
          data={transactions}
          columns={txCols}
          loading={loading}
          searchPlaceholder="Search transaction ID..."
          searchFilter={(r, q) => (r.transactionId || '').toLowerCase().includes(q) || (r.description || '').toLowerCase().includes(q)}
          emptyTitle="No payment transactions yet"
          emptySubtitle="Completed, pending, failed, and refunded transactions will appear here."
        />
      )}

      <RazorpayCheckoutModal
        open={payBillId !== null}
        onClose={() => setPayBillId(null)}
        billingRecordId={payBillId || undefined}
        paymentType="INVOICE"
        onSuccess={fetchData}
      />
    </div>
  );
};

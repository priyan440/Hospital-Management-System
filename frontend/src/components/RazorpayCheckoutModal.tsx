import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL, REPORT_BASE_URL } from '../config';
import { useNotification } from '../context/NotificationContext';
import { EnterpriseModal } from './EnterpriseUI';
import { ShieldCheck, CreditCard, CheckCircle2, Download, AlertCircle, Lock } from 'lucide-react';

interface RazorpayCheckoutModalProps {
  open: boolean;
  onClose: () => void;
  billingRecordId?: number;
  appointmentId?: number;
  amount?: number;
  paymentType?: 'CONSULTATION' | 'LAB' | 'PHARMACY' | 'HOSPITAL' | 'INVOICE';
  description?: string;
  onSuccess?: (transaction: any) => void;
}

export const RazorpayCheckoutModal: React.FC<RazorpayCheckoutModalProps> = ({
  open,
  onClose,
  billingRecordId,
  appointmentId,
  amount,
  paymentType = 'INVOICE',
  description,
  onSuccess,
}) => {
  const { showNotification } = useNotification();
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [order, setOrder] = useState<any>(null);
  const [method, setMethod] = useState<'UPI' | 'CARD' | 'NETBANKING'>('UPI');
  const [completedTx, setCompletedTx] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setOrder(null);
      setCompletedTx(null);
      setError(null);
      return;
    }
    const initOrder = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem('token');
        const res = await axios.post(
          `${API_BASE_URL}/payments/create-order`,
          { billingRecordId, appointmentId, amount, paymentType, description },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setOrder(res.data);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Could not initialize payment order.');
      } finally {
        setLoading(false);
      }
    };
    initOrder();
  }, [open, billingRecordId, appointmentId, amount, paymentType, description]);

  const handlePayNow = async () => {
    if (!order) return;
    setProcessing(true);
    setError(null);
    const token = localStorage.getItem('token');

    try {
      // If live Razorpay script is loaded & not sandbox, open Razorpay Checkout; otherwise use backend-signed sandbox flow
      if (!order.sandboxMode && (window as any).Razorpay) {
        const options = {
          key: order.keyId,
          amount: order.amountInPaise,
          currency: order.currency,
          name: 'SP HOSPITALS',
          description: order.description,
          order_id: order.orderId,
          handler: async (resp: any) => {
            await verifyWithBackend(order.orderId, resp.razorpay_payment_id, resp.razorpay_signature);
          },
          prefill: {
            name: order.patientName,
            email: order.patientEmail,
            contact: order.patientPhone,
          },
          theme: { color: '#0B3B69' },
        };
        const rzp = new (window as any).Razorpay(options);
        rzp.on('payment.failed', async () => {
          await axios.post(`${API_BASE_URL}/payments/fail`, { razorpayOrderId: order.orderId, reason: 'Gateway declined' }, { headers: { Authorization: `Bearer ${token}` } });
          setError('Payment failed at gateway.');
          setProcessing(false);
        });
        rzp.open();
      } else {
        await verifyWithBackend(order.orderId, order.sandboxPaymentId, order.sandboxSignature);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Payment processing failed.');
      setProcessing(false);
    }
  };

  const verifyWithBackend = async (razorpayOrderId: string, razorpayPaymentId: string, razorpaySignature: string) => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        `${API_BASE_URL}/payments/verify`,
        { razorpayOrderId, razorpayPaymentId, razorpaySignature, paymentMethod: method },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setCompletedTx(res.data);
      showNotification('Payment verified and receipt generated.', 'success');
      if (onSuccess) onSuccess(res.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Signature verification failed on server.');
    } finally {
      setProcessing(false);
    }
  };

  const handleSimulateFail = async () => {
    if (!order) return;
    const token = localStorage.getItem('token');
    await axios.post(
      `${API_BASE_URL}/payments/fail`,
      { razorpayOrderId: order.orderId, reason: 'Cancelled by patient' },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    showNotification('Payment marked as cancelled.', 'warning');
    onClose();
  };

  return (
    <EnterpriseModal
      open={open}
      onClose={onClose}
      title="SP Hospitals Secure Checkout"
      subtitle="Powered by Razorpay • Backend HMAC-SHA256 Verified"
    >
      {loading ? (
        <div className="py-10 text-center text-sm text-slate-500">Initializing secure payment order...</div>
      ) : error ? (
        <div className="space-y-4">
          <div className="p-4 rounded-lg bg-rose-50 border border-rose-200 flex items-start gap-3 text-rose-700 text-sm">
            <AlertCircle size={18} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
          <div className="flex justify-end">
            <button onClick={onClose} className="px-4 py-2 text-sm font-semibold bg-slate-100 rounded-lg">Close</button>
          </div>
        </div>
      ) : completedTx ? (
        <div className="space-y-5 text-center py-2">
          <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 size={26} />
          </div>
          <div>
            <h4 className="text-lg font-bold text-slate-900">Payment Verified</h4>
            <p className="text-xs text-slate-500 mt-1">Transaction ID: <span className="font-mono font-semibold text-slate-700">{completedTx.transactionId}</span></p>
          </div>
          <div className="bg-slate-50 rounded-lg p-4 text-left text-sm space-y-1.5 border border-slate-200">
            <div className="flex justify-between"><span className="text-slate-500">Amount Paid</span><span className="font-bold text-slate-900">₹{completedTx.totalAmount}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Method</span><span className="font-medium text-slate-700">{completedTx.paymentMethod}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Status</span><span className="font-semibold text-emerald-600">{completedTx.status}</span></div>
          </div>
          <div className="flex items-center justify-center gap-3">
            <a
              href={`${REPORT_BASE_URL}/receipt/${completedTx.transactionId}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#0B3B69] text-white text-sm font-semibold rounded-lg hover:bg-[#082d52]"
            >
              <Download size={15} /> Download PDF Receipt
            </a>
            <button onClick={onClose} className="px-4 py-2 text-sm font-semibold bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200">
              Done
            </button>
          </div>
        </div>
      ) : order ? (
        <div className="space-y-4">
          <div className="bg-slate-50 rounded-lg p-4 border border-slate-200 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-slate-500">Patient ID</span><span className="font-mono font-semibold">{order.patientId}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Description</span><span className="font-medium text-slate-800 text-right max-w-[240px]">{order.description}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Base Amount</span><span>₹{order.baseAmount}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Taxes (GST)</span><span>₹{order.taxAmount}</span></div>
            <div className="pt-2 border-t border-slate-200 flex justify-between text-base font-bold text-slate-900">
              <span>Total Payable</span><span>₹{order.amount}</span>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Select Payment Method</p>
            <div className="grid grid-cols-3 gap-2">
              {(['UPI', 'CARD', 'NETBANKING'] as const).map(m => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMethod(m)}
                  className={`py-2.5 px-3 rounded-lg border text-xs font-semibold transition-all ${
                    method === m ? 'border-[#0B3B69] bg-[#0B3B69]/5 text-[#0B3B69]' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 bg-teal-50/70 border border-teal-100 rounded-lg p-2.5">
            <ShieldCheck size={16} className="text-teal-700 shrink-0" />
            <span>Razorpay {order.sandboxMode ? 'Test Sandbox' : 'Live'} • Signature verified securely on backend</span>
          </div>

          <div className="flex items-center justify-between pt-2">
            <button type="button" onClick={handleSimulateFail} className="text-xs font-semibold text-slate-500 hover:text-rose-600">
              Cancel Payment
            </button>
            <button
              type="button"
              onClick={handlePayNow}
              disabled={processing}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0B3B69] text-white text-sm font-semibold rounded-lg hover:bg-[#082d52] disabled:opacity-50"
            >
              <Lock size={14} />
              <CreditCard size={15} />
              {processing ? 'Verifying...' : `Pay ₹${order.amount}`}
            </button>
          </div>
        </div>
      ) : null}
    </EnterpriseModal>
  );
};

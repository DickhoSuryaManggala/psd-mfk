import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { supabase } from '../lib/supabase';
import { Shield, Loader2, CheckCircle2, Building2, Smartphone, QrCode, X } from 'lucide-react';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  jobId: string;
}

export default function PaymentModal({ isOpen, onClose, jobId }: PaymentModalProps) {
  const { user } = useAuth();
  const { jobs, proposals, escrows, refreshData } = useData();
  const [paymentType, setPaymentType] = useState<'dp' | 'full'>('full');
  const [paymentMethod, setPaymentMethod] = useState('bank_transfer');
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen || !user) return null;

  const job = jobs.find(j => j.id === jobId);
  const proposal = proposals.find(p => p.jobId === jobId && p.status === 'accepted');
  const hasEscrow = escrows.some(e => e.jobId === jobId);

  if (!job || !proposal || hasEscrow) return null;

  const payAmount = paymentType === 'dp' ? Math.ceil(proposal.price * 0.5) : proposal.price;

  const paymentMethods = [
    { id: 'bank_transfer', label: 'Transfer Bank', icon: Building2, desc: 'BCA, BNI, BRI, Mandiri' },
    { id: 'ewallet', label: 'E-Wallet', icon: Smartphone, desc: 'GoPay, OVO, Dana' },
    { id: 'qris', label: 'QRIS', icon: QrCode, desc: 'Scan QR' },
  ];

  const handlePay = async () => {
    setProcessing(true);
    setError('');

    try {
      const { error: escrowError } = await supabase.from('escrows').insert({
        job_id: job.id,
        client_id: user.id,
        freelancer_id: proposal.freelancerId,
        total_amount: proposal.price,
        paid_amount: payAmount,
        payment_type: paymentType,
        status: 'frozen',
        payment_method: paymentMethod,
        notes: paymentType === 'dp' ? 'DP 50% - Sisa dibayar setelah selesai' : 'Pembayaran penuh',
      });

      if (escrowError) { setError('Gagal: ' + escrowError.message); setProcessing(false); return; }

      await supabase.from('transactions').insert({
        user_id: user.id,
        job_id: job.id,
        type: 'escrow_hold',
        amount: payAmount,
        payment_method: paymentMethod,
        description: `Pembayaran ${paymentType === 'dp' ? 'DP 50%' : 'Full'} untuk: ${job.title}`,
        status: 'success',
        reference_id: 'ESC-' + Date.now(),
      });

      const { data: wallet } = await supabase.from('wallets').select('*').eq('user_id', user.id).single();
      if (wallet) {
        await supabase.from('wallets').update({ balance: wallet.balance - payAmount }).eq('user_id', user.id);
      }

      await supabase.from('jobs').update({ status: 'active' }).eq('id', job.id);
      await refreshData();
      setSuccess(true);
      setTimeout(() => { setSuccess(false); onClose(); }, 2500);
    } catch (err) {
      setError('Terjadi kesalahan saat memproses pembayaran.');
    }
    setProcessing(false);
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Shield size={22} className="text-blue-600" />
            <h3 className="text-lg font-bold text-gray-800">Pembayaran Escrow</h3>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
        </div>

        {success ? (
          <div className="text-center py-8">
            <CheckCircle2 size={60} className="text-green-500 mx-auto mb-4" />
            <p className="text-lg font-bold text-gray-800">Pembayaran Berhasil!</p>
            <p className="text-sm text-gray-500 mt-1">Dana telah dibekukan di escrow. Freelancer bisa mulai bekerja.</p>
          </div>
        ) : (
          <>
            {error && <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg mb-4">{error}</div>}

            {/* Job Info */}
            <div className="bg-gray-50 rounded-lg p-4 mb-4">
              <p className="text-sm font-medium text-gray-800">{job.title}</p>
              <p className="text-xs text-gray-500 mt-1">Harga disepakati: <span className="font-bold text-gray-700">Rp {proposal.price.toLocaleString('id-ID')}</span></p>
            </div>

            {/* Payment Type */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Tipe Pembayaran</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setPaymentType('full')}
                  className={`p-3 rounded-lg border-2 text-left transition-all ${paymentType === 'full' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}
                >
                  <p className="text-sm font-medium">Full Payment</p>
                  <p className="text-xs text-gray-500">Bayar 100% di awal</p>
                  <p className="text-sm font-bold text-blue-600 mt-1">Rp {proposal.price.toLocaleString('id-ID')}</p>
                </button>
                <button
                  onClick={() => setPaymentType('dp')}
                  className={`p-3 rounded-lg border-2 text-left transition-all ${paymentType === 'dp' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}
                >
                  <p className="text-sm font-medium">DP 50%</p>
                  <p className="text-xs text-gray-500">Bayar setengah dulu</p>
                  <p className="text-sm font-bold text-blue-600 mt-1">Rp {Math.ceil(proposal.price * 0.5).toLocaleString('id-ID')}</p>
                </button>
              </div>
            </div>

            {/* Payment Method */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Metode Pembayaran</label>
              <div className="space-y-2">
                {paymentMethods.map(m => (
                  <button
                    key={m.id}
                    onClick={() => setPaymentMethod(m.id)}
                    className={`w-full flex items-center gap-3 p-3 rounded-lg border-2 transition-all ${paymentMethod === m.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}
                  >
                    <m.icon size={20} className={paymentMethod === m.id ? 'text-blue-600' : 'text-gray-400'} />
                    <div className="text-left">
                      <p className="text-sm font-medium">{m.label}</p>
                      <p className="text-xs text-gray-500">{m.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Summary */}
            <div className="bg-blue-50 rounded-lg p-4 mb-4 border border-blue-100">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Tipe</span>
                <span className="font-medium">{paymentType === 'dp' ? 'DP 50%' : 'Full Payment'}</span>
              </div>
              <div className="flex justify-between text-sm border-t border-blue-200 pt-2 mt-2">
                <span className="font-bold">Total Bayar</span>
                <span className="font-bold text-blue-700 text-lg">Rp {payAmount.toLocaleString('id-ID')}</span>
              </div>
              <p className="text-xs text-blue-600 mt-2 flex items-center gap-1">
                <Shield size={12} /> Dana dibekukan di escrow, cair setelah job selesai
              </p>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button onClick={onClose} className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg text-sm hover:bg-gray-50">Batal</button>
              <button
                onClick={handlePay}
                disabled={processing}
                className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2 font-medium"
              >
                {processing ? <Loader2 size={16} className="animate-spin" /> : <Shield size={16} />}
                {processing ? 'Memproses...' : 'Bayar & Bekukan Dana'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

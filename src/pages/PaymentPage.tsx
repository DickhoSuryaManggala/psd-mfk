import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { supabase } from '../lib/supabase';
import { Shield, CreditCard, Smartphone, QrCode, Building2, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

export default function PaymentPage() {
  const { user } = useAuth();
  const { jobs, proposals, escrows, getProfile, refreshData } = useData();
  const [showPayModal, setShowPayModal] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [paymentType, setPaymentType] = useState<'dp' | 'full'>('full');
  const [paymentMethod, setPaymentMethod] = useState('bank_transfer');
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  if (!user) return null;

  // Get jobs that need payment (status 'applied' = proposal accepted but not yet paid)
  const jobsNeedingPayment = jobs.filter(j => j.clientId === user.id && j.status === 'applied' && !escrows.some(e => e.jobId === j.id));

  // Get jobs where current user is freelancer with escrow
  const freelancerEscrows = escrows.filter(e => e.freelancerId === user.id);

  const selectedJob = jobs.find(j => j.id === selectedJobId);
  const selectedProposal = selectedJob ? proposals.find(p => p.jobId === selectedJob.id && p.status === 'accepted') : null;
  const payAmount = selectedProposal
    ? paymentType === 'dp' ? Math.ceil(selectedProposal.price * 0.5) : selectedProposal.price
    : 0;

  const handlePay = async () => {
    if (!selectedJob || !selectedProposal) return;
    setProcessing(true);
    setError('');

    try {
      // 1. Create escrow record
      const { error: escrowError } = await supabase.from('escrows').insert({
        job_id: selectedJob.id,
        client_id: user.id,
        freelancer_id: selectedProposal.freelancerId,
        total_amount: selectedProposal.price,
        paid_amount: payAmount,
        payment_type: paymentType,
        status: 'frozen',
        payment_method: paymentMethod,
        notes: paymentType === 'dp' ? 'DP 50% - Sisa dibayar setelah selesai' : 'Pembayaran penuh',
      });

      if (escrowError) {
        setError('Gagal membuat escrow: ' + escrowError.message);
        setProcessing(false);
        return;
      }

      // 2. Create transaction record
      await supabase.from('transactions').insert({
        user_id: user.id,
        job_id: selectedJob.id,
        type: 'escrow_hold',
        amount: payAmount,
        payment_method: paymentMethod,
        description: `Pembayaran ${paymentType === 'dp' ? 'DP 50%' : 'Full'} untuk: ${selectedJob.title}`,
        status: 'success',
        reference_id: 'ESC-' + Date.now(),
      });

      // 3. Deduct from client wallet
      const { data: wallet } = await supabase.from('wallets').select('*').eq('user_id', user.id).single();
      if (wallet) {
        await supabase.from('wallets').update({
          balance: wallet.balance - payAmount,
        }).eq('user_id', user.id);
      }

      // 4. Update job status from 'applied' to 'active'
      await supabase.from('jobs').update({ status: 'active' }).eq('id', selectedJob.id);

      await refreshData();
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setShowPayModal(false);
        setSelectedJobId('');
      }, 2000);
    } catch (err) {
      setError('Terjadi kesalahan saat memproses pembayaran.');
    }

    setProcessing(false);
  };

  const handleReleaseEscrow = async (escrowId: string) => {
    setProcessing(true);
    try {
      const escrow = escrows.find(e => e.id === escrowId);
      if (!escrow) return;

      // Update escrow status
      await supabase.from('escrows').update({
        status: 'released',
        released_at: new Date().toISOString(),
      }).eq('id', escrowId);

      // Release funds to freelancer wallet
      const { data: freelancerWallet } = await supabase
        .from('wallets').select('*').eq('user_id', escrow.freelancerId).single();

      if (freelancerWallet) {
        await supabase.from('wallets').update({
          balance: freelancerWallet.balance + escrow.paidAmount,
          total_earned: freelancerWallet.total_earned + escrow.paidAmount,
        }).eq('user_id', escrow.freelancerId);
      }

      // Create release transaction
      await supabase.from('transactions').insert({
        user_id: escrow.freelancerId,
        job_id: escrow.jobId,
        type: 'escrow_release',
        amount: escrow.paidAmount,
        description: `Dana escrow dicairkan untuk job`,
        status: 'success',
        reference_id: 'REL-' + Date.now(),
      });

      // Update job status to completed
      await supabase.from('jobs').update({ status: 'completed' }).eq('id', escrow.jobId);

      await refreshData();
    } catch (err) {
      console.error('Release escrow error:', err);
    }
    setProcessing(false);
  };

  const handleRefundEscrow = async (escrowId: string) => {
    setProcessing(true);
    try {
      const escrow = escrows.find(e => e.id === escrowId);
      if (!escrow) return;

      await supabase.from('escrows').update({
        status: 'refunded',
        refunded_at: new Date().toISOString(),
      }).eq('id', escrowId);

      // Refund to client wallet
      const { data: clientWallet } = await supabase
        .from('wallets').select('*').eq('user_id', escrow.clientId).single();

      if (clientWallet) {
        await supabase.from('wallets').update({
          balance: clientWallet.balance + escrow.paidAmount,
        }).eq('user_id', escrow.clientId);
      }

      await supabase.from('transactions').insert({
        user_id: escrow.clientId,
        job_id: escrow.jobId,
        type: 'escrow_refund',
        amount: escrow.paidAmount,
        description: `Refund escrow untuk job`,
        status: 'success',
        reference_id: 'REF-' + Date.now(),
      });

      await supabase.from('jobs').update({ status: 'cancelled' }).eq('id', escrow.jobId);
      await refreshData();
    } catch (err) {
      console.error('Refund escrow error:', err);
    }
    setProcessing(false);
  };

  const paymentMethods = [
    { id: 'bank_transfer', label: 'Transfer Bank', icon: Building2, desc: 'BCA, BNI, BRI, Mandiri' },
    { id: 'ewallet', label: 'E-Wallet', icon: Smartphone, desc: 'GoPay, OVO, Dana, ShopeePay' },
    { id: 'qris', label: 'QRIS', icon: QrCode, desc: 'Scan QR dari aplikasi apapun' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Shield size={28} className="text-blue-600" />
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Pembayaran & Escrow</h1>
          <p className="text-sm text-gray-500">Dana dibekukan sampai pekerjaan selesai 100%</p>
        </div>
      </div>

      {/* How it works */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
        <h3 className="text-md font-bold text-blue-800 mb-3">Cara Kerja Escrow (Rekening Bersama)</h3>
        <div className="grid grid-cols-4 gap-4">
          {[
            { step: 1, title: 'Client Bayar', desc: 'DP 50% atau Full' },
            { step: 2, title: 'Dana Dibekukan', desc: 'Aman di escrow MFk' },
            { step: 3, title: 'Freelancer Kerja', desc: 'Selesaikan pekerjaan' },
            { step: 4, title: 'Dana Cair', desc: 'Masuk wallet freelancer' },
          ].map(item => (
            <div key={item.step} className="text-center">
              <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold mx-auto mb-2">{item.step}</div>
              <p className="text-sm font-medium text-gray-800">{item.title}</p>
              <p className="text-xs text-gray-500">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Left: Client Payment */}
        <div className="col-span-7 space-y-6">
          {/* Pay new job */}
          {user.role === 'pencari_jasa' && (
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-md font-bold text-gray-800">Job yang Perlu Dibayar</h3>
                {jobsNeedingPayment.length > 0 && (
                  <button
                    onClick={() => { setShowPayModal(true); setSelectedJobId(jobsNeedingPayment[0]?.id || ''); }}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 flex items-center gap-2"
                  >
                    <CreditCard size={16} /> Bayar Sekarang
                  </button>
                )}
              </div>
              {jobsNeedingPayment.length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                  <CheckCircle2 size={40} className="mx-auto mb-2 text-green-400" />
                  <p>Semua job sudah dibayar!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {jobsNeedingPayment.map(job => {
                    const proposal = proposals.find(p => p.jobId === job.id && p.status === 'accepted');
                    const freelancer = getProfile(job.freelancerId || '');
                    return (
                      <div key={job.id} className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-gray-800">{job.title}</p>
                            <p className="text-xs text-gray-500">Freelancer: {freelancer?.fullName}</p>
                            <p className="text-xs text-gray-500">Harga disepakati: Rp {proposal?.price.toLocaleString('id-ID')}</p>
                          </div>
                          <span className="text-xs px-2 py-1 bg-yellow-200 text-yellow-800 rounded-full">Menunggu Pembayaran</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Active escrows */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-md font-bold text-gray-800 mb-4">Escrow Aktif</h3>
            {escrows.filter(e => e.clientId === user.id || e.freelancerId === user.id).length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <Shield size={40} className="mx-auto mb-2 text-gray-300" />
                <p>Belum ada escrow aktif</p>
              </div>
            ) : (
              <div className="space-y-3">
                {escrows.filter(e => e.clientId === user.id || e.freelancerId === user.id).map(esc => {
                  const job = jobs.find(j => j.id === esc.jobId);
                  const isClient = esc.clientId === user.id;
                  const otherPerson = isClient ? getProfile(esc.freelancerId) : getProfile(esc.clientId);
                  return (
                    <div key={esc.id} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <p className="text-sm font-medium text-gray-800">{job?.title}</p>
                          <p className="text-xs text-gray-500">
                            {isClient ? 'Freelancer' : 'Client'}: {otherPerson?.fullName}
                          </p>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          esc.status === 'frozen' ? 'bg-orange-100 text-orange-700' :
                          esc.status === 'released' ? 'bg-green-100 text-green-700' :
                          esc.status === 'refunded' ? 'bg-blue-100 text-blue-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {esc.status === 'frozen' ? 'Dana Dibekukan' : esc.status === 'released' ? 'Dicairkan' : esc.status === 'refunded' ? 'Refund' : 'Dispute'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <div className="text-sm">
                          <span className="text-gray-500">Total: </span>
                          <span className="font-bold text-gray-800">Rp {esc.totalAmount.toLocaleString('id-ID')}</span>
                          <span className="text-gray-400"> ({esc.paymentType === 'dp' ? 'DP 50%' : 'Full'})</span>
                        </div>
                        <div className="text-sm text-gray-500">
                          Dibayar: <span className="font-medium text-green-600">Rp {esc.paidAmount.toLocaleString('id-ID')}</span>
                        </div>
                      </div>

                      {/* Action buttons */}
                      {esc.status === 'frozen' && (
                        <div className="flex gap-2 mt-3">
                          {isClient && (
                            <>
                              <button
                                onClick={() => handleReleaseEscrow(esc.id)}
                                disabled={processing}
                                className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-xs hover:bg-green-700 disabled:opacity-50"
                              >
                                Konfirmasi Selesai & Cairkan Dana
                              </button>
                              <button
                                onClick={() => handleRefundEscrow(esc.id)}
                                disabled={processing}
                                className="px-3 py-1.5 bg-red-600 text-white rounded-lg text-xs hover:bg-red-700 disabled:opacity-50"
                              >
                                Batalkan & Refund
                              </button>
                            </>
                          )}
                          {!isClient && (
                            <div className="flex items-center gap-2 text-xs text-orange-600">
                              <AlertCircle size={14} />
                              <span>Menunggu client konfirmasi selesai</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right: Freelancer escrow view */}
        <div className="col-span-5">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-md font-bold text-gray-800 mb-4">
              {user.role === 'penjoki' ? 'Dana Escrow Saya' : 'Riwayat Escrow'}
            </h3>

            {/* Summary */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-orange-50 rounded-lg p-3 text-center">
                <p className="text-lg font-bold text-orange-700">
                  Rp {escrows.filter(e => e.freelancerId === user.id && e.status === 'frozen').reduce((s, e) => s + e.paidAmount, 0).toLocaleString('id-ID')}
                </p>
                <p className="text-xs text-gray-500">Dana Dibekukan</p>
              </div>
              <div className="bg-green-50 rounded-lg p-3 text-center">
                <p className="text-lg font-bold text-green-700">
                  Rp {escrows.filter(e => e.freelancerId === user.id && e.status === 'released').reduce((s, e) => s + e.paidAmount, 0).toLocaleString('id-ID')}
                </p>
                <p className="text-xs text-gray-500">Sudah Dicairkan</p>
              </div>
            </div>

            {/* Escrow list for freelancer */}
            {freelancerEscrows.length === 0 ? (
              <div className="text-center py-6 text-gray-400 text-sm">Belum ada escrow</div>
            ) : (
              <div className="space-y-2">
                {freelancerEscrows.map(esc => {
                  const job = jobs.find(j => j.id === esc.jobId);
                  const client = getProfile(esc.clientId);
                  return (
                    <div key={esc.id} className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm font-medium text-gray-800">{job?.title}</p>
                      <p className="text-xs text-gray-500">Client: {client?.fullName}</p>
                      <div className="flex justify-between mt-1">
                        <span className="text-xs font-medium text-gray-700">Rp {esc.paidAmount.toLocaleString('id-ID')}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${esc.status === 'frozen' ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'}`}>
                          {esc.status === 'frozen' ? 'Bekukan' : 'Cair'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {showPayModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Pembayaran Escrow</h3>

            {success ? (
              <div className="text-center py-8">
                <CheckCircle2 size={60} className="text-green-500 mx-auto mb-4" />
                <p className="text-lg font-bold text-gray-800">Pembayaran Berhasil!</p>
                <p className="text-sm text-gray-500 mt-1">Dana telah dibekukan di escrow</p>
              </div>
            ) : (
              <>
                {error && <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg mb-4">{error}</div>}

                {/* Select Job */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Pilih Job</label>
                  <select value={selectedJobId} onChange={(e) => setSelectedJobId(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm">
                    {jobsNeedingPayment.map(j => (
                      <option key={j.id} value={j.id}>{j.title} - Rp {proposals.find(p => p.jobId === j.id && p.status === 'accepted')?.price.toLocaleString('id-ID')}</option>
                    ))}
                  </select>
                </div>

                {/* Payment Type */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tipe Pembayaran</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setPaymentType('full')}
                      className={`p-3 rounded-lg border-2 text-left ${paymentType === 'full' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}
                    >
                      <p className="text-sm font-medium">Full Payment</p>
                      <p className="text-xs text-gray-500">Bayar 100% di awal</p>
                      {selectedProposal && <p className="text-sm font-bold text-blue-600 mt-1">Rp {selectedProposal.price.toLocaleString('id-ID')}</p>}
                    </button>
                    <button
                      onClick={() => setPaymentType('dp')}
                      className={`p-3 rounded-lg border-2 text-left ${paymentType === 'dp' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}
                    >
                      <p className="text-sm font-medium">DP 50%</p>
                      <p className="text-xs text-gray-500">Bayar setengah dulu</p>
                      {selectedProposal && <p className="text-sm font-bold text-blue-600 mt-1">Rp {Math.ceil(selectedProposal.price * 0.5).toLocaleString('id-ID')}</p>}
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
                        className={`w-full flex items-center gap-3 p-3 rounded-lg border-2 ${paymentMethod === m.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}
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
                <div className="bg-gray-50 rounded-lg p-4 mb-4">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-500">Job</span>
                    <span className="font-medium">{selectedJob?.title}</span>
                  </div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-500">Tipe</span>
                    <span className="font-medium">{paymentType === 'dp' ? 'DP 50%' : 'Full Payment'}</span>
                  </div>
                  <div className="flex justify-between text-sm border-t border-gray-200 pt-2 mt-2">
                    <span className="font-bold">Total Bayar</span>
                    <span className="font-bold text-blue-600">Rp {payAmount.toLocaleString('id-ID')}</span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button onClick={() => setShowPayModal(false)} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm">Batal</button>
                  <button
                    onClick={handlePay}
                    disabled={processing || !selectedJobId}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {processing ? <Loader2 size={16} className="animate-spin" /> : <Shield size={16} />}
                    {processing ? 'Memproses...' : 'Bayar & Bekukan Dana'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

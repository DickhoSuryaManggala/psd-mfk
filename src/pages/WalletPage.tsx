import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { supabase } from '../lib/supabase';
import { Wallet as WalletIcon, ArrowUpCircle, ArrowDownCircle, CreditCard, Plus, Minus, Loader2, CheckCircle2, AlertCircle, History, DollarSign, TrendingUp } from 'lucide-react';

export default function WalletPage() {
  const { user } = useAuth();
  const { transactions, escrows, earnings, jobs, refreshData } = useData();
  const [showTopup, setShowTopup] = useState(false);
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [amount, setAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('bank_transfer');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [processing, setProcessing] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  if (!user) return null;

  const myTransactions = transactions.filter(t => t.userId === user.id);
  const frozenEscrows = escrows.filter(e => e.freelancerId === user.id && e.status === 'frozen');
  const frozenAmount = frozenEscrows.reduce((sum, e) => sum + e.paidAmount, 0);

  // Earnings data
  const myEarnings = earnings.filter(e => e.userId === user.id);
  const totalJobEarnings = myEarnings.reduce((sum, e) => sum + e.amount, 0);
  const paidEarnings = myEarnings.filter(e => e.status === 'paid').reduce((sum, e) => sum + e.amount, 0);
  const pendingEarnings = myEarnings.filter(e => e.status === 'pending').reduce((sum, e) => sum + e.amount, 0);

  // Compute actual balance from transaction history
  const computedBalance = myTransactions.reduce((sum, tx) => {
    if (tx.status !== 'success') return sum;
    if (tx.type === 'topup' || tx.type === 'escrow_release' || tx.type === 'escrow_refund') return sum + tx.amount;
    if (tx.type === 'withdrawal' || tx.type === 'escrow_hold' || tx.type === 'payment') return sum - tx.amount;
    return sum;
  }, 0);

  const computedTotalEarned = myTransactions
    .filter(tx => tx.status === 'success' && (tx.type === 'topup' || tx.type === 'escrow_release' || tx.type === 'escrow_refund'))
    .reduce((sum, tx) => sum + tx.amount, 0);

  const computedTotalWithdrawn = myTransactions
    .filter(tx => tx.status === 'success' && (tx.type === 'withdrawal'))
    .reduce((sum, tx) => sum + tx.amount, 0);

  // Use computed values (more reliable than stored wallet balance)
  const balance = computedBalance;
  const totalEarned = computedTotalEarned;
  const totalWithdrawn = computedTotalWithdrawn;

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 4000);
  };

  // TOP UP wallet
  const handleTopup = async () => {
    if (!amount || amount < 10000) {
      showMessage('error', 'Minimum top up Rp 10.000');
      return;
    }
    setProcessing(true);
    try {
      // Create transaction record
      const { error: txError } = await supabase.from('transactions').insert({
        user_id: user.id,
        type: 'topup',
        amount: amount,
        payment_method: paymentMethod,
        description: `Top up wallet via ${paymentMethod === 'bank_transfer' ? 'Transfer Bank' : paymentMethod === 'ewallet' ? 'E-Wallet' : 'QRIS'}`,
        status: 'success',
        reference_id: 'TOP-' + Date.now(),
      });
      if (txError) { showMessage('error', 'Gagal top up: ' + txError.message); setProcessing(false); return; }

      // Update wallet balance
      const currentBalance = balance;
      const currentTotalEarned = totalEarned;
      await supabase.from('wallets').update({
        balance: currentBalance + amount,
        total_earned: currentTotalEarned + amount,
      }).eq('user_id', user.id);

      await refreshData();
      showMessage('success', `Top up Rp ${amount.toLocaleString('id-ID')} berhasil!`);
      setShowTopup(false);
      setAmount(0);
    } catch (err) {
      showMessage('error', 'Terjadi kesalahan saat top up.');
    }
    setProcessing(false);
  };

  // WITHDRAW from wallet
  const handleWithdraw = async () => {
    if (!amount || amount < 50000) {
      showMessage('error', 'Minimum penarikan Rp 50.000');
      return;
    }
    if (amount > balance) {
      showMessage('error', 'Saldo tidak cukup');
      return;
    }
    if (!bankName || !accountNumber) {
      showMessage('error', 'Isi nama bank dan nomor rekening');
      return;
    }
    setProcessing(true);
    try {
      const { error: txError } = await supabase.from('transactions').insert({
        user_id: user.id,
        type: 'withdrawal',
        amount: amount,
        payment_method: 'bank_transfer',
        description: `Penarikan ke ${bankName} - ${accountNumber}`,
        status: 'pending',
        reference_id: 'WD-' + Date.now(),
      });
      if (txError) { showMessage('error', 'Gagal withdraw: ' + txError.message); setProcessing(false); return; }

      // Deduct wallet
      const currentBalance = balance;
      const currentWithdrawn = totalWithdrawn;
      await supabase.from('wallets').update({
        balance: currentBalance - amount,
        total_withdrawn: currentWithdrawn + amount,
      }).eq('user_id', user.id);

      await refreshData();
      showMessage('success', `Penarikan Rp ${amount.toLocaleString('id-ID')} sedang diproses (1-3 hari kerja)`);
      setShowWithdraw(false);
      setAmount(0);
      setBankName('');
      setAccountNumber('');
    } catch (err) {
      showMessage('error', 'Terjadi kesalahan saat penarikan.');
    }
    setProcessing(false);
  };

  const quickAmounts = [50000, 100000, 200000, 500000, 1000000];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'success': return <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded-full">Berhasil</span>;
      case 'pending': return <span className="text-xs px-2 py-0.5 bg-yellow-100 text-yellow-700 rounded-full">Pending</span>;
      case 'failed': return <span className="text-xs px-2 py-0.5 bg-red-100 text-red-700 rounded-full">Gagal</span>;
      default: return <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-700 rounded-full">{status}</span>;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'topup': return 'Top Up';
      case 'withdrawal': return 'Penarikan';
      case 'payment': return 'Pembayaran';
      case 'escrow_hold': return 'Escrow (Beku)';
      case 'escrow_release': return 'Escrow Cair';
      case 'escrow_refund': return 'Refund Escrow';
      default: return type;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'topup': return <ArrowUpCircle size={16} className="text-green-600" />;
      case 'withdrawal': return <ArrowDownCircle size={16} className="text-red-600" />;
      case 'escrow_hold': return <CreditCard size={16} className="text-orange-600" />;
      case 'escrow_release': return <CheckCircle2 size={16} className="text-green-600" />;
      case 'escrow_refund': return <ArrowUpCircle size={16} className="text-blue-600" />;
      default: return <History size={16} className="text-gray-600" />;
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Earnings & Wallet</h1>

      {message.text && (
        <div className={`p-3 rounded-lg text-sm ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
          {message.text}
        </div>
      )}

      {/* Main Wallet Card */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-2xl p-8 text-white">
        <div className="flex items-center gap-3 mb-4">
          <WalletIcon size={24} />
          <span className="text-sm opacity-80">Saldo Tersedia</span>
        </div>
        <p className="text-4xl font-bold">Rp {balance.toLocaleString('id-ID')}</p>
        {frozenAmount > 0 && (
          <p className="text-sm text-blue-200 mt-2 flex items-center gap-1">
            <AlertCircle size={14} />
            + Rp {frozenAmount.toLocaleString('id-ID')} dana escrow (beku)
          </p>
        )}
        <div className="flex gap-4 mt-6">
          <button
            onClick={() => { setShowTopup(true); setShowWithdraw(false); }}
            className="px-6 py-2.5 bg-white text-blue-700 rounded-lg text-sm font-medium hover:bg-blue-50 flex items-center gap-2"
          >
            <Plus size={16} /> Top Up
          </button>
          <button
            onClick={() => { setShowWithdraw(true); setShowTopup(false); }}
            className="px-6 py-2.5 bg-blue-500 text-white rounded-lg text-sm font-medium hover:bg-blue-400 flex items-center gap-2"
          >
            <Minus size={16} /> Tarik Dana
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-2">
            <ArrowUpCircle size={18} className="text-green-600" />
            <span className="text-sm text-gray-500">Total Masuk</span>
          </div>
          <p className="text-xl font-bold text-gray-800">Rp {totalEarned.toLocaleString('id-ID')}</p>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-2">
            <ArrowDownCircle size={18} className="text-red-600" />
            <span className="text-sm text-gray-500">Total Ditarik</span>
          </div>
          <p className="text-xl font-bold text-gray-800">Rp {totalWithdrawn.toLocaleString('id-ID')}</p>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-2">
            <CreditCard size={18} className="text-orange-600" />
            <span className="text-sm text-gray-500">Dana Beku</span>
          </div>
          <p className="text-xl font-bold text-gray-800">Rp {frozenAmount.toLocaleString('id-ID')}</p>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp size={18} className="text-blue-600" />
            <span className="text-sm text-gray-500">Pending</span>
          </div>
          <p className="text-xl font-bold text-gray-800">Rp {pendingEarnings.toLocaleString('id-ID')}</p>
        </div>
      </div>

      {/* Earnings Section */}
      {myEarnings.length > 0 && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-md font-bold text-gray-800 mb-4 flex items-center gap-2">
            <DollarSign size={18} className="text-green-600" /> Pendapatan dari Job
          </h3>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="bg-green-50 rounded-lg p-4">
              <p className="text-xs text-gray-500 mb-1">Total Pendapatan Job</p>
              <p className="text-lg font-bold text-green-700">Rp {totalJobEarnings.toLocaleString('id-ID')}</p>
            </div>
            <div className="bg-blue-50 rounded-lg p-4">
              <p className="text-xs text-gray-500 mb-1">Sudah Dicairkan</p>
              <p className="text-lg font-bold text-blue-700">Rp {paidEarnings.toLocaleString('id-ID')}</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2 px-3 text-xs font-medium text-gray-500">Job</th>
                  <th className="text-left py-2 px-3 text-xs font-medium text-gray-500">Jumlah</th>
                  <th className="text-left py-2 px-3 text-xs font-medium text-gray-500">Status</th>
                  <th className="text-left py-2 px-3 text-xs font-medium text-gray-500">Tanggal</th>
                </tr>
              </thead>
              <tbody>
                {myEarnings.map(e => {
                  const job = jobs.find(j => j.id === e.jobId);
                  return (
                    <tr key={e.id} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="py-2.5 px-3 text-sm text-gray-800">{job?.title || '-'}</td>
                      <td className="py-2.5 px-3 text-sm font-medium text-gray-800">Rp {e.amount.toLocaleString('id-ID')}</td>
                      <td className="py-2.5 px-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          e.status === 'paid' ? 'bg-green-100 text-green-700' : e.status === 'withdrawn' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {e.status === 'paid' ? 'Dicairkan' : e.status === 'withdrawn' ? 'Ditarik' : 'Pending'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-xs text-gray-500">{new Date(e.createdAt).toLocaleDateString('id-ID')}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Top Up Modal */}
      {showTopup && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-blue-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-md font-bold text-gray-800 flex items-center gap-2">
              <Plus size={18} className="text-green-600" /> Top Up Wallet
            </h3>
            <button onClick={() => setShowTopup(false)} className="text-gray-400 hover:text-gray-600 text-sm">Tutup</button>
          </div>

          <div className="space-y-4">
            {/* Amount */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Jumlah Top Up</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">Rp</span>
                <input
                  type="number"
                  value={amount || ''}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Masukkan jumlah"
                  min={10000}
                />
              </div>
              <p className="text-xs text-gray-400 mt-1">Minimum Rp 10.000</p>
            </div>

            {/* Quick amounts */}
            <div className="flex gap-2 flex-wrap">
              {quickAmounts.map(qa => (
                <button
                  key={qa}
                  onClick={() => setAmount(qa)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${amount === qa ? 'bg-blue-50 border-blue-300 text-blue-700' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                >
                  Rp {qa.toLocaleString('id-ID')}
                </button>
              ))}
            </div>

            {/* Payment Method */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Metode Pembayaran</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'bank_transfer', label: 'Transfer Bank' },
                  { id: 'ewallet', label: 'E-Wallet' },
                  { id: 'qris', label: 'QRIS' },
                ].map(m => (
                  <button
                    key={m.id}
                    onClick={() => setPaymentMethod(m.id)}
                    className={`p-2 rounded-lg border-2 text-xs font-medium ${paymentMethod === m.id ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-600'}`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleTopup}
              disabled={processing || !amount || amount < 10000}
              className="w-full py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {processing ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
              {processing ? 'Memproses...' : `Top Up Rp ${amount.toLocaleString('id-ID')}`}
            </button>
          </div>
        </div>
      )}

      {/* Withdraw Modal */}
      {showWithdraw && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-red-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-md font-bold text-gray-800 flex items-center gap-2">
              <Minus size={18} className="text-red-600" /> Tarik Dana
            </h3>
            <button onClick={() => setShowWithdraw(false)} className="text-gray-400 hover:text-gray-600 text-sm">Tutup</button>
          </div>

          <div className="space-y-4">
            <div className="bg-yellow-50 p-3 rounded-lg text-sm text-yellow-700">
              Saldo tersedia: <span className="font-bold">Rp {balance.toLocaleString('id-ID')}</span>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Jumlah Penarikan</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">Rp</span>
                <input
                  type="number"
                  value={amount || ''}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Masukkan jumlah"
                  min={50000}
                  max={balance}
                />
              </div>
              <p className="text-xs text-gray-400 mt-1">Minimum Rp 50.000</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nama Bank</label>
              <select value={bankName} onChange={(e) => setBankName(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm">
                <option value="">Pilih Bank</option>
                <option value="BCA">BCA</option>
                <option value="BNI">BNI</option>
                <option value="BRI">BRI</option>
                <option value="Mandiri">Mandiri</option>
                <option value="BSI">BSI</option>
                <option value="CIMB Niaga">CIMB Niaga</option>
                <option value="Danamon">Danamon</option>
                <option value="Permata">Permata</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nomor Rekening</label>
              <input
                type="text"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm"
                placeholder="Masukkan nomor rekening"
              />
            </div>

            <button
              onClick={handleWithdraw}
              disabled={processing || !amount || amount < 50000 || amount > balance || !bankName || !accountNumber}
              className="w-full py-3 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {processing ? <Loader2 size={16} className="animate-spin" /> : <Minus size={16} />}
              {processing ? 'Memproses...' : `Tarik Rp ${amount.toLocaleString('id-ID')}`}
            </button>
          </div>
        </div>
      )}

      {/* Transaction History */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-md font-bold text-gray-800 mb-4 flex items-center gap-2">
          <History size={18} /> Riwayat Transaksi
        </h3>

        {myTransactions.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <History size={40} className="mx-auto mb-2 text-gray-300" />
            <p>Belum ada transaksi</p>
          </div>
        ) : (
          <div className="space-y-2">
            {myTransactions.map(tx => (
              <div key={tx.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg border-b border-gray-50">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-gray-100 rounded-full flex items-center justify-center">
                    {getTypeIcon(tx.type)}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">{getTypeLabel(tx.type)}</p>
                    <p className="text-xs text-gray-500">{tx.description}</p>
                    <p className="text-xs text-gray-400">{new Date(tx.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-bold ${
                    tx.type === 'topup' || tx.type === 'escrow_release' || tx.type === 'escrow_refund'
                      ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {tx.type === 'topup' || tx.type === 'escrow_release' || tx.type === 'escrow_refund' ? '+' : '-'}
                    Rp {tx.amount.toLocaleString('id-ID')}
                  </p>
                  {getStatusBadge(tx.status)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

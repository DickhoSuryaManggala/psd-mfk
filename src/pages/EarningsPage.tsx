import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { DollarSign, TrendingUp, ArrowDownCircle } from 'lucide-react';

export default function EarningsPage() {
  const { user } = useAuth();
  const { earnings, jobs } = useData();

  if (!user) return null;

  const myEarnings = earnings.filter(e => e.userId === user.id);
  const totalEarned = myEarnings.reduce((sum, e) => sum + e.amount, 0);
  const paidEarnings = myEarnings.filter(e => e.status === 'paid').reduce((sum, e) => sum + e.amount, 0);
  const pendingEarnings = myEarnings.filter(e => e.status === 'pending').reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Earnings</h1>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <DollarSign size={20} className="text-green-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-800">Rp {totalEarned.toLocaleString('id-ID')}</p>
          <p className="text-sm text-gray-500">Total Pendapatan</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <TrendingUp size={20} className="text-blue-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-800">Rp {paidEarnings.toLocaleString('id-ID')}</p>
          <p className="text-sm text-gray-500">Sudah Dibayar</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <ArrowDownCircle size={20} className="text-orange-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-800">Rp {pendingEarnings.toLocaleString('id-ID')}</p>
          <p className="text-sm text-gray-500">Pending</p>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-md font-bold text-gray-800 mb-4">Riwayat Transaksi</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">ID</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Job</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Jumlah</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Status</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Tanggal</th>
              </tr>
            </thead>
            <tbody>
              {myEarnings.map(e => {
                const job = jobs.find(j => j.id === e.jobId);
                return (
                  <tr key={e.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 text-sm text-gray-600">{e.transactionId}</td>
                    <td className="py-3 px-4 text-sm text-gray-800">{job?.title || '-'}</td>
                    <td className="py-3 px-4 text-sm font-medium text-gray-800">Rp {e.amount.toLocaleString('id-ID')}</td>
                    <td className="py-3 px-4">
                      <span className={`text-xs px-2 py-1 rounded-full ${e.status === 'paid' ? 'bg-green-100 text-green-700' : e.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-blue-100 text-blue-700'}`}>
                        {e.status === 'paid' ? 'Dibayar' : e.status === 'pending' ? 'Pending' : 'Ditarik'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-500">{new Date(e.createdAt).toLocaleDateString('id-ID')}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

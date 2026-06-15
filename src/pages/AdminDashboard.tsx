import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { Users, Briefcase, DollarSign, FileText, Star, TrendingUp } from 'lucide-react';

export default function AdminDashboard() {
  const { user } = useAuth();
  const { jobs, proposals, earnings, reviews, profiles } = useData();

  if (!user) return null;

  const allProfiles = Object.values(profiles);
  const totalUsers = allProfiles.length;
  const totalJobs = jobs.length;
  const totalProposals = proposals.length;
  const totalEarnings = earnings.reduce((sum, e) => sum + e.amount, 0);
  const totalReviews = reviews.length;
  const openJobs = jobs.filter(j => j.status === 'open').length;
  const activeJobs = jobs.filter(j => j.status === 'active').length;
  const completedJobs = jobs.filter(j => j.status === 'completed').length;

  const stats = [
    { label: 'Total User', value: totalUsers, icon: Users, color: 'blue' },
    { label: 'Total Job', value: totalJobs, icon: Briefcase, color: 'green' },
    { label: 'Total Proposal', value: totalProposals, icon: FileText, color: 'orange' },
    { label: 'Total Transaksi', value: `Rp ${totalEarnings.toLocaleString('id-ID')}`, icon: DollarSign, color: 'purple' },
    { label: 'Job Aktif', value: activeJobs, icon: TrendingUp, color: 'yellow' },
    { label: 'Total Review', value: totalReviews, icon: Star, color: 'pink' },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-xl p-6 text-white">
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <p className="text-blue-200 mt-1">Selamat datang, {user.fullName}. Kelola platform MFk dari sini.</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {stats.map(stat => (
          <div key={stat.label} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center bg-${stat.color}-100`}>
                <stat.icon size={20} className={`text-${stat.color}-600`} />
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
            <p className="text-sm text-gray-500">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* User Management */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-md font-bold text-gray-800 mb-4">Daftar User</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Nama</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Email</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Role</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Rating</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Status</th>
              </tr>
            </thead>
            <tbody>
              {allProfiles.map(u => (
                <tr key={u.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <img src={u.avatar} alt={u.fullName} className="w-8 h-8 rounded-full" />
                      <span className="text-sm font-medium text-gray-800">{u.fullName}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600">{u.email}</td>
                  <td className="py-3 px-4">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      u.role === 'penjoki' ? 'bg-blue-100 text-blue-700' :
                      u.role === 'pencari_jasa' ? 'bg-green-100 text-green-700' :
                      'bg-purple-100 text-purple-700'
                    }`}>
                      {u.role === 'penjoki' ? 'Penjoki' : u.role === 'pencari_jasa' ? 'Pencari Jasa' : 'Admin'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600">{u.rating || '-'}</td>
                  <td className="py-3 px-4">
                    <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full">Aktif</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Job Overview */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-md font-bold text-gray-800 mb-4">Overview Job</h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-green-50 rounded-lg p-4 text-center">
            <p className="text-2xl font-bold text-green-700">{openJobs}</p>
            <p className="text-sm text-gray-500">Job Open</p>
          </div>
          <div className="bg-yellow-50 rounded-lg p-4 text-center">
            <p className="text-2xl font-bold text-yellow-700">{activeJobs}</p>
            <p className="text-sm text-gray-500">Job Aktif</p>
          </div>
          <div className="bg-blue-50 rounded-lg p-4 text-center">
            <p className="text-2xl font-bold text-blue-700">{completedJobs}</p>
            <p className="text-sm text-gray-500">Job Selesai</p>
          </div>
        </div>
      </div>
    </div>
  );
}

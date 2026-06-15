import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase, DollarSign, Users, FileText, Clock, CheckCircle, AlertCircle, TrendingUp, Eye
} from 'lucide-react';
import { AnimatedWrapper } from '../components/ui/AnimatedWrapper';
import { AnimatedCard } from '../components/ui/AnimatedCard';

export default function ClientDashboard() {
  const { user } = useAuth();
  const { jobs, proposals, getProfile } = useData();
  const navigate = useNavigate();

  if (!user) return null;

  const myJobs = jobs.filter(j => j.clientId === user.id);
  const activeJobs = myJobs.filter(j => j.status === 'active');
  const completedJobs = myJobs.filter(j => j.status === 'completed');
  const totalSpent = myJobs.filter(j => j.status === 'completed').reduce((sum, j) => sum + j.price, 0);
  const myProposals = proposals.filter(p => myJobs.some(j => j.id === p.jobId));
  const pendingProposals = myProposals.filter(p => p.status === 'pending');

  const stats = [
    { label: 'Job Aktif', value: activeJobs.length, icon: Briefcase, color: 'blue' },
    { label: 'Job Selesai', value: completedJobs.length, icon: CheckCircle, color: 'green' },
    { label: 'Total Pengeluaran', value: `Rp ${totalSpent.toLocaleString('id-ID')}`, icon: DollarSign, color: 'orange' },
    { label: 'Proposal Masuk', value: pendingProposals.length, icon: FileText, color: 'purple' },
  ];

  const fiturClient = [
    { no: 1, title: 'Posting Job', desc: 'Buat dan posting job baru sesuai kebutuhan Anda', icon: FileText },
    { no: 2, title: 'Review Proposal', desc: 'Evaluasi proposal dari freelancer yang tertarik', icon: Eye },
    { no: 3, title: 'Pilih Freelancer', desc: 'Pilih freelancer terbaik berdasarkan rating dan portofolio', icon: Users },
    { no: 4, title: 'Kelola Job', desc: 'Pantau progres pekerjaan yang sedang berjalan', icon: Clock },
    { no: 5, title: 'Chat & Diskusi', desc: 'Komunikasi langsung dengan freelancer', icon: AlertCircle },
    { no: 6, title: 'Pembayaran Aman', desc: 'Sistem escrow melindungi pembayaran Anda', icon: DollarSign },
    { no: 7, title: 'Review & Rating', desc: 'Berikan review untuk freelancer', icon: TrendingUp },
    { no: 8, title: 'Riwayat Transaksi', desc: 'Lihat semua riwayat transaksi Anda', icon: CheckCircle },
  ];

  return (
    <AnimatedWrapper className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {stats.map(stat => (
          <AnimatedCard key={stat.label} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${stat.color === 'blue' ? 'bg-blue-100' : stat.color === 'green' ? 'bg-green-100' : stat.color === 'orange' ? 'bg-orange-100' : 'bg-purple-100'}`}>
                <stat.icon size={20} className={stat.color === 'blue' ? 'text-blue-600' : stat.color === 'green' ? 'text-green-600' : stat.color === 'orange' ? 'text-orange-600' : 'text-purple-600'} />
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
            <p className="text-sm text-gray-500">{stat.label}</p>
          </AnimatedCard>
        ))}
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* My Jobs */}
        <div className="col-span-7 space-y-6">
          <AnimatedCard className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-md font-bold text-gray-800">Job Saya</h3>
              <button onClick={() => navigate('/post-job')} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">+ Posting Job Baru</button>
            </div>
            <div className="space-y-3">
              {myJobs.slice(0, 5).map(job => {
                const freelancer = getProfile(job.freelancerId || '');
                return (
                  <div key={job.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="text-sm font-medium text-gray-800">{job.title}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {freelancer ? `Freelancer: ${freelancer.fullName}` : 'Belum ada freelancer'}
                      </p>
                      <p className="text-xs text-gray-400">Deadline: {new Date(job.deadline).toLocaleDateString('id-ID')}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-blue-600">Rp {job.price.toLocaleString('id-ID')}</p>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        job.status === 'open' ? 'bg-green-100 text-green-700' :
                        job.status === 'active' ? 'bg-yellow-100 text-yellow-700' :
                        job.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {job.status === 'open' ? 'Open' : job.status === 'active' ? 'Aktif' : job.status === 'completed' ? 'Selesai' : job.status}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => navigate('/jobs')} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm hover:bg-gray-50">Lihat Semua</button>
              <button onClick={() => navigate('/proposals')} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">Review Proposal ({pendingProposals.length})</button>
            </div>
          </AnimatedCard>

          {/* Recent Proposals */}
          <AnimatedCard className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-md font-bold text-gray-800 mb-4">Proposal Masuk Terbaru</h3>
            <div className="space-y-3">
              {pendingProposals.slice(0, 3).map(prop => {
                const freelancer = getProfile(prop.freelancerId);
                const job = jobs.find(j => j.id === prop.jobId);
                return (
                  <div key={prop.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="text-sm font-medium text-gray-800">{freelancer?.fullName}</p>
                      <p className="text-xs text-gray-500">untuk: {job?.title}</p>
                    </div>
                    <div className="text-right flex gap-2">
                      <span className="text-xs px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full">Pending</span>
                      <button onClick={() => navigate('/proposals')} className="text-xs text-blue-600 hover:underline">Review</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </AnimatedCard>
        </div>

        {/* Right - Fitur Utama */}
        <div className="col-span-5">
          <AnimatedCard className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 h-full">
            <h2 className="text-lg font-bold text-gray-800 mb-4">Fitur untuk Pencari Jasa</h2>
            <div className="space-y-3">
              {fiturClient.map(item => (
                <div key={item.no} className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-lg transition-all cursor-pointer">
                  <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">
                    {item.no}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-800">{item.title}</p>
                    <p className="text-xs text-gray-500">{item.desc}</p>
                  </div>
                  <item.icon size={16} className="text-green-600 flex-shrink-0 mt-1" />
                </div>
              ))}
            </div>
          </AnimatedCard>
        </div>
      </div>
    </AnimatedWrapper>
  );
}

import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase, DollarSign, Star, Clock, TrendingUp,
  FileText, AlertCircle, CheckCircle, Send, Eye, Activity
} from 'lucide-react';
import { AnimatedWrapper } from '../components/ui/AnimatedWrapper';
import { AnimatedCard } from '../components/ui/AnimatedCard';

export default function PenjokiDashboard() {
  const { user } = useAuth();
  const { jobs, proposals, earnings, reviews, wallets, getProfile, messages } = useData();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'overview' | 'jobs' | 'progress' | 'features'>('overview');

  if (!user) return null;

  const myJobs = jobs.filter(j => j.freelancerId === user.id);
  const activeJobs = myJobs.filter(j => j.status === 'active');
  const completedJobs = myJobs.filter(j => j.status === 'completed');
  const myEarnings = earnings.filter(e => e.userId === user.id);
  const totalEarnings = myEarnings.reduce((sum, e) => sum + e.amount, 0);
  const pendingEarnings = myEarnings.filter(e => e.status === 'pending').reduce((sum, e) => sum + e.amount, 0);
  const myWallet = wallets.find(w => w.userId === user.id);
  const myReviews = reviews.filter(r => r.reviewedUserId === user.id);
  const avgRating = myReviews.length > 0 ? myReviews.reduce((sum, r) => sum + r.rating, 0) / myReviews.length : 0;
  const jobsWithAcceptedProposal = proposals.filter(p => p.status === 'accepted').map(p => p.jobId);
  const openJobs = jobs.filter(j => j.status === 'open' && !jobsWithAcceptedProposal.includes(j.id));
  const myProposals = proposals.filter(p => p.freelancerId === user.id);
  const pendingProposals = myProposals.filter(p => p.status === 'pending');
  const deadlineJobs = activeJobs.filter(j => {
    const deadline = new Date(j.deadline);
    const now = new Date();
    const diff = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    return diff <= 3 && diff >= 0;
  });
  const myConversations = messages.filter(m => m.senderId === user.id || m.receiverId === user.id);

  const fiturUtama = [
    { no: 1, title: 'Cari Job Penyedia', desc: 'Temukan job terbaik yang sesuai dengan keahlian dan minat Anda', icon: Briefcase },
    { no: 2, title: 'Hakim Proposal', desc: 'Kriteria penilaian dengan harga, waktu, dan kualitas', icon: FileText },
    { no: 3, title: 'Ketika Job Aktif', desc: 'Pertanyaan pekerjaan yang sedang berlangsung, dan proses penyelesaian', icon: Clock },
    { no: 4, title: 'Chat & Diskusi', desc: 'Komunikasi langsung antara penyedia dan client', icon: Send },
    { no: 5, title: 'Escore & Penyampaian Aman', desc: 'Dua cara sistem menghargai pekerjaan selama chat dan diskusi', icon: CheckCircle },
    { no: 6, title: 'Earnings & Wallet', desc: 'Dapatkan penghasilan dari setiap job yang selesai', icon: DollarSign },
    { no: 7, title: 'Layanan & Paket Jasa', desc: 'Pilih paket layanan yang sesuai untuk memenuhi kebutuhan client', icon: Star },
    { no: 8, title: 'Portofolio', desc: 'Tampilkan hasil kerja Anda untuk menarik client baru', icon: Eye },
    { no: 9, title: 'Review & Rating', desc: 'Dapatkan review dari client untuk meningkatkan reputasi Anda', icon: Star },
    { no: 10, title: 'Notifikasi Real-time', desc: 'Dapatkan notifikasi saat ada job baru, pesan masuk, atau penawaran', icon: AlertCircle },
  ];

  const fiturDetail = [
    { no: 1, title: 'Cari Job', desc: `${openJobs.length} job baru tersedia`, status: 'green', action: 'Lihat Detail' },
    { no: 2, title: 'Ajukan Proposal', desc: `${pendingProposals.length} proposal menunggu`, status: 'orange', action: 'Kirim Ulang' },
    { no: 3, title: 'Proposal Bayar', desc: 'Dibayar 100%', status: 'green', action: 'Lihat Detail' },
    { no: 4, title: 'Job Aktif', desc: `${activeJobs.length} sedang dikerjakan`, status: 'blue', action: 'Lihat Detail' },
    { no: 5, title: 'Chat & Diskusi', desc: `${myConversations.length} percakapan aktif`, status: 'blue', action: 'Buka Chat' },
    { no: 6, title: 'Upload Hasil & Review', desc: 'Hasil upload berhasil', status: 'green', action: 'Lihat Detail' },
    { no: 7, title: 'Penyerahan & Ekspor', desc: 'File siap diunduh', status: 'green', action: 'Download' },
    { no: 8, title: 'Earnings & Wallet', desc: `Rp ${(myWallet?.balance || 0).toLocaleString('id-ID')} tersedia`, status: 'blue', action: 'Tarik Dana' },
    { no: 9, title: 'Laporan & Pelatihan', desc: 'Laporan bulan ini', status: 'orange', action: 'Lihat' },
    { no: 10, title: 'Review & Rating', desc: `${avgRating.toFixed(1)}/5 dari ${myReviews.length} client`, status: 'green', action: 'Lihat Review' },
  ];

  return (
    <AnimatedWrapper animation="fade-in" className="space-y-6">
      {/* Tab Switch */}
      <div className="flex gap-2">
        <button onClick={() => setActiveTab('overview')} className={`px-4 py-2 rounded-lg text-sm font-medium ${activeTab === 'overview' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600'}`}>Profit Area</button>
        <button onClick={() => setActiveTab('jobs')} className={`px-4 py-2 rounded-lg text-sm font-medium ${activeTab === 'jobs' ? 'bg-green-600 text-white' : 'bg-white text-gray-600'}`}>Daftar Job</button>
        <button onClick={() => setActiveTab('progress')} className={`px-4 py-2 rounded-lg text-sm font-medium ${activeTab === 'progress' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600'}`}>Progres Job</button>
        <button onClick={() => setActiveTab('features')} className={`px-4 py-2 rounded-lg text-sm font-medium ${activeTab === 'features' ? 'bg-white text-gray-600 border' : 'bg-white text-gray-600'}`}>Fitur Detail</button>
      </div>

      {/* Profit Area Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <AnimatedCard delay={0.1} className="p-6 border-l-4 border-l-blue-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Job Aktif</p>
                  <h3 className="text-2xl font-bold text-gray-800 mt-1">{activeJobs.length}</h3>
                </div>
                <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center text-blue-600">
                  <Activity size={24} />
                </div>
              </div>
            </AnimatedCard>
            <AnimatedCard delay={0.2} className="p-6 border-l-4 border-l-green-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Job Selesai</p>
                  <h3 className="text-2xl font-bold text-gray-800 mt-1">{completedJobs.length}</h3>
                </div>
                <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center text-green-600">
                  <CheckCircle size={24} />
                </div>
              </div>
            </AnimatedCard>
            <AnimatedCard delay={0.3} className="p-6 border-l-4 border-l-yellow-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Rating</p>
                  <h3 className="text-2xl font-bold text-gray-800 mt-1 flex items-center gap-2">
                    {avgRating.toFixed(1)} <Star size={16} className="text-yellow-400 fill-yellow-400" />
                  </h3>
                </div>
                <div className="w-12 h-12 bg-yellow-50 rounded-full flex items-center justify-center text-yellow-600">
                  <Star size={24} />
                </div>
              </div>
            </AnimatedCard>
            <AnimatedCard delay={0.4} className="p-6 border-l-4 border-l-purple-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Pendapatan</p>
                  <h3 className="text-2xl font-bold text-gray-800 mt-1">Rp {(myWallet?.balance || 0).toLocaleString('id-ID')}</h3>
                </div>
                <div className="w-12 h-12 bg-purple-50 rounded-full flex items-center justify-center text-purple-600">
                  <TrendingUp size={24} />
                </div>
              </div>
            </AnimatedCard>
          </div>
          
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-12 lg:col-span-7">
               <AnimatedCard delay={0.5} className="p-6 h-full">
                <h2 className="text-lg font-bold text-gray-800 mb-4">Ringkasan Keuangan</h2>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                    <p className="text-sm font-medium text-gray-600">Total Pendapatan</p>
                    <p className="text-xl font-bold text-blue-700 mt-1">Rp {totalEarnings.toLocaleString('id-ID')}</p>
                  </div>
                  <div className="bg-orange-50 p-4 rounded-xl border border-orange-100">
                    <p className="text-sm font-medium text-gray-600">Pendapatan Tertunda</p>
                    <p className="text-xl font-bold text-orange-700 mt-1">Rp {pendingEarnings.toLocaleString('id-ID')}</p>
                  </div>
                </div>
                {deadlineJobs.length > 0 && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
                    <AlertCircle size={16} className="text-red-500" />
                    <p className="text-xs text-red-700">Terdapat <strong>{deadlineJobs.length} job</strong> dengan deadline dekat (3 hari lagi).</p>
                  </div>
                )}
                <div className="flex gap-3 mt-auto">
                  <button onClick={() => navigate('/jobs')} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">Lihat semua</button>
                  <button onClick={() => navigate('/proposals')} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm hover:bg-gray-50">Ajukan Proposal</button>
                </div>
               </AnimatedCard>
            </div>
            <div className="col-span-12 lg:col-span-5">
              <AnimatedCard delay={0.6} className="p-6 h-full">
                <h2 className="text-lg font-bold text-gray-800 mb-4">Fitur Utama</h2>
                <div className="space-y-3">
                  {fiturUtama.slice(0, 4).map(item => (
                    <div key={item.no} className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-lg transition-all cursor-pointer">
                      <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">
                        {item.no}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-800">{item.title}</p>
                        <p className="text-xs text-gray-500">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </AnimatedCard>
            </div>
          </div>
        </div>
      )}

      {/* Daftar Job Tab */}
      {activeTab === 'jobs' && (
        <AnimatedCard delay={0.2} className="bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col h-full">
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 px-6 py-4 border-b border-green-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
                  <Briefcase size={16} className="text-white" />
                </div>
                <div>
                  <h3 className="text-md font-bold text-gray-800">Daftar Job Terbaru</h3>
                  <p className="text-xs text-gray-500">Job baru yang belum dikerjakan - ajukan proposal Anda</p>
                </div>
              </div>
              <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full font-medium">{openJobs.length} tersedia</span>
            </div>
          </div>
          <div className="p-4 space-y-3">
            {openJobs.length === 0 ? (
              <div className="text-center py-8 text-gray-400 text-sm">Belum ada job baru tersedia</div>
            ) : (
              openJobs.slice(0, 8).map(job => {
                const client = getProfile(job.clientId);
                const daysLeft = Math.ceil((new Date(job.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                return (
                  <div key={job.id} className="p-4 border border-gray-200 rounded-lg hover:border-green-300 hover:bg-green-50/30 transition-all">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="text-sm font-bold text-gray-800">{job.title}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{client?.fullName} · {job.category}</p>
                        <p className="text-xs text-gray-400 mt-1 line-clamp-2">{job.description}</p>
                        <div className="flex items-center gap-3 mt-2">
                          <span className="text-sm font-bold text-green-600">Rp {job.price.toLocaleString('id-ID')}</span>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${daysLeft <= 3 ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600'}`}>
                            {daysLeft <= 0 ? 'Deadline hari ini' : `${daysLeft} hari lagi`}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => navigate('/proposals')}
                        className="ml-3 px-3 py-1.5 bg-green-600 text-white rounded-lg text-xs font-medium hover:bg-green-700 flex-shrink-0"
                      >
                        Ajukan
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
          <div className="px-4 pb-4">
            <button onClick={() => navigate('/jobs?tab=open')} className="w-full py-2.5 border-2 border-green-200 text-green-700 rounded-lg text-sm font-medium hover:bg-green-50 transition-all">
              Lihat Semua Job
            </button>
          </div>
        </AnimatedCard>
      )}

      {/* Progres Job Tab */}
      {activeTab === 'progress' && (
        <AnimatedCard delay={0.2} className="bg-white rounded-xl shadow-sm border border-blue-200 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b border-blue-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Clock size={16} className="text-white" />
                </div>
                <div>
                  <h3 className="text-md font-bold text-gray-800">Progres Job Saya</h3>
                  <p className="text-xs text-gray-500">Job yang sudah disetujui client dan sedang dikerjakan</p>
                </div>
              </div>
              <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full font-medium">{activeJobs.length} aktif</span>
            </div>
          </div>
          <div className="p-4 space-y-3">
            {activeJobs.length === 0 && completedJobs.length === 0 ? (
              <div className="text-center py-8 text-gray-400 text-sm">Belum ada job yang disetujui dan dikerjakan</div>
            ) : (
              <>
                {activeJobs.map(job => (
                  <div key={job.id} className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-medium text-gray-800">{job.title}</p>
                      <span className="text-xs px-2 py-1 bg-yellow-200 text-yellow-800 rounded-full font-medium">Dalam Proses</span>
                    </div>
                    <div className="w-full bg-yellow-200 rounded-full h-2.5">
                      <div className="bg-yellow-500 h-2.5 rounded-full transition-all" style={{ width: `${job.progress || 0}%` }} />
                    </div>
                    <div className="flex items-center justify-between mt-1">
                      <p className="text-xs text-gray-500">Progress: {job.progress || 0}%</p>
                      <button onClick={() => navigate('/jobs')} className="text-xs text-blue-600 hover:underline">Update Progress</button>
                    </div>
                  </div>
                ))}
                {completedJobs.map(job => (
                  <div key={job.id} className="p-4 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-medium text-gray-800">{job.title}</p>
                      <span className="text-xs px-2 py-1 bg-green-200 text-green-800 rounded-full font-medium">Selesai</span>
                    </div>
                    <div className="w-full bg-green-200 rounded-full h-2.5">
                      <div className="bg-green-500 h-2.5 rounded-full w-full" />
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        </AnimatedCard>
      )}

      {/* Fitur Detail */}
      {activeTab === 'features' && (
        <AnimatedCard delay={0.2} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-bold text-gray-800 mb-4">Fitur Detail Penyedia Jasa</h2>
          <div className="grid grid-cols-2 gap-4">
            {fiturDetail.map(item => (
              <div key={item.no} className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg border border-gray-100">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0 ${item.status === 'green' ? 'bg-green-500' : item.status === 'orange' ? 'bg-orange-500' : 'bg-blue-500'}`}>
                  {item.no}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-800">{item.title}</p>
                  <p className="text-xs text-gray-500 mt-1">{item.desc}</p>
                </div>
                <button className="text-xs text-blue-600 hover:underline flex-shrink-0">{item.action}</button>
              </div>
            ))}
          </div>
        </AnimatedCard>
      )}
    </AnimatedWrapper>
  );
}

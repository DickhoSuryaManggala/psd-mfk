import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useNavigate } from 'react-router-dom';
import { Bell, DollarSign, Clock, Briefcase, Send, CheckCircle } from 'lucide-react';

export default function JobAlertsPage() {
  const { user } = useAuth();
  const { jobs, proposals, getProfile } = useData();
  const navigate = useNavigate();

  if (!user) return null;

  // Open jobs that don't have accepted proposals yet — available for new proposals
  const jobsWithAcceptedProposal = proposals.filter(p => p.status === 'accepted').map(p => p.jobId);
  const openJobs = jobs.filter(j => j.status === 'open' && !jobsWithAcceptedProposal.includes(j.id));

  // Check if user already submitted proposals to any open job
  const myProposalJobIds = proposals.filter(p => p.freelancerId === user.id).map(p => p.jobId);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
            <Bell size={20} className="text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Job Alert</h1>
            <p className="text-sm text-gray-500">Notifikasi job baru yang cocok untuk Anda</p>
          </div>
        </div>
        <span className="text-sm px-3 py-1.5 bg-blue-100 text-blue-700 rounded-full font-medium">
          {openJobs.length} job tersedia
        </span>
      </div>

      {openJobs.length === 0 ? (
        <div className="bg-white rounded-xl p-12 shadow-sm border border-gray-100 text-center">
          <CheckCircle size={48} className="mx-auto mb-3 text-green-400" />
          <h3 className="text-lg font-bold text-gray-800 mb-1">Tidak Ada Job Baru</h3>
          <p className="text-sm text-gray-500">Semua job sudah ada yang mengerjakan. Cek lagi nanti!</p>
          <button
            onClick={() => navigate('/jobs?tab=open')}
            className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
          >
            Lihat Semua Job
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {openJobs.map(job => {
            const client = getProfile(job.clientId);
            const daysLeft = Math.ceil((new Date(job.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
            const alreadyApplied = myProposalJobIds.includes(job.id);

            return (
              <div key={job.id} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-all">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Briefcase size={16} className="text-blue-500" />
                      <h3 className="text-md font-semibold text-gray-800">{job.title}</h3>
                      {alreadyApplied && (
                        <span className="text-xs px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full">Sudah Diajukan</span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500 mb-2">{client?.fullName} · {job.category}</p>
                    <p className="text-sm text-gray-600 line-clamp-2">{job.description}</p>
                    <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
                      <span className="flex items-center gap-1 font-medium text-green-600">
                        <DollarSign size={14} /> Rp {job.price.toLocaleString('id-ID')}
                      </span>
                      <span className={`flex items-center gap-1 ${daysLeft <= 3 ? 'text-red-600 font-medium' : ''}`}>
                        <Clock size={14} />
                        {daysLeft <= 0 ? 'Deadline hari ini!' : `${daysLeft} hari lagi`}
                      </span>
                    </div>
                    {job.requirements && job.requirements.length > 0 && (
                      <div className="flex gap-1.5 mt-2 flex-wrap">
                        {job.requirements.slice(0, 3).map((req, i) => (
                          <span key={i} className="text-xs px-2 py-0.5 bg-blue-50 text-blue-600 rounded">{req}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => navigate('/proposals')}
                    disabled={alreadyApplied}
                    className={`ml-4 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 flex-shrink-0 ${
                      alreadyApplied
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    <Send size={14} />
                    {alreadyApplied ? 'Sudah Diajukan' : 'Ajukan Proposal'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { CheckCircle, XCircle, Clock, Send, Star, Image, MapPin, Briefcase, ExternalLink, MessageSquare } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import PaymentModal from '../components/PaymentModal';
import { AnimatedWrapper } from '../components/ui/AnimatedWrapper';
import { AnimatedCard } from '../components/ui/AnimatedCard';

export default function ProposalsPage() {
  const { user } = useAuth();
  const { proposals, jobs, updateProposalStatus, updateJobStatus, addProposal, getProfile, portfolios, reviews, refreshData, ensureConversation } = useData();
  const navigate = useNavigate();
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentJobId, setPaymentJobId] = useState('');
  const [selectedJobId, setSelectedJobId] = useState('');
  const [proposalText, setProposalText] = useState('');
  const [proposalPrice, setProposalPrice] = useState<number | ''>('');
  const [proposalDays, setProposalDays] = useState<number | ''>('');
  const [acceptMessage, setAcceptMessage] = useState('');

  if (!user) return null;

  const myProposals = proposals.filter(p => p.freelancerId === user.id);
  const incomingProposals = proposals.filter(p => jobs.some(j => j.id === p.jobId && j.clientId === user.id));
  const displayProposals = user.role === 'penjoki' ? myProposals : incomingProposals;
  // Only show jobs that are open AND don't have an accepted proposal yet
  const jobsWithAcceptedProposal = proposals.filter(p => p.status === 'accepted').map(p => p.jobId);
  const openJobs = jobs.filter(j => j.status === 'open' && !jobsWithAcceptedProposal.includes(j.id));

  const handleAccept = async (proposalId: string, jobId: string) => {
    const proposal = proposals.find(p => p.id === proposalId);
    await updateProposalStatus(proposalId, 'accepted');
    await updateJobStatus(jobId, 'applied');
    // Set freelancer_id on the job so freelancer can see it in Progress Job
    if (proposal) {
      await supabase.from('jobs').update({ freelancer_id: proposal.freelancerId }).eq('id', jobId);
    }
    await refreshData();
    setAcceptMessage('Proposal diterima! Silakan lakukan pembayaran untuk memulai pekerjaan.');
    setPaymentJobId(jobId);
    setTimeout(() => {
      setAcceptMessage('');
      setShowPaymentModal(true);
    }, 1500);
  };

  const handleReject = (proposalId: string) => {
    updateProposalStatus(proposalId, 'rejected');
  };

  const handleSubmitProposal = async () => {
    if (!selectedJobId || !proposalText || !proposalPrice || !proposalDays) return;
    await addProposal({
      jobId: selectedJobId,
      proposalText: proposalText,
      price: Number(proposalPrice),
      estimatedDays: Number(proposalDays),
    });
    setShowSubmitModal(false);
    setSelectedJobId('');
    setProposalText('');
    setProposalPrice('');
    setProposalDays('');
  };

  return (
    <AnimatedWrapper animation="fade-in" className="space-y-6">
      <div className="flex items-center justify-between">
      <h1 className="text-2xl font-bold text-gray-800">
          {user.role === 'penjoki' ? 'Proposal Saya' : 'Proposal Masuk'}
        </h1>
        {user.role === 'penjoki' && (
          <button onClick={() => setShowSubmitModal(true)} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 flex items-center gap-2">
            <Send size={16} /> Ajukan Proposal
          </button>
        )}
      </div>

      {acceptMessage && (
        <div className="bg-green-50 text-green-700 p-4 rounded-lg text-sm flex items-center gap-2">
          <CheckCircle size={18} />
          <div>
            <p className="font-medium">{acceptMessage}</p>
            <p className="text-xs text-green-600 mt-1">Mengalihkan ke halaman pembayaran...</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        {displayProposals.map(proposal => {
          const job = jobs.find(j => j.id === proposal.jobId);
          const freelancer = getProfile(proposal.freelancerId);
          const client = job ? getProfile(job.clientId) : null;
          return (
            <AnimatedCard key={proposal.id} className="p-6">
              <div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-md font-semibold text-gray-800">{job?.title}</h3>
                    <span className={`text-xs px-2 py-1 rounded-full flex items-center gap-1 ${
                      proposal.status === 'accepted' ? 'bg-green-100 text-green-700' :
                      proposal.status === 'rejected' ? 'bg-red-100 text-red-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {proposal.status === 'accepted' && <CheckCircle size={12} />}
                      {proposal.status === 'rejected' && <XCircle size={12} />}
                      {proposal.status === 'pending' && <Clock size={12} />}
                      {proposal.status.charAt(0).toUpperCase() + proposal.status.slice(1)}
                    </span>
                  </div>

                  {/* Freelancer Profile Section */}
                  {user.role === 'pencari_jasa' && freelancer && (
                    <div className="flex gap-4 mb-3 p-3 bg-gray-50 rounded-lg">
                      <img src={freelancer.avatar} alt={freelancer.fullName} className="w-14 h-14 rounded-full object-cover flex-shrink-0" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold text-gray-800">{freelancer.fullName}</p>
                          <div className="flex items-center gap-0.5">
                            {[1,2,3,4,5].map(i => (
                              <Star key={i} size={12} className={i <= Math.round(freelancer.rating || 0) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
                            ))}
                            <span className="text-xs text-gray-500 ml-1">({freelancer.rating || 0})</span>
                          </div>
                          <div className="ml-auto flex items-center gap-2">
                            <button
                              onClick={async () => {
                                if (!job) return;
                                const conv = await ensureConversation(proposal.freelancerId, job.id);
                                navigate('/messages', { state: { conversationId: conv?.id, freelancerId: proposal.freelancerId, jobId: job.id } });
                              }}
                              className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-blue-600 bg-blue-50 rounded hover:bg-blue-100 transition-colors"
                            >
                              <MessageSquare size={12} /> Chat
                            </button>
                            <Link
                              to={`/portfolio/${freelancer.username}`}
                              target="_blank"
                              className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-indigo-600 bg-indigo-50 rounded hover:bg-indigo-100 transition-colors"
                            >
                              <ExternalLink size={12} /> Detail Portfolio
                            </Link>
                          </div>
                        </div>
                        {freelancer.bio && <p className="text-xs text-gray-500 mt-0.5">{freelancer.bio}</p>}
                        <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                          {freelancer.address && <span className="flex items-center gap-1"><MapPin size={10} /> {freelancer.address}</span>}
                          <span className="flex items-center gap-1"><Briefcase size={10} /> {freelancer.totalJobs || 0} job selesai</span>
                        </div>
                        {freelancer.skills && freelancer.skills.length > 0 && (
                          <div className="flex gap-1 mt-1.5 flex-wrap">
                            {freelancer.skills.slice(0, 4).map((skill: string, i: number) => (
                              <span key={i} className="text-xs px-1.5 py-0.5 bg-blue-50 text-blue-600 rounded">{skill}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Freelancer Portfolio Preview */}
                  {user.role === 'pencari_jasa' && (() => {
                    const freelancerPortfolios = portfolios.filter(p => p.userId === proposal.freelancerId);
                    const freelancerReviews = reviews.filter(r => r.reviewedUserId === proposal.freelancerId);
                    return (
                      <>
                        {freelancerPortfolios.length > 0 && (
                          <div className="mb-3">
                            <p className="text-xs font-medium text-gray-500 mb-1.5 flex items-center gap-1"><Image size={12} /> Portfolio ({freelancerPortfolios.length})</p>
                            <div className="flex gap-2 overflow-x-auto pb-1">
                              {freelancerPortfolios.slice(0, 4).map(p => (
                                <div key={p.id} className="flex-shrink-0 w-24">
                                  <img src={p.imageUrl} alt={p.title} className="w-24 h-16 object-cover rounded-lg border border-gray-200" />
                                  <p className="text-xs text-gray-500 truncate mt-0.5">{p.title}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        {freelancerReviews.length > 0 && (
                          <div className="mb-3">
                            <p className="text-xs font-medium text-gray-500 mb-1.5">Review Terbaru</p>
                            <div className="p-2 bg-yellow-50 rounded-lg">
                              <p className="text-xs text-gray-600 italic">"{freelancerReviews[0].comment}"</p>
                              <div className="flex items-center gap-1 mt-1">
                                {[1,2,3,4,5].map(i => (
                                  <Star key={i} size={10} className={i <= freelancerReviews[0].rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                      </>
                    );
                  })()}

                  <p className="text-sm text-gray-600 mb-3">{proposal.proposalText}</p>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span className="font-medium">Harga: Rp {proposal.price.toLocaleString('id-ID')}</span>
                    <span>Estimasi: {proposal.estimatedDays} hari</span>
                    {user.role === 'penjoki' && <span>Client: {client?.fullName}</span>}
                  </div>
                </div>
                {user.role === 'pencari_jasa' && proposal.status === 'pending' && (
                  <div className="flex gap-2 justify-center mt-4 pt-4 border-t border-gray-100">
                    <button onClick={() => handleAccept(proposal.id, proposal.jobId)} className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700 flex items-center gap-1">
                      <CheckCircle size={14} /> Terima & Bayar
                    </button>
                    <button onClick={() => handleReject(proposal.id)} className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700 flex items-center gap-1">
                      <XCircle size={14} /> Tolak
                    </button>
                  </div>
                )}
              </div>
            </AnimatedCard>
          );
        })}
      </div>

      {/* Submit Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Ajukan Proposal</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Pilih Job</label>
                <select value={selectedJobId} onChange={(e) => setSelectedJobId(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm">
                  <option value="">-- Pilih Job --</option>
                  {openJobs.map(j => <option key={j.id} value={j.id}>{j.title}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi Proposal</label>
                <textarea value={proposalText} onChange={(e) => setProposalText(e.target.value)} rows={4} className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm" placeholder="Jelaskan keahlian dan rencana Anda..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Harga (Rp)</label>
                  <input type="number" value={proposalPrice} onChange={(e) => setProposalPrice(e.target.value === '' ? '' : Number(e.target.value))} className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm" placeholder="Contoh: 500000" min={0} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Estimasi (hari)</label>
                  <input type="number" value={proposalDays} onChange={(e) => setProposalDays(e.target.value === '' ? '' : Number(e.target.value))} className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm" placeholder="Contoh: 3" min={1} />
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowSubmitModal(false)} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm">Batal</button>
              <button onClick={handleSubmitProposal} className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">Kirim</button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Modal Popup */}
      <PaymentModal isOpen={showPaymentModal} onClose={() => setShowPaymentModal(false)} jobId={paymentJobId} />
    </AnimatedWrapper>
  );
}

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { supabase } from '../lib/supabase';
import { useSearchParams } from 'react-router-dom';
import { Search, Clock, DollarSign, Lock, Activity, FileText, CheckCircle2, AlertTriangle, RefreshCw, ThumbsUp, Loader2, Upload, X, File, Image as ImageIcon, Star } from 'lucide-react';
import { AnimatedWrapper } from '../components/ui/AnimatedWrapper';
import { AnimatedCard } from '../components/ui/AnimatedCard';

interface JobUpdate {
  id: string;
  job_id: string;
  user_id: string;
  type: string;
  message: string;
  progress: number;
  attachments: string[];
  created_at: string;
}

export default function JobsPage() {
  const { user } = useAuth();
  const { jobs, proposals, escrows, getProfile, refreshData } = useData();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || (user?.role === 'penjoki' ? 'open' : 'all');
  const [activeView, setActiveView] = useState(initialTab);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState(initialTab === 'open' ? 'open' : initialTab === 'progress' ? 'active' : 'all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [jobUpdatesMap, setJobUpdatesMap] = useState<Record<string, JobUpdate[]>>({});
  const [expandedJobId, setExpandedJobId] = useState<string | null>(null);
  const [revisionModal, setRevisionModal] = useState<{ jobId: string; open: boolean }>({ jobId: '', open: false });
  const [revisionMessage, setRevisionMessage] = useState('');
  const [revisionFiles, setRevisionFiles] = useState<{ name: string; url: string; size: number; type: string }[]>([]);
  const [revisionUploading, setRevisionUploading] = useState(false);
  const revisionFileRef = useRef<HTMLInputElement>(null);
  const [approveModal, setApproveModal] = useState<{ jobId: string; open: boolean }>({ jobId: '', open: false });
  const [reviewComment, setReviewComment] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [processing, setProcessing] = useState('');

  if (!user) return null;

  useEffect(() => {
    const loadUpdates = async () => {
      const activeJobIds = jobs
        .filter(j => j.status === 'active' || j.status === 'completed')
        .map(j => j.id);
      if (activeJobIds.length === 0) return;

      const { data } = await supabase
        .from('job_updates')
        .select('*')
        .in('job_id', activeJobIds)
        .order('created_at', { ascending: false });

      if (data) {
        const map: Record<string, JobUpdate[]> = {};
        (data as JobUpdate[]).forEach(u => {
          if (!map[u.job_id]) map[u.job_id] = [];
          map[u.job_id].push(u);
        });
        setJobUpdatesMap(map);
      }
    };
    loadUpdates();
  }, [jobs]);

  const filteredJobs = jobs.filter(job => {
    const matchSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) || job.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'all' || job.status === statusFilter;
    const matchCategory = categoryFilter === 'all' || job.category === categoryFilter;
    const matchOwnership = user.role === 'penjoki' || job.clientId === user.id;
    return matchSearch && matchStatus && matchCategory && matchOwnership;
  });

  const categories = [...new Set(jobs.map(j => j.category))];
  const jobsWithAcceptedProposal = proposals.filter(p => p.status === 'accepted').map(p => p.jobId);

  // Client: Request Revision
  // File upload for revision modal
  const handleRevisionFileSelect = async (selectedFiles: FileList | null) => {
    if (!selectedFiles || !user) return;
    setRevisionUploading(true);
    for (const file of Array.from(selectedFiles)) {
      if (file.size > 10 * 1024 * 1024) { alert(`File "${file.name}" terlalu besar (max 10MB)`); continue; }
      try {
        const fName = `revisions/${user.id}/${Date.now()}-${file.name.replace(/\s/g, '_')}`;
        const { error } = await supabase.storage.from('profiles').upload(fName, file, { upsert: true });
        if (error) {
          setRevisionFiles(prev => [...prev, { name: file.name, url: URL.createObjectURL(file), size: file.size, type: file.type }]);
          continue;
        }
        const { data: urlData } = supabase.storage.from('profiles').getPublicUrl(fName);
        setRevisionFiles(prev => [...prev, { name: file.name, url: urlData.publicUrl, size: file.size, type: file.type }]);
      } catch {
        setRevisionFiles(prev => [...prev, { name: file.name, url: URL.createObjectURL(file), size: file.size, type: file.type }]);
      }
    }
    setRevisionUploading(false);
  };

  const handleRequestRevision = async (jobId: string) => {
    if (!revisionMessage.trim() && revisionFiles.length === 0) return;
    setProcessing(jobId);
    const job = jobs.find(j => j.id === jobId);
    if (!job) return;

    try {
      await supabase.from('revisions').insert({
        job_id: jobId,
        client_id: user.id,
        freelancer_id: job.freelancerId,
        message: revisionMessage,
        status: 'pending',
        attachments: revisionFiles.map(f => f.url),
      });
      await supabase.from('jobs').update({ revision_status: 'revision_requested', revision_notes: revisionMessage }).eq('id', jobId);
      await refreshData();
      setRevisionModal({ jobId: '', open: false });
      setRevisionMessage('');
      setRevisionFiles([]);
    } catch (err) {
      console.error('Revision error:', err);
    }
    setProcessing('');
  };

  // Client: Approve job (Sudah Benar) → Open modal
  const handleApprove = async (jobId: string) => {
    setApproveModal({ jobId, open: true });
    setReviewComment('');
    setReviewRating(5);
  };

  // Client: Confirm approval with review
  const handleConfirmApproval = async (jobId: string) => {
    setProcessing(jobId);
    try {
      const job = jobs.find(j => j.id === jobId);
      const escrow = escrows.find(e => e.jobId === jobId && e.status === 'frozen');
      if (escrow) {
        await supabase.from('escrows').update({
          status: 'released',
          released_at: new Date().toISOString(),
        }).eq('id', escrow.id);

        const { data: freelancerWallet } = await supabase
          .from('wallets').select('*').eq('user_id', escrow.freelancerId).single();

        if (freelancerWallet) {
          await supabase.from('wallets').update({
            balance: freelancerWallet.balance + escrow.paidAmount,
            total_earned: freelancerWallet.total_earned + escrow.paidAmount,
          }).eq('user_id', escrow.freelancerId);
        }

        await supabase.from('transactions').insert({
          user_id: escrow.freelancerId,
          job_id: jobId,
          type: 'escrow_release',
          amount: escrow.paidAmount,
          description: 'Dana escrow dicairkan - job disetujui',
          status: 'success',
          reference_id: 'REL-' + Date.now(),
        });
      }

      // Save review for freelancer
      if (job && job.freelancerId) {
        await supabase.from('reviews').insert({
          job_id: jobId,
          reviewer_id: user.id,
          reviewed_user_id: job.freelancerId,
          rating: reviewRating,
          comment: reviewComment || 'Pekerjaan bagus!',
        });
      }

      // Update job status
      await supabase.from('jobs').update({
        status: 'completed',
        progress: 100,
        revision_status: 'approved',
      }).eq('id', jobId);

      await refreshData();
      setApproveModal({ jobId: '', open: false });
    } catch (err) {
      console.error('Approve error:', err);
    }
    setProcessing('');
  };

  return (
    <AnimatedWrapper animation="fade-in" className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Progres Job</h1>
        {user.role === 'penjoki' && (
          <div className="flex gap-2">
            <button
              onClick={() => { setActiveView('open'); setStatusFilter('open'); setSearchParams({ tab: 'open' }); }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeView === 'open' ? 'bg-green-600 text-white' : 'bg-white text-gray-600 border'}`}
            >
              Daftar Job
            </button>
            <button
              onClick={() => { setActiveView('progress'); setStatusFilter('active'); setSearchParams({ tab: 'progress' }); }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeView === 'progress' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border'}`}
            >
              Progres Saya
            </button>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="flex gap-4 items-center">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Cari job..." className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none">
            <option value="all">Semua Status</option>
            <option value="open">Open</option>
            <option value="applied">Applied</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
          </select>
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none">
            <option value="all">Semua Kategori</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {/* Job List */}
      <div className="grid grid-cols-1 gap-4">
        {filteredJobs.map(job => {
          const client = getProfile(job.clientId);
          const freelancer = getProfile(job.freelancerId || '');
          const progress = job.progress || 0;
          const updates = jobUpdatesMap[job.id] || [];
          const isExpanded = expandedJobId === job.id;
          const isActive = job.status === 'active';
          const isCompleted = job.status === 'completed';
          const hasRevision = job.revisionStatus === 'revision_requested';

          return (
            <AnimatedCard key={job.id} delay={0.05} className="hover:shadow-md transition-all overflow-hidden">
              <div className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-lg font-semibold text-gray-800">{job.title}</h3>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        job.status === 'open' && !jobsWithAcceptedProposal.includes(job.id) ? 'bg-green-100 text-green-700' :
                        job.status === 'open' && jobsWithAcceptedProposal.includes(job.id) ? 'bg-gray-100 text-gray-700' :
                        job.status === 'active' ? 'bg-yellow-100 text-yellow-700' :
                        job.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                        job.status === 'applied' ? 'bg-purple-100 text-purple-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {job.status === 'open' && jobsWithAcceptedProposal.includes(job.id) ? (
                          <span className="flex items-center gap-1"><Lock size={10} /> Ditutup</span>
                        ) : (
                          job.status.charAt(0).toUpperCase() + job.status.slice(1)
                        )}
                      </span>
                      {hasRevision && (
                        <span className="text-xs px-2 py-1 bg-orange-100 text-orange-700 rounded-full flex items-center gap-1">
                          <AlertTriangle size={10} /> Revisi Diminta
                        </span>
                      )}
                      {job.revisionStatus === 'approved' && (
                        <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full flex items-center gap-1">
                          <ThumbsUp size={10} /> Disetujui
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{job.description}</p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span className="flex items-center gap-1"><DollarSign size={14} /> Rp {job.price.toLocaleString('id-ID')}</span>
                      <span className="flex items-center gap-1"><Clock size={14} /> Deadline: {new Date(job.deadline).toLocaleDateString('id-ID')}</span>
                      <span className="px-2 py-0.5 bg-gray-100 rounded text-xs">{job.category}</span>
                    </div>
                    {job.requirements && job.requirements.length > 0 && (
                      <div className="flex gap-2 mt-2 flex-wrap">
                        {job.requirements.map((req, i) => (
                          <span key={i} className="text-xs px-2 py-1 bg-blue-50 text-blue-600 rounded">{req}</span>
                        ))}
                      </div>
                    )}
                    {hasRevision && job.revisionNotes && (
                      <div className="mt-2 p-2 bg-orange-50 rounded-lg border border-orange-200">
                        <p className="text-xs text-orange-700"><strong>Catatan Revisi:</strong> {job.revisionNotes}</p>
                      </div>
                    )}
                  </div>
                  <div className="text-right ml-4 flex-shrink-0">
                    {user.role === 'penjoki' && <p className="text-sm text-gray-500">Client: {client?.fullName}</p>}
                    {user.role === 'pencari_jasa' && freelancer && <p className="text-sm text-gray-500">Freelancer: {freelancer.fullName}</p>}
                  </div>
                </div>

                {/* Progress Bar */}
                {(isActive || isCompleted) && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Activity size={14} className={progress >= 100 ? 'text-green-600' : 'text-blue-600'} />
                        <span className="text-sm font-medium text-gray-700">Progress</span>
                      </div>
                      <span className={`text-sm font-bold ${progress >= 100 ? 'text-green-600' : 'text-blue-600'}`}>{progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                      <div className={`h-2.5 rounded-full transition-all ${progress >= 100 ? 'bg-green-500' : 'bg-blue-500'}`} style={{ width: `${Math.min(progress, 100)}%` }} />
                    </div>

                    {/* Client Action Buttons */}
                    {user.role === 'pencari_jasa' && isActive && !hasRevision && (
                      <div className="flex gap-2 mt-3">
                        <button
                          onClick={() => setRevisionModal({ jobId: job.id, open: true })}
                          disabled={processing === job.id}
                          className="px-3 py-1.5 bg-orange-100 text-orange-700 rounded-lg text-xs font-medium hover:bg-orange-200 flex items-center gap-1"
                        >
                          <RefreshCw size={12} /> Minta Revisi
                        </button>
                        <button
                          onClick={() => handleApprove(job.id)}
                          disabled={processing === job.id}
                          className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-xs font-medium hover:bg-green-700 flex items-center gap-1 disabled:opacity-50"
                        >
                          {processing === job.id ? <Loader2 size={12} className="animate-spin" /> : <ThumbsUp size={12} />}
                          Sudah Benar & Cairkan Dana
                        </button>
                      </div>
                    )}

                    {updates.length > 0 && (
                      <button onClick={() => setExpandedJobId(isExpanded ? null : job.id)} className="mt-2 text-xs text-blue-600 hover:underline flex items-center gap-1">
                        <FileText size={12} />
                        {isExpanded ? 'Sembunyikan' : `Lihat ${updates.length} update progress`}
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Expanded Updates */}
              {isExpanded && updates.length > 0 && (
                <div className="bg-gray-50 border-t border-gray-200 p-4">
                  <h4 className="text-sm font-bold text-gray-700 mb-3">Riwayat Progress</h4>
                  <div className="space-y-2">
                    {updates.slice(0, 5).map(update => {
                      const author = getProfile(update.user_id);
                      return (
                        <div key={update.id} className={`p-3 rounded-lg ${update.type === 'deliverable' ? 'bg-green-50 border border-green-200' : 'bg-white border border-gray-100'}`}>
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center gap-2">
                              <img src={author?.avatar} alt="" className="w-5 h-5 rounded-full" />
                              <span className="text-xs font-medium text-gray-700">{author?.fullName}</span>
                              {update.type === 'deliverable' && (
                                <span className="text-xs px-1.5 py-0.5 bg-green-200 text-green-700 rounded flex items-center gap-0.5">
                                  <CheckCircle2 size={10} /> File Dikirim
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded font-medium">{update.progress}%</span>
                              <span className="text-xs text-gray-400">{new Date(update.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                          </div>
                          <p className="text-xs text-gray-600">{update.message}</p>
                          {update.attachments && update.attachments.length > 0 && (
                            <div className="flex gap-2 mt-1.5 flex-wrap">
                              {update.attachments.map((url, i) => (
                                <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="text-xs px-2 py-1 bg-white border border-gray-200 rounded hover:bg-gray-50 text-blue-600">File {i + 1}</a>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </AnimatedCard>
          );
        })}
      </div>

      {/* Revision Modal */}
      {revisionModal.open && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-gray-800 mb-2 flex items-center gap-2">
              <RefreshCw size={18} className="text-orange-600" /> Minta Revisi
            </h3>
            <p className="text-sm text-gray-500 mb-4">Jelaskan apa yang perlu direvisi oleh freelancer</p>

            <textarea
              value={revisionMessage}
              onChange={(e) => setRevisionMessage(e.target.value)}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 mb-4"
              placeholder="Contoh: Warna font kurang sesuai, tolong ganti menjadi biru..."
            />

            {/* File Upload */}
            <div className="mb-4">
              <label className="block text-xs font-medium text-gray-600 mb-1">Lampiran File / Foto (opsional)</label>
              <div
                onClick={() => revisionFileRef.current?.click()}
                className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center cursor-pointer hover:border-orange-400 hover:bg-orange-50 transition-all"
              >
                {revisionUploading ? (
                  <Loader2 size={20} className="animate-spin mx-auto text-orange-500" />
                ) : (
                  <>
                    <Upload size={20} className="mx-auto text-gray-400 mb-1" />
                    <p className="text-xs text-gray-500">Klik untuk upload foto atau file</p>
                    <p className="text-xs text-gray-400">PDF, Gambar, Dokumen (max 10MB)</p>
                  </>
                )}
                <input
                  ref={revisionFileRef}
                  type="file"
                  multiple
                  accept=".pdf,.doc,.docx,.ppt,.pptx,.jpg,.jpeg,.png,.gif,.zip"
                  onChange={(e) => handleRevisionFileSelect(e.target.files)}
                  className="hidden"
                />
              </div>

              {revisionFiles.length > 0 && (
                <div className="mt-2 space-y-1.5">
                  {revisionFiles.map((file, i) => (
                    <div key={i} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-2 min-w-0">
                        {file.type.startsWith('image/') ? <ImageIcon size={14} className="text-blue-500" /> : <File size={14} className="text-gray-500" />}
                        <span className="text-xs text-gray-700 truncate">{file.name}</span>
                        <span className="text-xs text-gray-400">({(file.size / 1024).toFixed(0)} KB)</span>
                      </div>
                      <button onClick={() => setRevisionFiles(prev => prev.filter((_, idx) => idx !== i))} className="text-gray-400 hover:text-red-500">
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <button onClick={() => { setRevisionModal({ jobId: '', open: false }); setRevisionMessage(''); setRevisionFiles([]); }} className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm">Batal</button>
              <button
                onClick={() => handleRequestRevision(revisionModal.jobId)}
                disabled={(!revisionMessage.trim() && revisionFiles.length === 0) || processing !== ''}
                className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-lg text-sm hover:bg-orange-700 disabled:opacity-50"
              >
                {processing ? 'Mengirim...' : 'Kirim Revisi'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Approval Modal with Review & Rating */}
      {approveModal.open && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-gray-800 mb-1 flex items-center gap-2">
              <ThumbsUp size={20} className="text-green-600" /> Setujui & Cairkan Dana
            </h3>
            <p className="text-sm text-gray-500 mb-5">Berikan review dan rating untuk freelancer sebelum mencairkan dana</p>

            {/* Star Rating */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Rating Freelancer</label>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    onClick={() => setReviewRating(star)}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      size={32}
                      className={star <= reviewRating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}
                    />
                  </button>
                ))}
                <span className="ml-2 text-sm font-medium text-gray-600">{reviewRating}/5</span>
              </div>
            </div>

            {/* Review Comment */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Review (opsional)</label>
              <textarea
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="Contoh: Pekerjaan sangat bagus, tepat waktu, dan sesuai ekspektasi..."
              />
            </div>

            {/* Info */}
            <div className="bg-green-50 rounded-lg p-3 mb-4 border border-green-200">
              <p className="text-xs text-green-700 flex items-center gap-1">
                <CheckCircle2 size={14} />
                Dana escrow akan dicairkan ke wallet freelancer setelah Anda mengkonfirmasi.
              </p>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={() => setApproveModal({ jobId: '', open: false })}
                className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg text-sm hover:bg-gray-50"
              >
                Batal
              </button>
              <button
                onClick={() => handleConfirmApproval(approveModal.jobId)}
                disabled={processing !== ''}
                className="flex-1 px-4 py-2.5 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700 disabled:opacity-50 flex items-center justify-center gap-2 font-medium"
              >
                {processing ? <Loader2 size={16} className="animate-spin" /> : <ThumbsUp size={16} />}
                {processing ? 'Memproses...' : 'Konfirmasi & Cairkan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AnimatedWrapper>
  );
}

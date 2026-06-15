import { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { supabase } from '../lib/supabase';
import { Upload, FileText, X, Loader2, CheckCircle2, Send, Clock, File, Image as ImageIcon, AlertCircle } from 'lucide-react';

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

export default function JobProgressPage() {
  const { user } = useAuth();
  const { jobs, escrows, getProfile, refreshData } = useData();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [progressValue, setProgressValue] = useState(0);
  const [updateMessage, setUpdateMessage] = useState('');
  const [files, setFiles] = useState<{ name: string; url: string; size: number; type: string }[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [jobUpdates, setJobUpdates] = useState<JobUpdate[]>([]);
  const [loadingUpdates, setLoadingUpdates] = useState(false);

  if (!user) return null;

  // Get freelancer's active and completed jobs
  const myActiveJobs = jobs.filter(j => j.freelancerId === user.id && (j.status === 'active' || j.status === 'completed'));
  const selectedJob = myActiveJobs.find(j => j.id === selectedJobId);
  const jobEscrow = selectedJob ? escrows.find(e => e.jobId === selectedJob.id) : null;
  const jobClient = selectedJob ? getProfile(selectedJob.clientId) : null;

  const loadJobUpdates = async (jobId: string) => {
    setLoadingUpdates(true);
    try {
      const { data } = await supabase
        .from('job_updates')
        .select('*')
        .eq('job_id', jobId)
        .order('created_at', { ascending: true });
      if (data) setJobUpdates(data as JobUpdate[]);
    } catch (err) {
      console.error('Error loading updates:', err);
    }
    setLoadingUpdates(false);
  };

  const handleSelectJob = (jobId: string) => {
    setSelectedJobId(jobId);
    const job = myActiveJobs.find(j => j.id === jobId);
    setProgressValue((job as unknown as Record<string, number>)?.progress || 0);
    setFiles([]);
    setUpdateMessage('');
    if (jobId) loadJobUpdates(jobId);
  };

  const handleFileSelect = async (selectedFiles: FileList | null) => {
    if (!selectedFiles || !user) return;
    setUploading(true);

    for (const file of Array.from(selectedFiles)) {
      if (file.size > 10 * 1024 * 1024) {
        alert(`File "${file.name}" terlalu besar (max 10MB)`);
        continue;
      }
      try {
        const fileName = `deliverables/${user.id}/${Date.now()}-${file.name.replace(/\s/g, '_')}`;
        const { error } = await supabase.storage.from('profiles').upload(fileName, file, { upsert: true });
        if (error) {
          const localUrl = URL.createObjectURL(file);
          setFiles(prev => [...prev, { name: file.name, url: localUrl, size: file.size, type: file.type }]);
          continue;
        }
        const { data: urlData } = supabase.storage.from('profiles').getPublicUrl(fileName);
        setFiles(prev => [...prev, { name: file.name, url: urlData.publicUrl, size: file.size, type: file.type }]);
      } catch {
        const localUrl = URL.createObjectURL(file);
        setFiles(prev => [...prev, { name: file.name, url: localUrl, size: file.size, type: file.type }]);
      }
    }
    setUploading(false);
  };

  const removeFile = (index: number) => setFiles(prev => prev.filter((_, i) => i !== index));

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) return <ImageIcon size={14} className="text-blue-500" />;
    if (type.includes('pdf')) return <FileText size={14} className="text-red-500" />;
    return <File size={14} className="text-gray-500" />;
  };

  // Submit progress update
  const handleUpdateProgress = async () => {
    if (!selectedJob || !user) return;
    if (!updateMessage.trim()) return;
    setSubmitting(true);

    try {
      // Insert job update
      await supabase.from('job_updates').insert({
        job_id: selectedJob.id,
        user_id: user.id,
        type: 'progress',
        message: updateMessage,
        progress: progressValue,
        attachments: files.map(f => f.url),
      });

      // Update job progress
      await supabase.from('jobs').update({ progress: progressValue }).eq('id', selectedJob.id);

      await refreshData();
      await loadJobUpdates(selectedJob.id);
      setUpdateMessage('');
      setFiles([]);
    } catch (err) {
      console.error('Error updating progress:', err);
    }
    setSubmitting(false);
  };

  // Submit final deliverable and mark complete
  const handleSubmitDeliverable = async () => {
    if (!selectedJob || !user) return;
    if (files.length === 0) {
      alert('Upload file hasil pekerjaan terlebih dahulu');
      return;
    }
    setSubmitting(true);

    try {
      await supabase.from('job_updates').insert({
        job_id: selectedJob.id,
        user_id: user.id,
        type: 'deliverable',
        message: updateMessage || 'Hasil pekerjaan telah dikirim',
        progress: 100,
        attachments: files.map(f => f.url),
      });

      await supabase.from('jobs').update({
        progress: 100,
        deliverables: files.map(f => f.url),
      }).eq('id', selectedJob.id);

      await refreshData();
      await loadJobUpdates(selectedJob.id);
      setUpdateMessage('');
      setFiles([]);
    } catch (err) {
      console.error('Error submitting deliverable:', err);
    }
    setSubmitting(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Progress Job</h1>
        {selectedJob && (
          <span className={`text-xs px-3 py-1.5 rounded-full font-medium ${
            selectedJob.status === 'active' ? 'bg-yellow-100 text-yellow-700' : 'bg-blue-100 text-blue-700'
          }`}>
            {selectedJob.status === 'active' ? 'Sedang Dikerjakan' : 'Selesai'}
          </span>
        )}
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Left: Job List */}
        <div className="col-span-4 space-y-3">
          <h3 className="text-sm font-medium text-gray-500">Job Saya</h3>
          {myActiveJobs.length === 0 ? (
            <div className="bg-white rounded-xl p-6 text-center text-gray-400 text-sm border border-gray-100">
              Belum ada job aktif
            </div>
          ) : (
            myActiveJobs.map(job => {
              const client = getProfile(job.clientId);
              const progress = (job as unknown as Record<string, number>).progress || 0;
              return (
                <button
                  key={job.id}
                  onClick={() => handleSelectJob(job.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-all ${
                    selectedJobId === job.id ? 'bg-blue-50 border-blue-300' : 'bg-white border-gray-100 hover:border-gray-300'
                  }`}
                >
                  <p className="text-sm font-medium text-gray-800 truncate">{job.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">Client: {client?.fullName}</p>
                  <div className="mt-2">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-gray-500">Progress</span>
                      <span className="font-medium">{progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div className={`h-1.5 rounded-full ${progress >= 100 ? 'bg-green-500' : 'bg-blue-500'}`} style={{ width: `${Math.min(progress, 100)}%` }} />
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Right: Progress Detail */}
        <div className="col-span-8">
          {!selectedJob ? (
            <div className="bg-white rounded-xl p-12 text-center text-gray-400 border border-gray-100">
              <Clock size={40} className="mx-auto mb-3 text-gray-300" />
              <p>Pilih job untuk melihat dan update progress</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Job Info */}
              <div className="bg-white rounded-xl p-5 border border-gray-100">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">{selectedJob.title}</h3>
                    <p className="text-sm text-gray-500 mt-1">Client: {jobClient?.fullName}</p>
                    <p className="text-sm text-gray-500">Deadline: {new Date(selectedJob.deadline).toLocaleDateString('id-ID')}</p>
                  </div>
                  {jobEscrow && (
                    <div className="text-right">
                      <p className="text-xs text-gray-500">Escrow</p>
                      <p className={`text-sm font-bold ${jobEscrow.status === 'frozen' ? 'text-orange-600' : 'text-green-600'}`}>
                        Rp {jobEscrow.paidAmount.toLocaleString('id-ID')}
                      </p>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${jobEscrow.status === 'frozen' ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'}`}>
                        {jobEscrow.status === 'frozen' ? 'Dana Beku' : 'Dicairkan'}
                      </span>
                    </div>
                  )}
                </div>

                {/* Progress bar */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-gray-500">Progress Keseluruhan</span>
                    <span className="font-bold text-gray-800">{(selectedJob as unknown as Record<string, number>).progress || 0}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className={`h-3 rounded-full transition-all ${((selectedJob as unknown as Record<string, number>).progress || 0) >= 100 ? 'bg-green-500' : 'bg-blue-500'}`}
                      style={{ width: `${Math.min((selectedJob as unknown as Record<string, number>).progress || 0, 100)}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Update Form */}
              {selectedJob.status === 'active' && (
                <div className="bg-white rounded-xl p-5 border border-gray-100">
                  <h4 className="text-sm font-bold text-gray-800 mb-3">Update Progress</h4>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Progress (%)</label>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={5}
                        value={progressValue}
                        onChange={(e) => setProgressValue(Number(e.target.value))}
                        className="w-full accent-blue-600"
                      />
                      <div className="flex justify-between text-xs text-gray-400 mt-1">
                        <span>0%</span>
                        <span className="font-bold text-blue-600">{progressValue}%</span>
                        <span>100%</span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Keterangan</label>
                      <textarea
                        value={updateMessage}
                        onChange={(e) => setUpdateMessage(e.target.value)}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Jelaskan progress yang sudah dikerjakan..."
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Upload File (opsional)</label>
                      <div
                        onClick={() => fileInputRef.current?.click()}
                        className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center cursor-pointer hover:border-blue-400 hover:bg-gray-50 transition-all"
                      >
                        {uploading ? (
                          <Loader2 size={20} className="animate-spin mx-auto text-blue-500" />
                        ) : (
                          <>
                            <Upload size={20} className="mx-auto text-gray-400 mb-1" />
                            <p className="text-xs text-gray-500">Klik untuk upload file hasil kerja</p>
                            <p className="text-xs text-gray-400">PDF, DOC, Gambar, ZIP (max 10MB)</p>
                          </>
                        )}
                        <input
                          ref={fileInputRef}
                          type="file"
                          multiple
                          accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png,.gif,.zip,.rar,.mp4,.mov"
                          onChange={(e) => handleFileSelect(e.target.files)}
                          className="hidden"
                        />
                      </div>

                      {files.length > 0 && (
                        <div className="mt-2 space-y-1.5">
                          {files.map((file, i) => (
                            <div key={i} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                              <div className="flex items-center gap-2 min-w-0">
                                {getFileIcon(file.type)}
                                <span className="text-xs text-gray-700 truncate">{file.name}</span>
                                <span className="text-xs text-gray-400">({formatFileSize(file.size)})</span>
                              </div>
                              <button onClick={() => removeFile(i)} className="text-gray-400 hover:text-red-500"><X size={14} /></button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={handleUpdateProgress}
                        disabled={submitting || !updateMessage.trim()}
                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
                      >
                        {submitting ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                        Update Progress
                      </button>
                      {progressValue >= 100 && files.length > 0 && (
                        <button
                          onClick={handleSubmitDeliverable}
                          disabled={submitting}
                          className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700 disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                          <CheckCircle2 size={14} /> Kirim Hasil & Selesai
                        </button>
                      )}
                    </div>

                    {progressValue >= 100 && files.length === 0 && (
                      <div className="flex items-center gap-2 text-xs text-orange-600 bg-orange-50 p-2 rounded-lg">
                        <AlertCircle size={14} />
                        <span>Upload file hasil pekerjaan untuk menandai job selesai</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Job Updates Timeline */}
              <div className="bg-white rounded-xl p-5 border border-gray-100">
                <h4 className="text-sm font-bold text-gray-800 mb-3">Riwayat Progress</h4>
                {loadingUpdates ? (
                  <div className="text-center py-4"><Loader2 size={20} className="animate-spin mx-auto text-gray-400" /></div>
                ) : jobUpdates.length === 0 ? (
                  <p className="text-center text-sm text-gray-400 py-4">Belum ada update progress</p>
                ) : (
                  <div className="space-y-3">
                    {jobUpdates.map((update) => {
                      const author = getProfile(update.user_id);
                      return (
                        <div key={update.id} className={`p-3 rounded-lg ${update.type === 'deliverable' ? 'bg-green-50 border border-green-200' : 'bg-gray-50'}`}>
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center gap-2">
                              <img src={author?.avatar} alt="" className="w-6 h-6 rounded-full" />
                              <span className="text-xs font-medium text-gray-700">{author?.fullName}</span>
                              {update.type === 'deliverable' && (
                                <span className="text-xs px-1.5 py-0.5 bg-green-200 text-green-700 rounded">File Dikirim</span>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded font-medium">{update.progress}%</span>
                              <span className="text-xs text-gray-400">{new Date(update.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                          </div>
                          <p className="text-sm text-gray-600">{update.message}</p>
                          {update.attachments && update.attachments.length > 0 && (
                            <div className="flex gap-2 mt-2 flex-wrap">
                              {update.attachments.map((url, i) => (
                                <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs px-2 py-1 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">
                                  <File size={12} /> File {i + 1}
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { supabase } from '../lib/supabase';
import { AlertTriangle, CheckCircle2, Clock, Send, Loader2, Upload, X, File, Image as ImageIcon, FileText } from 'lucide-react';

interface Revision {
  id: string;
  job_id: string;
  client_id: string;
  freelancer_id: string;
  message: string;
  status: string;
  attachments: string[];
  created_at: string;
  completed_at?: string;
}

export default function RevisionsPage() {
  const { user } = useAuth();
  const { jobs, getProfile, refreshData } = useData();
  const [revisions, setRevisions] = useState<Revision[]>([]);
  const [loading, setLoading] = useState(true);
  const [responseMessage, setResponseMessage] = useState('');
  const [activeRevisionId, setActiveRevisionId] = useState('');
  const [processing, setProcessing] = useState(false);
  const [files, setFiles] = useState<{ name: string; url: string; size: number; type: string }[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!user) return null;

  useEffect(() => { loadRevisions(); }, [user]);

  const loadRevisions = async () => {
    setLoading(true);
    try {
      const { data } = await supabase
        .from('revisions')
        .select('*')
        .eq('freelancer_id', user.id)
        .order('created_at', { ascending: false });
      if (data) setRevisions(data as Revision[]);
    } catch (err) {
      console.error('Error loading revisions:', err);
    }
    setLoading(false);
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
        const fileName = `revisions/${user.id}/${Date.now()}-${file.name.replace(/\s/g, '_')}`;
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

  const handleCompleteRevision = async (revisionId: string, jobId: string) => {
    if (!responseMessage.trim() && files.length === 0) {
      alert('Isi keterangan atau upload file hasil revisi');
      return;
    }
    setProcessing(true);
    try {
      await supabase.from('revisions').update({
        status: 'completed',
        completed_at: new Date().toISOString(),
      }).eq('id', revisionId);

      await supabase.from('jobs').update({
        revision_status: 'none',
        revision_notes: '',
      }).eq('id', jobId);

      await supabase.from('job_updates').insert({
        job_id: jobId,
        user_id: user.id,
        type: 'revision_completed',
        message: responseMessage || 'Revisi telah diselesaikan',
        progress: 50,
        attachments: files.map(f => f.url),
      });

      await refreshData();
      await loadRevisions();
      setResponseMessage('');
      setFiles([]);
      setActiveRevisionId('');
    } catch (err) {
      console.error('Complete revision error:', err);
    }
    setProcessing(false);
  };

  const pendingRevisions = revisions.filter(r => r.status === 'pending');
  const completedRevisions = revisions.filter(r => r.status === 'completed');

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <AlertTriangle size={28} className="text-orange-600" />
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Revisi</h1>
          <p className="text-sm text-gray-500">Daftar revisi yang diminta oleh client</p>
        </div>
      </div>

      {/* Pending */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-orange-200">
        <h3 className="text-md font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Clock size={18} className="text-orange-600" />
          Revisi Pending
          {pendingRevisions.length > 0 && (
            <span className="text-xs px-2 py-0.5 bg-orange-100 text-orange-700 rounded-full">{pendingRevisions.length}</span>
          )}
        </h3>

        {loading ? (
          <div className="text-center py-6"><Loader2 size={24} className="animate-spin mx-auto text-gray-400" /></div>
        ) : pendingRevisions.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <CheckCircle2 size={40} className="mx-auto mb-2 text-green-400" />
            <p>Tidak ada revisi pending. Kerja bagus!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {pendingRevisions.map(rev => {
              const job = jobs.find(j => j.id === rev.job_id);
              const client = getProfile(rev.client_id);
              const isActive = activeRevisionId === rev.id;

              return (
                <div key={rev.id} className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="text-sm font-bold text-gray-800">{job?.title || 'Job'}</p>
                      <p className="text-xs text-gray-500">Client: {client?.fullName} · {new Date(rev.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                    <span className="text-xs px-2 py-1 bg-orange-200 text-orange-800 rounded-full">Perlu Revisi</span>
                  </div>

                  <div className="bg-white p-3 rounded-lg mt-2 mb-3">
                    <p className="text-sm text-gray-700">{rev.message}</p>
                  </div>

                  {!isActive ? (
                    <button
                      onClick={() => { setActiveRevisionId(rev.id); setResponseMessage(''); setFiles([]); }}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg text-xs hover:bg-blue-700 flex items-center gap-1"
                    >
                      <Send size={12} /> Selesaikan Revisi
                    </button>
                  ) : (
                    <div className="space-y-3 mt-2 bg-white p-4 rounded-lg border border-gray-200">
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Keterangan Revisi</label>
                        <textarea
                          value={responseMessage}
                          onChange={(e) => setResponseMessage(e.target.value)}
                          rows={3}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Jelaskan apa yang sudah Anda revisi..."
                        />
                      </div>

                      {/* File Upload */}
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Upload File / Foto Hasil Revisi</label>
                        <div
                          onClick={() => fileInputRef.current?.click()}
                          className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-all"
                        >
                          {uploading ? (
                            <Loader2 size={20} className="animate-spin mx-auto text-blue-500" />
                          ) : (
                            <>
                              <Upload size={20} className="mx-auto text-gray-400 mb-1" />
                              <p className="text-xs text-gray-500">Klik atau drag & drop file di sini</p>
                              <p className="text-xs text-gray-400">PDF, Gambar, Dokumen (max 10MB)</p>
                            </>
                          )}
                          <input
                            ref={fileInputRef}
                            type="file"
                            multiple
                            accept=".pdf,.doc,.docx,.ppt,.pptx,.jpg,.jpeg,.png,.gif,.zip,.mp4"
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
                          onClick={() => handleCompleteRevision(rev.id, rev.job_id)}
                          disabled={processing || (!responseMessage.trim() && files.length === 0)}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg text-xs hover:bg-green-700 disabled:opacity-50 flex items-center gap-1"
                        >
                          {processing ? <Loader2 size={12} className="animate-spin" /> : <CheckCircle2 size={12} />}
                          Kirim & Tandai Selesai
                        </button>
                        <button
                          onClick={() => { setActiveRevisionId(''); setResponseMessage(''); setFiles([]); }}
                          className="px-4 py-2 border border-gray-300 text-gray-600 rounded-lg text-xs hover:bg-gray-50"
                        >
                          Batal
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Completed */}
      {completedRevisions.length > 0 && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-md font-bold text-gray-800 mb-4 flex items-center gap-2">
            <CheckCircle2 size={18} className="text-green-600" />
            Revisi Selesai
          </h3>
          <div className="space-y-3">
            {completedRevisions.map(rev => {
              const job = jobs.find(j => j.id === rev.job_id);
              const client = getProfile(rev.client_id);
              return (
                <div key={rev.id} className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-800">{job?.title}</p>
                      <p className="text-xs text-gray-500">Client: {client?.fullName}</p>
                    </div>
                    <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded-full">Selesai</span>
                  </div>
                  <p className="text-xs text-gray-600 mt-1">{rev.message}</p>
                  {rev.completed_at && (
                    <p className="text-xs text-gray-400 mt-1">Selesai: {new Date(rev.completed_at).toLocaleDateString('id-ID')}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

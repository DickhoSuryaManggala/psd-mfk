import { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Upload, FileText, X, Loader2, Image, File } from 'lucide-react';

export default function PostJobPage() {
  const { user } = useAuth();
  const { addJob } = useData();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState(0);
  const [deadline, setDeadline] = useState('');
  const [requirements, setRequirements] = useState('');
  const [files, setFiles] = useState<{ name: string; url: string; size: number; type: string }[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  if (!user) return null;

  const handleFileSelect = async (selectedFiles: FileList | null) => {
    if (!selectedFiles) return;
    setUploading(true);

    for (const file of Array.from(selectedFiles)) {
      // Validate size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        alert(`File "${file.name}" terlalu besar (max 10MB)`);
        continue;
      }

      try {
        const fileName = `jobs/${user.id}/${Date.now()}-${file.name.replace(/\s/g, '_')}`;

        // Upload to Supabase Storage
        const { error: uploadError } = await supabase.storage
          .from('profiles') // Using same bucket for now
          .upload(fileName, file, { upsert: true });

        if (uploadError) {
          // Fallback: store as local reference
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

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) return <Image size={16} className="text-blue-500" />;
    if (type.includes('pdf')) return <FileText size={16} className="text-red-500" />;
    return <File size={16} className="text-gray-500" />;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const job = await addJob({
      title,
      description,
      category,
      price,
      deadline,
      requirements: requirements.split(',').map(r => r.trim()).filter(r => r),
      attachments: files.map(f => f.url),
    });

    if (job) {
      navigate('/jobs');
    }
    setSubmitting(false);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-800">Posting Job Baru</h1>
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Judul Job</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Contoh: Pembuatan PPT Sementara AI" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} required rows={4} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Jelaskan kebutuhan job Anda secara detail..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Kategori</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} required className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">Pilih Kategori</option>
                <option value="Pembuatan PPT">Pembuatan PPT</option>
                <option value="Editing Video">Editing Video</option>
                <option value="Desain Grafis">Desain Grafis</option>
                <option value="Web Development">Web Development</option>
                <option value="Mobile App">Mobile App</option>
                <option value="Content Writing">Content Writing</option>
                <option value="Social Media">Social Media</option>
                <option value="Data Entry">Data Entry</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Budget (Rp)</label>
              <input type="number" value={price || ''} onChange={(e) => setPrice(Number(e.target.value))} required min={0} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Contoh: 500000" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Deadline</label>
            <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} required className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Requirements (pisahkan dengan koma)</label>
            <input type="text" value={requirements} onChange={(e) => setRequirements(e.target.value)} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Minimal 15 slide, Menggunakan template modern, Include animasi" />
          </div>

          {/* File Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Lampiran File (PDF, Gambar, Dokumen)</label>
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFileSelect(e.dataTransfer.files); }}
              className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all ${
                dragOver ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
              }`}
            >
              {uploading ? (
                <div className="flex items-center justify-center gap-2 text-blue-600">
                  <Loader2 size={20} className="animate-spin" />
                  <span className="text-sm">Mengupload...</span>
                </div>
              ) : (
                <>
                  <Upload size={28} className="mx-auto text-gray-400 mb-2" />
                  <p className="text-sm text-gray-600">Klik atau drag & drop file di sini</p>
                  <p className="text-xs text-gray-400 mt-1">PDF, DOC, DOCX, PPT, PPTX, JPG, PNG, ZIP (max 10MB per file)</p>
                </>
              )}
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png,.gif,.zip,.rar"
                onChange={(e) => handleFileSelect(e.target.files)}
                className="hidden"
              />
            </div>

            {/* File List */}
            {files.length > 0 && (
              <div className="mt-3 space-y-2">
                {files.map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-2.5 bg-gray-50 rounded-lg border border-gray-200">
                    <div className="flex items-center gap-2 min-w-0">
                      {getFileIcon(file.type)}
                      <div className="min-w-0">
                        <p className="text-sm text-gray-700 truncate">{file.name}</p>
                        <p className="text-xs text-gray-400">{formatFileSize(file.size)}</p>
                      </div>
                    </div>
                    <button type="button" onClick={() => removeFile(index)} className="text-gray-400 hover:text-red-500 flex-shrink-0 ml-2">
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {submitting ? <Loader2 size={16} className="animate-spin" /> : null}
            {submitting ? 'Memposting...' : 'Posting Job'}
          </button>
        </form>
      </div>
    </div>
  );
}

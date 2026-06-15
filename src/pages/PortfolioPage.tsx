import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { supabase } from '../lib/supabase';
import {
  Plus, X, Upload, Loader2, Image, ExternalLink, Edit3, Trash2, Eye, Palette,
  Code, Video, FileText, Camera, Globe, Megaphone, Link2, Github, Linkedin,
  Instagram, Youtube, Settings, FolderOpen, Sparkles, Copy, Check, Share2
} from 'lucide-react';
import PortfolioThemeEditor from '../components/PortfolioThemeEditor';
import PortfolioShowcase from '../components/PortfolioShowcase';
import type { PortfolioTheme } from '../components/PortfolioThemeEditor';

interface PortfolioLink {
  platform: string;
  url: string;
  label: string;
}

const platforms = [
  { id: 'github', label: 'GitHub', icon: Github, color: 'bg-gray-900', textColor: 'text-white', placeholder: 'https://github.com/username' },
  { id: 'behance', label: 'Behance', icon: Palette, color: 'bg-blue-600', textColor: 'text-white', placeholder: 'https://behance.net/username' },
  { id: 'dribbble', label: 'Dribbble', icon: Palette, color: 'bg-pink-500', textColor: 'text-white', placeholder: 'https://dribbble.com/username' },
  { id: 'linkedin', label: 'LinkedIn', icon: Linkedin, color: 'bg-blue-700', textColor: 'text-white', placeholder: 'https://linkedin.com/in/username' },
  { id: 'instagram', label: 'Instagram', icon: Instagram, color: 'bg-gradient-to-r from-purple-500 to-pink-500', textColor: 'text-white', placeholder: 'https://instagram.com/username' },
  { id: 'youtube', label: 'YouTube', icon: Youtube, color: 'bg-red-600', textColor: 'text-white', placeholder: 'https://youtube.com/@username' },
  { id: 'website', label: 'Website', icon: Globe, color: 'bg-indigo-600', textColor: 'text-white', placeholder: 'https://mywebsite.com' },
  { id: 'other', label: 'Lainnya', icon: Link2, color: 'bg-gray-600', textColor: 'text-white', placeholder: 'https://...' },
];

const categoryIcons: Record<string, React.ReactNode> = {
  'Semua': <Palette size={14} />,
  'Desain Grafis': <Palette size={14} />,
  'Web Development': <Code size={14} />,
  'Editing Video': <Video size={14} />,
  'Content Writing': <FileText size={14} />,
  'Fotografi': <Camera size={14} />,
  'Mobile App': <Globe size={14} />,
  'Social Media': <Megaphone size={14} />,
};

export default function PortfolioPage() {
  const { user } = useAuth();
  const { portfolios, reviews, refreshData } = useData();
  const [activeTab, setActiveTab] = useState<'portfolio' | 'links' | 'settings'>('portfolio');
  const [showModal, setShowModal] = useState(false);
  const [editingPortfolio, setEditingPortfolio] = useState<string | null>(null);
  const [selectedPortfolio, setSelectedPortfolio] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Portfolio links state
  const [links, setLinks] = useState<PortfolioLink[]>([]);
  const [showLinkForm, setShowLinkForm] = useState(false);
  const [linkPlatform, setLinkPlatform] = useState('github');
  const [linkUrl, setLinkUrl] = useState('');
  const [savingLinks, setSavingLinks] = useState(false);

  // Theme state
  const [theme, setTheme] = useState<PortfolioTheme>({ preset: 'indigo_night', layout: 'grid' });
  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [savingTheme, setSavingTheme] = useState(false);

  // Load links and theme from profile
  useEffect(() => {
    const loadProfileData = async () => {
      if (!user) return;
      const { data } = await supabase
        .from('profiles')
        .select('portfolio_links, portfolio_theme, portfolio_headline, portfolio_bio, portfolio_cover_url')
        .eq('id', user.id)
        .single();

      if (data) {
        // Links
        if (data.portfolio_links) {
          try {
            const parsed = typeof data.portfolio_links === 'string'
              ? JSON.parse(data.portfolio_links)
              : data.portfolio_links;
            setLinks(Array.isArray(parsed) ? parsed : []);
          } catch {
            setLinks([]);
          }
        }
        // Theme
        if (data.portfolio_theme) {
          try {
            const parsed = typeof data.portfolio_theme === 'string'
              ? JSON.parse(data.portfolio_theme)
              : data.portfolio_theme;
            setTheme(parsed);
          } catch {
            // use default
          }
        }
        setHeadline(data.portfolio_headline || '');
        setBio(data.portfolio_bio || '');
        setCoverUrl(data.portfolio_cover_url || '');
      }
    };
    loadProfileData();
  }, [user]);

  const saveLinks = async (newLinks: PortfolioLink[]) => {
    setSavingLinks(true);
    try {
      await supabase.from('profiles').update({ portfolio_links: JSON.stringify(newLinks) }).eq('id', user?.id);
      setLinks(newLinks);
    } catch (err) {
      console.error('Save links error:', err);
    }
    setSavingLinks(false);
  };

  const addLink = async () => {
    if (!linkUrl) return;
    const platform = platforms.find(p => p.id === linkPlatform);
    const newLinks = [...links, { platform: linkPlatform, url: linkUrl, label: platform?.label || linkPlatform }];
    await saveLinks(newLinks);
    setLinkUrl('');
    setShowLinkForm(false);
  };

  const removeLink = async (index: number) => {
    const newLinks = links.filter((_, i) => i !== index);
    await saveLinks(newLinks);
  };

  const handleSaveTheme = async (newTheme: PortfolioTheme, newHeadline: string, newBio: string, newCoverUrl: string) => {
    setSavingTheme(true);
    try {
      await supabase.from('profiles').update({
        portfolio_theme: JSON.stringify(newTheme),
        portfolio_headline: newHeadline,
        portfolio_bio: newBio,
        portfolio_cover_url: newCoverUrl,
      }).eq('id', user?.id);
      setTheme(newTheme);
      setHeadline(newHeadline);
      setBio(newBio);
      setCoverUrl(newCoverUrl);
    } catch (err) {
      console.error('Save theme error:', err);
    }
    setSavingTheme(false);
  };

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [tags, setTags] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [previewFile, setPreviewFile] = useState<File | null>(null);

  if (!user) return null;

  const myPortfolios = portfolios.filter(p => p.userId === user.id);
  const myReviews = reviews.filter(r => r.reviewedUserId === user.id);
  const categories = ['Semua', ...new Set(myPortfolios.map(p => p.category).filter(Boolean))];
  const filteredPortfolios = activeCategory === 'Semua'
    ? myPortfolios
    : myPortfolios.filter(p => p.category === activeCategory);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setCategory('');
    setTags('');
    setImageUrl('');
    setPreviewFile(null);
    setEditingPortfolio(null);
  };

  const openEditModal = (portfolioId: string) => {
    const p = myPortfolios.find(x => x.id === portfolioId);
    if (!p) return;
    setTitle(p.title);
    setDescription(p.description);
    setCategory(p.category);
    setTags(p.tags?.join(', ') || '');
    setImageUrl(p.imageUrl);
    setEditingPortfolio(portfolioId);
    setShowModal(true);
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      alert('File terlalu besar (max 10MB)');
      return;
    }
    setPreviewFile(file);
    setUploading(true);

    try {
      const fileName = `portfolio/${user.id}/${Date.now()}-${file.name.replace(/\s/g, '_')}`;
      const { error } = await supabase.storage.from('profiles').upload(fileName, file, { upsert: true });
      if (error) {
        setImageUrl(`https://picsum.photos/seed/${Date.now()}/800/600`);
      } else {
        const { data: urlData } = supabase.storage.from('profiles').getPublicUrl(fileName);
        setImageUrl(urlData.publicUrl);
      }
    } catch {
      setImageUrl(`https://picsum.photos/seed/${Date.now()}/800/600`);
    }
    setUploading(false);
  };

  const handleSubmit = async () => {
    if (!title || !description || !category) return;
    setSubmitting(true);
    try {
      const finalImageUrl = imageUrl || `https://picsum.photos/seed/${Date.now()}/800/600`;
      const tagsArr = tags.split(',').map(t => t.trim()).filter(Boolean);

      if (editingPortfolio) {
        // Update existing
        await supabase.from('portfolios').update({
          title,
          description,
          category,
          image_url: finalImageUrl,
          tags: tagsArr,
        }).eq('id', editingPortfolio);
      } else {
        // Insert new
        await supabase.from('portfolios').insert({
          user_id: user.id,
          title,
          description,
          category,
          image_url: finalImageUrl,
          tags: tagsArr,
        });
      }
      await refreshData();
      setShowModal(false);
      resetForm();
    } catch (err) {
      console.error('Portfolio submit error:', err);
    }
    setSubmitting(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus portfolio ini?')) return;
    try {
      await supabase.from('portfolios').delete().eq('id', id);
      await refreshData();
      setSelectedPortfolio(null);
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  const copyShareLink = () => {
    const url = `${window.location.origin}/portfolio/${user.username}`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const selected = myPortfolios.find(p => p.id === selectedPortfolio);

  // Show fullscreen preview
  if (showPreview) {
    return (
      <div className="fixed inset-0 z-[100] overflow-y-auto">
        <button
          onClick={() => setShowPreview(false)}
          className="fixed top-4 right-4 z-[110] px-4 py-2 bg-black/80 backdrop-blur-lg text-white rounded-full text-sm font-medium flex items-center gap-2 hover:bg-black/90 transition-all shadow-2xl"
        >
          <X size={16} />
          Tutup Preview
        </button>
        <PortfolioShowcase
          profile={user}
          portfolios={myPortfolios}
          reviews={myReviews}
          links={links}
          theme={theme}
          headline={headline}
          bio={bio}
          coverUrl={coverUrl}
          totalJobs={user.totalJobs || 0}
          onContact={() => setShowPreview(false)}
          isPreview={true}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Hero Header */}
      <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 rounded-2xl p-8 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10" />
        <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-xl" />
        <div className="absolute -right-5 -bottom-10 w-32 h-32 bg-white/5 rounded-full blur-lg" />
        <div className="absolute left-1/2 -top-20 w-60 h-60 bg-white/5 rounded-full blur-2xl" />
        <div className="relative z-10">
          <h1 className="text-3xl font-bold mb-2">Portfolio Saya</h1>
          <p className="text-white/80 mb-5">Tampilkan hasil karya terbaik Anda untuk menarik klien</p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => { resetForm(); setShowModal(true); }}
              className="px-5 py-2.5 bg-white text-indigo-700 rounded-xl text-sm font-bold hover:bg-white/90 flex items-center gap-2 transition-all shadow-lg hover:shadow-xl hover:scale-105"
            >
              <Plus size={18} /> Tambah Portfolio
            </button>
            <button
              onClick={() => setShowPreview(true)}
              className="px-5 py-2.5 bg-white/15 backdrop-blur-sm text-white rounded-xl text-sm font-bold hover:bg-white/25 flex items-center gap-2 transition-all border border-white/20"
            >
              <Eye size={18} /> Preview Showcase
            </button>
            <button
              onClick={copyShareLink}
              className="px-5 py-2.5 bg-white/15 backdrop-blur-sm text-white rounded-xl text-sm font-bold hover:bg-white/25 flex items-center gap-2 transition-all border border-white/20"
            >
              {copiedLink ? <Check size={18} /> : <Share2 size={18} />}
              {copiedLink ? 'Link Disalin!' : 'Bagikan'}
            </button>
            <div className="flex items-center gap-2 text-sm text-white/70 ml-auto">
              <Image size={16} />
              <span>{myPortfolios.length} karya</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
        {[
          { id: 'portfolio' as const, label: 'Portfolio', icon: FolderOpen },
          { id: 'links' as const, label: 'Link & Sosial', icon: Link2 },
          { id: 'settings' as const, label: 'Pengaturan Tampilan', icon: Sparkles },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-white text-indigo-700 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab: Portfolio */}
      {activeTab === 'portfolio' && (
        <>
          {/* Category Filter */}
          {myPortfolios.length > 0 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-1.5 whitespace-nowrap transition-all ${
                    activeCategory === cat
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-white text-gray-600 border border-gray-200 hover:border-indigo-300 hover:text-indigo-600'
                  }`}
                >
                  {categoryIcons[cat] || <Palette size={14} />}
                  {cat}
                </button>
              ))}
            </div>
          )}

          {/* Portfolio Grid */}
          {filteredPortfolios.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredPortfolios.map(p => (
                <div
                  key={p.id}
                  className="group bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                >
                  {/* Image with overlay */}
                  <div className="relative h-52 overflow-hidden cursor-pointer" onClick={() => setSelectedPortfolio(p.id)}>
                    <img
                      src={p.imageUrl}
                      alt={p.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-1 bg-white/90 rounded-lg text-xs font-medium text-gray-800 flex items-center gap-1">
                          <Eye size={12} /> Lihat Detail
                        </span>
                      </div>
                    </div>
                    {p.category && (
                      <span className="absolute top-3 right-3 px-2.5 py-1 bg-white/90 backdrop-blur-sm rounded-lg text-xs font-medium text-gray-700 flex items-center gap-1">
                        {categoryIcons[p.category] || <Palette size={12} />}
                        {p.category}
                      </span>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    <h3 className="text-base font-bold text-gray-800 group-hover:text-indigo-600 transition-colors">{p.title}</h3>
                    <p className="text-sm text-gray-500 mt-1 line-clamp-2">{p.description}</p>
                    {p.tags && p.tags.length > 0 && (
                      <div className="flex gap-1.5 mt-3 flex-wrap">
                        {p.tags.slice(0, 3).map((tag, i) => (
                          <span key={i} className="text-xs px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-full">#{tag}</span>
                        ))}
                        {p.tags.length > 3 && (
                          <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full">+{p.tags.length - 3}</span>
                        )}
                      </div>
                    )}
                    {/* Action buttons */}
                    <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100">
                      <button
                        onClick={() => openEditModal(p.id)}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-all"
                      >
                        <Edit3 size={12} />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-all"
                      >
                        <Trash2 size={12} />
                        Hapus
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : myPortfolios.length === 0 ? (
            <div className="bg-white rounded-2xl p-16 shadow-sm border border-gray-100 text-center">
              <div className="w-20 h-20 bg-indigo-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Image size={36} className="text-indigo-400" />
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">Belum Ada Portfolio</h3>
              <p className="text-sm text-gray-500 max-w-sm mx-auto mb-6">
                Tambahkan karya terbaik Anda agar klien tertarik menggunakan jasa Anda
              </p>
              <button
                onClick={() => { resetForm(); setShowModal(true); }}
                className="px-6 py-3 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 flex items-center gap-2 mx-auto transition-all"
              >
                <Plus size={18} /> Tambah Portfolio Pertama
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-12 shadow-sm border border-gray-100 text-center">
              <p className="text-gray-400">Tidak ada portfolio di kategori "{activeCategory}"</p>
            </div>
          )}
        </>
      )}

      {/* Tab: Links */}
      {activeTab === 'links' && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-cyan-50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
                  <Link2 size={20} className="text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-800">Link & Sosial Media</h3>
                  <p className="text-xs text-gray-500">Tambahkan link GitHub, Behance, LinkedIn, dll</p>
                </div>
              </div>
              <button
                onClick={() => setShowLinkForm(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 flex items-center gap-2 transition-all shadow-sm hover:shadow-md"
              >
                <Plus size={16} /> Tambah Link
              </button>
            </div>
          </div>

          <div className="p-6">
            {/* Existing Links */}
            {links.length > 0 ? (
              <div className="space-y-3">
                {links.map((link, index) => {
                  const platform = platforms.find(p => p.id === link.platform);
                  const IconComp = platform?.icon || Link2;
                  return (
                    <div
                      key={index}
                      className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-all group"
                    >
                      <div className={`w-10 h-10 ${platform?.color || 'bg-gray-600'} rounded-xl flex items-center justify-center shadow-sm`}>
                        <IconComp size={18} className="text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-800">{link.label}</p>
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-blue-600 hover:underline truncate block"
                        >
                          {link.url}
                        </a>
                      </div>
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 bg-white rounded-lg hover:bg-blue-50 text-gray-500 hover:text-blue-600 transition-all shadow-sm"
                        >
                          <ExternalLink size={14} />
                        </a>
                        <button
                          onClick={() => removeLink(index)}
                          className="p-2 bg-white rounded-lg hover:bg-red-50 text-gray-500 hover:text-red-600 transition-all shadow-sm"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <Globe size={28} className="text-blue-400" />
                </div>
                <h4 className="text-base font-bold text-gray-700 mb-1">Belum Ada Link</h4>
                <p className="text-sm text-gray-400 max-w-xs mx-auto">
                  Tambahkan link profil GitHub, Behance, LinkedIn, atau website Anda
                </p>
              </div>
            )}

            {/* Add Link Form */}
            {showLinkForm && (
              <div className="mt-4 p-5 bg-blue-50 rounded-xl border border-blue-100">
                <h4 className="text-sm font-bold text-gray-700 mb-3">Tambah Link Baru</h4>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Platform</label>
                    <div className="grid grid-cols-4 gap-2">
                      {platforms.map(p => (
                        <button
                          key={p.id}
                          onClick={() => setLinkPlatform(p.id)}
                          className={`flex flex-col items-center gap-1 p-2.5 rounded-xl text-xs transition-all ${
                            linkPlatform === p.id
                              ? 'bg-white shadow-md ring-2 ring-blue-500 font-bold text-blue-700'
                              : 'bg-white/50 text-gray-500 hover:bg-white hover:shadow-sm'
                          }`}
                        >
                          <p.icon size={18} />
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">URL</label>
                    <input
                      type="url"
                      value={linkUrl}
                      onChange={e => setLinkUrl(e.target.value)}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder={platforms.find(p => p.id === linkPlatform)?.placeholder}
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={addLink}
                      disabled={!linkUrl || savingLinks}
                      className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2 transition-all"
                    >
                      {savingLinks ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                      Tambah
                    </button>
                    <button
                      onClick={() => { setShowLinkForm(false); setLinkUrl(''); }}
                      className="px-4 py-2 bg-gray-200 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-300 transition-all"
                    >
                      Batal
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab: Settings */}
      {activeTab === 'settings' && (
        <div className="space-y-6">
          {/* Share Link Card */}
          <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-5 border border-emerald-100">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
                <Share2 size={16} className="text-white" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-gray-800">Link Portfolio Publik</h4>
                <p className="text-xs text-gray-500">Bagikan link ini ke klien untuk melihat portfolio Anda</p>
              </div>
            </div>
            <div className="flex items-center gap-2 bg-white rounded-xl p-3 border border-gray-200">
              <code className="text-sm text-gray-600 flex-1 truncate">
                {window.location.origin}/portfolio/{user.username}
              </code>
              <button
                onClick={copyShareLink}
                className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700 flex items-center gap-1 transition-all flex-shrink-0"
              >
                {copiedLink ? <Check size={12} /> : <Copy size={12} />}
                {copiedLink ? 'Disalin!' : 'Salin'}
              </button>
            </div>
          </div>

          <PortfolioThemeEditor
            theme={theme}
            headline={headline}
            bio={bio}
            coverUrl={coverUrl}
            onSave={handleSaveTheme}
            onPreview={() => setShowPreview(true)}
            saving={savingTheme}
          />
        </div>
      )}

      {/* Lightbox / Detail Modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4" onClick={() => setSelectedPortfolio(null)}>
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="relative">
              <img src={selected.imageUrl} alt={selected.title} className="w-full h-72 object-cover rounded-t-2xl" />
              <button
                onClick={() => setSelectedPortfolio(null)}
                className="absolute top-3 right-3 w-8 h-8 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black/70"
              >
                <X size={18} />
              </button>
              {selected.category && (
                <span className="absolute bottom-3 left-3 px-3 py-1.5 bg-white/90 backdrop-blur-sm rounded-lg text-sm font-medium text-gray-700 flex items-center gap-1.5">
                  {categoryIcons[selected.category] || <Palette size={14} />}
                  {selected.category}
                </span>
              )}
            </div>
            <div className="p-6">
              <h2 className="text-xl font-bold text-gray-800">{selected.title}</h2>
              <p className="text-sm text-gray-600 mt-2 leading-relaxed">{selected.description}</p>
              {selected.tags && selected.tags.length > 0 && (
                <div className="flex gap-2 mt-4 flex-wrap">
                  {selected.tags.map((tag, i) => (
                    <span key={i} className="text-xs px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full font-medium">#{tag}</span>
                  ))}
                </div>
              )}
              <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
                <p className="text-xs text-gray-400">Ditambahkan {new Date(selected.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => { setSelectedPortfolio(null); openEditModal(selected.id); }}
                    className="px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg text-xs font-medium hover:bg-indigo-100 flex items-center gap-1"
                  >
                    <Edit3 size={12} /> Edit
                  </button>
                  <a
                    href={selected.imageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-xs font-medium hover:bg-gray-200 flex items-center gap-1"
                  >
                    <ExternalLink size={12} /> Buka Gambar
                  </a>
                  <button
                    onClick={() => handleDelete(selected.id)}
                    className="px-3 py-1.5 bg-red-50 text-red-600 rounded-lg text-xs font-medium hover:bg-red-100 flex items-center gap-1"
                  >
                    <Trash2 size={12} /> Hapus
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Portfolio Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-gray-800">
                {editingPortfolio ? 'Edit Portfolio' : 'Tambah Portfolio'}
              </h3>
              <button onClick={() => { setShowModal(false); resetForm(); }} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              {/* Image Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Gambar Karya</label>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center cursor-pointer hover:border-indigo-400 hover:bg-indigo-50/30 transition-all relative overflow-hidden"
                >
                  {imageUrl ? (
                    <div className="relative">
                      <img src={imageUrl} alt="Preview" className="w-full h-40 object-cover rounded-lg" />
                      <button
                        onClick={(e) => { e.stopPropagation(); setImageUrl(''); setPreviewFile(null); }}
                        className="absolute top-2 right-2 w-6 h-6 bg-black/50 rounded-full flex items-center justify-center text-white"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ) : uploading ? (
                    <Loader2 size={28} className="animate-spin mx-auto text-indigo-500" />
                  ) : (
                    <>
                      <Upload size={28} className="mx-auto text-gray-400 mb-2" />
                      <p className="text-sm text-gray-500">Klik untuk upload gambar</p>
                      <p className="text-xs text-gray-400 mt-1">JPG, PNG (max 10MB)</p>
                    </>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Judul Karya</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Contoh: Desain Logo Brand XYZ"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Ceritakan tentang karya ini..."
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Kategori</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Pilih Kategori</option>
                  <option value="Desain Grafis">Desain Grafis</option>
                  <option value="Web Development">Web Development</option>
                  <option value="Editing Video">Editing Video</option>
                  <option value="Content Writing">Content Writing</option>
                  <option value="Fotografi">Fotografi</option>
                  <option value="Mobile App">Mobile App</option>
                  <option value="Social Media">Social Media</option>
                </select>
              </div>

              {/* Tags */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tags (pisahkan dengan koma)</label>
                <input
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="logo, branding, minimalis"
                />
              </div>

              {/* Submit */}
              <button
                onClick={handleSubmit}
                disabled={submitting || !title || !description || !category}
                className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 disabled:opacity-50 flex items-center justify-center gap-2 transition-all"
              >
                {submitting ? <Loader2 size={16} className="animate-spin" /> : editingPortfolio ? <Edit3 size={16} /> : <Plus size={16} />}
                {submitting ? 'Menyimpan...' : editingPortfolio ? 'Update Portfolio' : 'Simpan Portfolio'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

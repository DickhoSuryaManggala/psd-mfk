import { useState } from 'react';
import { Palette, Grid3X3, List, LayoutGrid, Check, Eye, Upload, X, Loader2, Sparkles } from 'lucide-react';

export interface PortfolioTheme {
  preset: string;
  layout: 'grid' | 'masonry' | 'list';
  customColors?: {
    primary: string;
    accent: string;
    background: string;
    text: string;
  };
}

export interface ThemePreset {
  id: string;
  name: string;
  primary: string;
  accent: string;
  background: string;
  text: string;
  cardBg: string;
  isDark: boolean;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'indigo_night',
    name: 'Indigo Night',
    primary: '#6366f1',
    accent: '#818cf8',
    background: '#0f172a',
    text: '#f1f5f9',
    cardBg: 'rgba(30, 41, 79, 0.8)',
    isDark: true,
  },
  {
    id: 'emerald_fresh',
    name: 'Emerald Fresh',
    primary: '#10b981',
    accent: '#34d399',
    background: '#ecfdf5',
    text: '#064e3b',
    cardBg: 'rgba(255, 255, 255, 0.9)',
    isDark: false,
  },
  {
    id: 'rose_elegant',
    name: 'Rose Elegant',
    primary: '#f43f5e',
    accent: '#fb7185',
    background: '#1a1a2e',
    text: '#fce7f3',
    cardBg: 'rgba(39, 39, 68, 0.8)',
    isDark: true,
  },
  {
    id: 'amber_warm',
    name: 'Amber Warm',
    primary: '#f59e0b',
    accent: '#fbbf24',
    background: '#fffbeb',
    text: '#78350f',
    cardBg: 'rgba(255, 255, 255, 0.9)',
    isDark: false,
  },
  {
    id: 'slate_modern',
    name: 'Slate Modern',
    primary: '#475569',
    accent: '#94a3b8',
    background: '#f8fafc',
    text: '#1e293b',
    cardBg: 'rgba(255, 255, 255, 0.95)',
    isDark: false,
  },
  {
    id: 'ocean_blue',
    name: 'Ocean Blue',
    primary: '#0ea5e9',
    accent: '#38bdf8',
    background: '#0c1222',
    text: '#e0f2fe',
    cardBg: 'rgba(15, 23, 42, 0.8)',
    isDark: true,
  },
];

export function getThemePreset(presetId: string): ThemePreset {
  return THEME_PRESETS.find(t => t.id === presetId) || THEME_PRESETS[0];
}

interface Props {
  theme: PortfolioTheme;
  headline: string;
  bio: string;
  coverUrl: string;
  onSave: (theme: PortfolioTheme, headline: string, bio: string, coverUrl: string) => Promise<void>;
  onPreview: () => void;
  saving: boolean;
}

export default function PortfolioThemeEditor({ theme, headline, bio, coverUrl, onSave, onPreview, saving }: Props) {
  const [selectedPreset, setSelectedPreset] = useState(theme.preset || 'indigo_night');
  const [selectedLayout, setSelectedLayout] = useState<'grid' | 'masonry' | 'list'>(theme.layout || 'grid');
  const [editHeadline, setEditHeadline] = useState(headline);
  const [editBio, setEditBio] = useState(bio);
  const [editCoverUrl, setEditCoverUrl] = useState(coverUrl);

  const currentPreset = getThemePreset(selectedPreset);

  const handleSave = () => {
    onSave(
      { preset: selectedPreset, layout: selectedLayout },
      editHeadline,
      editBio,
      editCoverUrl
    );
  };

  const layouts = [
    { id: 'grid' as const, label: 'Grid', icon: Grid3X3, desc: 'Tampilan grid standar' },
    { id: 'masonry' as const, label: 'Masonry', icon: LayoutGrid, desc: 'Tampilan pinterest-style' },
    { id: 'list' as const, label: 'List', icon: List, desc: 'Tampilan daftar detail' },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-violet-50 to-fuchsia-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-xl flex items-center justify-center shadow-lg shadow-violet-200">
              <Sparkles size={20} className="text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-800">Pengaturan Tampilan</h3>
              <p className="text-xs text-gray-500">Atur tema & layout portfolio showcase Anda</p>
            </div>
          </div>
          <button
            onClick={onPreview}
            className="px-4 py-2 bg-white text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-50 flex items-center gap-2 border border-gray-200 transition-all shadow-sm"
          >
            <Eye size={16} />
            Preview
          </button>
        </div>
      </div>

      <div className="p-6 space-y-8">
        {/* Headline & Bio */}
        <div className="space-y-4">
          <h4 className="text-sm font-bold text-gray-700 uppercase tracking-wider flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-violet-500 rounded-full" />
            Profil Showcase
          </h4>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Headline / Tagline</label>
            <input
              type="text"
              value={editHeadline}
              onChange={e => setEditHeadline(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all"
              placeholder="Contoh: Full-Stack Developer & UI Designer"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Bio Showcase</label>
            <textarea
              value={editBio}
              onChange={e => setEditBio(e.target.value)}
              rows={3}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all resize-none"
              placeholder="Ceritakan tentang diri Anda secara singkat untuk menarik klien..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1.5">Cover Image URL</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={editCoverUrl}
                onChange={e => setEditCoverUrl(e.target.value)}
                className="flex-1 px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all"
                placeholder="https://images.unsplash.com/..."
              />
              {editCoverUrl && (
                <button
                  onClick={() => setEditCoverUrl('')}
                  className="px-3 py-2 bg-gray-100 text-gray-500 rounded-xl hover:bg-gray-200 transition-all"
                >
                  <X size={16} />
                </button>
              )}
            </div>
            {editCoverUrl && (
              <div className="mt-2 rounded-xl overflow-hidden border border-gray-200 h-32">
                <img src={editCoverUrl} alt="Cover Preview" className="w-full h-full object-cover" />
              </div>
            )}
          </div>
        </div>

        {/* Theme Selector */}
        <div className="space-y-4">
          <h4 className="text-sm font-bold text-gray-700 uppercase tracking-wider flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-fuchsia-500 rounded-full" />
            Pilih Tema
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {THEME_PRESETS.map(preset => (
              <button
                key={preset.id}
                onClick={() => setSelectedPreset(preset.id)}
                className={`group relative rounded-xl overflow-hidden transition-all duration-300 ${
                  selectedPreset === preset.id
                    ? 'ring-2 ring-offset-2 ring-violet-500 scale-[1.02] shadow-lg'
                    : 'hover:scale-[1.01] hover:shadow-md border border-gray-200'
                }`}
              >
                {/* Mini Preview */}
                <div
                  className="h-20 p-3 flex flex-col justify-between"
                  style={{ background: preset.background }}
                >
                  {/* Mini header bar */}
                  <div className="flex items-center gap-1.5">
                    <div className="w-4 h-4 rounded-full" style={{ background: preset.primary }} />
                    <div className="h-1.5 w-12 rounded-full" style={{ background: preset.accent, opacity: 0.6 }} />
                  </div>
                  {/* Mini card placeholders */}
                  <div className="flex gap-1">
                    <div className="flex-1 h-4 rounded" style={{ background: preset.cardBg }} />
                    <div className="flex-1 h-4 rounded" style={{ background: preset.cardBg }} />
                    <div className="flex-1 h-4 rounded" style={{ background: preset.cardBg }} />
                  </div>
                </div>
                {/* Label */}
                <div className="px-3 py-2 bg-white flex items-center justify-between">
                  <span className="text-xs font-semibold text-gray-700">{preset.name}</span>
                  {selectedPreset === preset.id && (
                    <div className="w-5 h-5 bg-violet-500 rounded-full flex items-center justify-center">
                      <Check size={12} className="text-white" />
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Layout Selector */}
        <div className="space-y-4">
          <h4 className="text-sm font-bold text-gray-700 uppercase tracking-wider flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full" />
            Layout Portfolio
          </h4>
          <div className="grid grid-cols-3 gap-3">
            {layouts.map(layout => (
              <button
                key={layout.id}
                onClick={() => setSelectedLayout(layout.id)}
                className={`p-4 rounded-xl border-2 transition-all duration-300 text-center ${
                  selectedLayout === layout.id
                    ? 'border-violet-500 bg-violet-50 shadow-sm'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                <layout.icon
                  size={24}
                  className={`mx-auto mb-2 ${
                    selectedLayout === layout.id ? 'text-violet-600' : 'text-gray-400'
                  }`}
                />
                <p className={`text-sm font-semibold ${
                  selectedLayout === layout.id ? 'text-violet-700' : 'text-gray-600'
                }`}>
                  {layout.label}
                </p>
                <p className="text-[10px] text-gray-400 mt-0.5">{layout.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Live Preview Mini */}
        <div className="space-y-3">
          <h4 className="text-sm font-bold text-gray-700 uppercase tracking-wider flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
            Preview Tema
          </h4>
          <div
            className="rounded-xl overflow-hidden border border-gray-200 p-4"
            style={{ background: currentPreset.background }}
          >
            {/* Mini header */}
            <div className="flex items-center gap-3 mb-4">
              <div
                className="w-10 h-10 rounded-full"
                style={{ background: `linear-gradient(135deg, ${currentPreset.primary}, ${currentPreset.accent})` }}
              />
              <div>
                <div className="h-2.5 w-24 rounded-full mb-1.5" style={{ background: currentPreset.text, opacity: 0.8 }} />
                <div className="h-2 w-36 rounded-full" style={{ background: currentPreset.text, opacity: 0.4 }} />
              </div>
            </div>
            {/* Mini cards */}
            <div className={`gap-2 ${selectedLayout === 'list' ? 'flex flex-col' : 'grid grid-cols-3'}`}>
              {[1, 2, 3].map(i => (
                <div
                  key={i}
                  className={`rounded-lg overflow-hidden backdrop-blur-sm ${selectedLayout === 'list' ? 'flex gap-2' : ''}`}
                  style={{ background: currentPreset.cardBg }}
                >
                  <div
                    className={`${selectedLayout === 'list' ? 'w-16 h-10' : 'h-10 w-full'}`}
                    style={{ background: `linear-gradient(135deg, ${currentPreset.primary}40, ${currentPreset.accent}40)` }}
                  />
                  <div className="p-2">
                    <div className="h-1.5 w-full rounded-full mb-1" style={{ background: currentPreset.text, opacity: 0.5 }} />
                    <div className="h-1 w-2/3 rounded-full" style={{ background: currentPreset.text, opacity: 0.25 }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Save Button */}
        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full py-3.5 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white rounded-xl font-bold hover:from-violet-700 hover:to-fuchsia-700 disabled:opacity-50 flex items-center justify-center gap-2 transition-all shadow-lg shadow-violet-200 hover:shadow-xl hover:shadow-violet-300"
        >
          {saving ? <Loader2 size={18} className="animate-spin" /> : <Palette size={18} />}
          {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
        </button>
      </div>
    </div>
  );
}

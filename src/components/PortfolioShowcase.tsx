import { useState } from 'react';
import {
  Star, MapPin, Calendar, Briefcase, ExternalLink, Mail, MessageSquare,
  Github, Linkedin, Instagram, Youtube, Globe, Link2, Palette, ChevronRight,
  Award, TrendingUp, Eye
} from 'lucide-react';
import type { Portfolio, Review, User } from '../types';
import { type PortfolioTheme, getThemePreset } from './PortfolioThemeEditor';

interface PortfolioLink {
  platform: string;
  url: string;
  label: string;
}

const platformConfig: Record<string, { icon: typeof Github; hoverBg: string; hoverText?: string }> = {
  github: { icon: Github, hoverBg: 'hover:bg-gray-900 hover:text-white' },
  behance: { icon: Palette, hoverBg: 'hover:bg-blue-600 hover:text-white' },
  dribbble: { icon: Palette, hoverBg: 'hover:bg-pink-500 hover:text-white' },
  linkedin: { icon: Linkedin, hoverBg: 'hover:bg-blue-700 hover:text-white' },
  instagram: { icon: Instagram, hoverBg: 'hover:bg-gradient-to-br hover:from-purple-600 hover:to-pink-500 hover:text-white' },
  youtube: { icon: Youtube, hoverBg: 'hover:bg-red-600 hover:text-white' },
  website: { icon: Globe, hoverBg: 'hover:bg-indigo-600 hover:text-white' },
  other: { icon: Link2, hoverBg: 'hover:bg-gray-600 hover:text-white' },
};

interface Props {
  profile: User;
  portfolios: Portfolio[];
  reviews: Review[];
  links: PortfolioLink[];
  theme: PortfolioTheme;
  headline: string;
  bio: string;
  coverUrl: string;
  totalJobs: number;
  onContact?: () => void;
  isPreview?: boolean;
  getReviewerName?: (id: string) => string;
}

export default function PortfolioShowcase({
  profile,
  portfolios,
  reviews,
  links,
  theme,
  headline,
  bio,
  coverUrl,
  totalJobs,
  onContact,
  isPreview,
  getReviewerName,
}: Props) {
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [selectedItem, setSelectedItem] = useState<Portfolio | null>(null);

  const preset = getThemePreset(theme.preset || 'indigo_night');
  const layout = theme.layout || 'grid';

  const categories = ['Semua', ...new Set(portfolios.map(p => p.category).filter(Boolean))];
  const filteredPortfolios = activeCategory === 'Semua'
    ? portfolios
    : portfolios.filter(p => p.category === activeCategory);

  const avgRating = profile.rating || 0;
  const defaultCover = `https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1920&q=80`;

  return (
    <div
      className="min-h-screen transition-colors duration-500"
      style={{ background: preset.background, color: preset.text }}
    >
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        {/* Cover Image */}
        <div className="h-64 sm:h-80 relative">
          <img
            src={coverUrl || defaultCover}
            alt="Cover"
            className="w-full h-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(to bottom, transparent 0%, ${preset.background}80 60%, ${preset.background} 100%)`,
            }}
          />
          {/* Decorative circles */}
          <div
            className="absolute -right-20 -top-20 w-64 h-64 rounded-full opacity-20 blur-3xl"
            style={{ background: preset.primary }}
          />
          <div
            className="absolute -left-10 top-20 w-40 h-40 rounded-full opacity-10 blur-2xl"
            style={{ background: preset.accent }}
          />
        </div>

        {/* Profile Info Overlay */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 -mt-24 relative z-10">
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-5">
            {/* Avatar */}
            <div className="relative group">
              <div
                className="w-32 h-32 rounded-2xl overflow-hidden border-4 shadow-2xl transition-transform duration-300 group-hover:scale-105"
                style={{ borderColor: preset.primary }}
              >
                <img
                  src={profile.avatar || `https://ui-avatars.com/api/?name=${profile.fullName}&size=200&background=random`}
                  alt={profile.fullName}
                  className="w-full h-full object-cover"
                />
              </div>
              {/* Status dot */}
              <div
                className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-4 flex items-center justify-center"
                style={{ background: '#22c55e', borderColor: preset.background }}
              />
            </div>

            {/* Name & Info */}
            <div className="flex-1 text-center sm:text-left pb-2">
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight" style={{ color: preset.text }}>
                {profile.fullName}
              </h1>
              {headline && (
                <p
                  className="text-lg font-medium mt-1"
                  style={{
                    background: `linear-gradient(135deg, ${preset.primary}, ${preset.accent})`,
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  {headline}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-3 mt-2 justify-center sm:justify-start" style={{ color: `${preset.text}99` }}>
                <span className="flex items-center gap-1 text-sm">
                  <Star size={14} style={{ color: '#fbbf24' }} fill="#fbbf24" />
                  {avgRating.toFixed(1)} ({reviews.length} review)
                </span>
                <span className="flex items-center gap-1 text-sm">
                  <Briefcase size={14} />
                  {totalJobs} project selesai
                </span>
                {profile.address && (
                  <span className="flex items-center gap-1 text-sm">
                    <MapPin size={14} />
                    {profile.address}
                  </span>
                )}
                <span className="flex items-center gap-1 text-sm">
                  <Calendar size={14} />
                  Bergabung {new Date(profile.createdAt).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}
                </span>
              </div>
            </div>

            {/* Contact Button */}
            <div className="pb-2">
              <button
                onClick={onContact}
                className="px-6 py-3 rounded-xl font-bold text-white flex items-center gap-2 transition-all duration-300 hover:scale-105 hover:shadow-xl shadow-lg"
                style={{
                  background: `linear-gradient(135deg, ${preset.primary}, ${preset.accent})`,
                  boxShadow: `0 8px 32px ${preset.primary}40`,
                }}
              >
                <MessageSquare size={18} />
                Hubungi Saya
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-10">
        {/* Bio & Skills Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Bio Card */}
          <div
            className="md:col-span-2 rounded-2xl p-6 backdrop-blur-xl border transition-all duration-300 hover:shadow-lg"
            style={{
              background: preset.cardBg,
              borderColor: `${preset.text}10`,
            }}
          >
            <h3 className="text-sm font-bold uppercase tracking-wider mb-3 flex items-center gap-2" style={{ color: preset.primary }}>
              <Award size={16} />
              Tentang Saya
            </h3>
            <p className="leading-relaxed text-sm" style={{ color: `${preset.text}cc` }}>
              {bio || profile.bio || 'Belum ada deskripsi.'}
            </p>
          </div>

          {/* Stats Card */}
          <div
            className="rounded-2xl p-6 backdrop-blur-xl border transition-all duration-300 hover:shadow-lg"
            style={{
              background: preset.cardBg,
              borderColor: `${preset.text}10`,
            }}
          >
            <h3 className="text-sm font-bold uppercase tracking-wider mb-4 flex items-center gap-2" style={{ color: preset.primary }}>
              <TrendingUp size={16} />
              Statistik
            </h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span style={{ color: `${preset.text}99` }}>Rating</span>
                  <span className="font-bold">{avgRating.toFixed(1)}/5.0</span>
                </div>
                <div className="h-2 rounded-full overflow-hidden" style={{ background: `${preset.text}15` }}>
                  <div
                    className="h-full rounded-full transition-all duration-1000"
                    style={{
                      width: `${(avgRating / 5) * 100}%`,
                      background: `linear-gradient(90deg, ${preset.primary}, ${preset.accent})`,
                    }}
                  />
                </div>
              </div>
              <div className="flex justify-between text-sm">
                <span style={{ color: `${preset.text}99` }}>Total Project</span>
                <span className="font-bold">{totalJobs}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span style={{ color: `${preset.text}99` }}>Portfolio</span>
                <span className="font-bold">{portfolios.length} karya</span>
              </div>
              <div className="flex justify-between text-sm">
                <span style={{ color: `${preset.text}99` }}>Review</span>
                <span className="font-bold">{reviews.length} ulasan</span>
              </div>
            </div>
          </div>
        </div>

        {/* Skills */}
        {profile.skills && profile.skills.length > 0 && (
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider mb-4 flex items-center gap-2" style={{ color: preset.primary }}>
              Keahlian
            </h3>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((skill, i) => (
                <span
                  key={i}
                  className="px-4 py-2 rounded-full text-sm font-medium backdrop-blur-sm transition-all duration-300 hover:scale-105 cursor-default"
                  style={{
                    background: `${preset.primary}15`,
                    color: preset.primary,
                    border: `1px solid ${preset.primary}30`,
                  }}
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Social Links */}
        {links.length > 0 && (
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider mb-4 flex items-center gap-2" style={{ color: preset.primary }}>
              <Globe size={16} />
              Link & Sosial Media
            </h3>
            <div className="flex flex-wrap gap-3">
              {links.map((link, i) => {
                const config = platformConfig[link.platform] || platformConfig.other;
                const IconComp = config.icon;
                return (
                  <a
                    key={i}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium backdrop-blur-sm transition-all duration-300 hover:scale-105 hover:shadow-lg"
                    style={{
                      background: preset.cardBg,
                      border: `1px solid ${preset.text}15`,
                      color: preset.text,
                    }}
                  >
                    <IconComp size={18} style={{ color: preset.primary }} />
                    {link.label}
                    <ExternalLink size={12} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                  </a>
                );
              })}
            </div>
          </div>
        )}

        {/* Portfolio Section */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <Eye size={20} style={{ color: preset.primary }} />
              Portfolio
            </h3>
            <span className="text-sm" style={{ color: `${preset.text}60` }}>
              {filteredPortfolios.length} karya
            </span>
          </div>

          {/* Category Filter */}
          {categories.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-4 mb-4 scrollbar-hide">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className="px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-300"
                  style={{
                    background: activeCategory === cat ? preset.primary : `${preset.text}08`,
                    color: activeCategory === cat ? '#ffffff' : `${preset.text}80`,
                    border: `1px solid ${activeCategory === cat ? 'transparent' : `${preset.text}15`}`,
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {/* Portfolio Items */}
          {filteredPortfolios.length > 0 ? (
            <div
              className={
                layout === 'list'
                  ? 'flex flex-col gap-4'
                  : layout === 'masonry'
                  ? 'columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4'
                  : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5'
              }
            >
              {filteredPortfolios.map((p, index) => (
                <div
                  key={p.id}
                  onClick={() => setSelectedItem(p)}
                  className={`group rounded-2xl overflow-hidden backdrop-blur-xl cursor-pointer transition-all duration-500 hover:shadow-2xl hover:-translate-y-1 ${
                    layout === 'masonry' ? 'break-inside-avoid' : ''
                  }`}
                  style={{
                    background: preset.cardBg,
                    border: `1px solid ${preset.text}10`,
                    animationDelay: `${index * 100}ms`,
                  }}
                >
                  {layout === 'list' ? (
                    /* List Layout */
                    <div className="flex gap-4 p-4">
                      <div className="w-32 h-24 rounded-xl overflow-hidden flex-shrink-0">
                        <img
                          src={p.imageUrl}
                          alt={p.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-sm group-hover:underline" style={{ color: preset.text }}>{p.title}</h4>
                        <p className="text-xs mt-1 line-clamp-2" style={{ color: `${preset.text}80` }}>{p.description}</p>
                        <div className="flex items-center gap-2 mt-2">
                          {p.category && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full font-medium" style={{ background: `${preset.primary}20`, color: preset.primary }}>
                              {p.category}
                            </span>
                          )}
                          {p.tags?.slice(0, 2).map((tag, j) => (
                            <span key={j} className="text-[10px] px-2 py-0.5 rounded-full" style={{ background: `${preset.text}10`, color: `${preset.text}60` }}>
                              #{tag}
                            </span>
                          ))}
                        </div>
                      </div>
                      <ChevronRight size={16} className="flex-shrink-0 self-center opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: preset.primary }} />
                    </div>
                  ) : (
                    /* Grid / Masonry Layout */
                    <>
                      <div className={`relative overflow-hidden ${layout === 'masonry' ? '' : 'h-52'}`}>
                        <img
                          src={p.imageUrl}
                          alt={p.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                          style={layout === 'masonry' ? { minHeight: '150px' } : {}}
                        />
                        {/* Hover overlay */}
                        <div
                          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center"
                          style={{ background: `${preset.primary}90` }}
                        >
                          <div className="text-white text-center">
                            <Eye size={24} className="mx-auto mb-1" />
                            <span className="text-xs font-medium">Lihat Detail</span>
                          </div>
                        </div>
                        {/* Category badge */}
                        {p.category && (
                          <span
                            className="absolute top-3 right-3 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider backdrop-blur-md"
                            style={{ background: `${preset.background}cc`, color: preset.text }}
                          >
                            {p.category}
                          </span>
                        )}
                      </div>
                      <div className="p-4">
                        <h4 className="font-bold text-sm" style={{ color: preset.text }}>{p.title}</h4>
                        <p className="text-xs mt-1.5 line-clamp-2" style={{ color: `${preset.text}70` }}>{p.description}</p>
                        {p.tags && p.tags.length > 0 && (
                          <div className="flex gap-1.5 mt-3 flex-wrap">
                            {p.tags.slice(0, 3).map((tag, j) => (
                              <span
                                key={j}
                                className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                                style={{ background: `${preset.primary}15`, color: preset.primary }}
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div
              className="rounded-2xl p-12 text-center backdrop-blur-xl"
              style={{ background: preset.cardBg, border: `1px solid ${preset.text}10` }}
            >
              <p style={{ color: `${preset.text}60` }}>Belum ada portfolio di kategori ini</p>
            </div>
          )}
        </div>

        {/* Reviews Section */}
        {reviews.length > 0 && (
          <div>
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Star size={20} style={{ color: '#fbbf24' }} fill="#fbbf24" />
              Ulasan Klien
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reviews.slice(0, 6).map(review => (
                <div
                  key={review.id}
                  className="rounded-2xl p-5 backdrop-blur-xl transition-all duration-300 hover:shadow-lg"
                  style={{
                    background: preset.cardBg,
                    border: `1px solid ${preset.text}10`,
                  }}
                >
                  <div className="flex items-center gap-1 mb-2">
                    {[1, 2, 3, 4, 5].map(s => (
                      <Star
                        key={s}
                        size={14}
                        fill={s <= review.rating ? '#fbbf24' : 'transparent'}
                        style={{ color: s <= review.rating ? '#fbbf24' : `${preset.text}30` }}
                      />
                    ))}
                    <span className="text-xs ml-1 font-medium" style={{ color: `${preset.text}60` }}>
                      {review.rating}.0
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed" style={{ color: `${preset.text}cc` }}>
                    "{review.comment || 'Tidak ada komentar.'}"
                  </p>
                  <div className="flex items-center justify-between mt-3 pt-3" style={{ borderTop: `1px solid ${preset.text}10` }}>
                    <span className="text-xs font-medium" style={{ color: `${preset.text}80` }}>
                      {getReviewerName ? getReviewerName(review.reviewerId) : 'Klien'}
                    </span>
                    <span className="text-[10px]" style={{ color: `${preset.text}40` }}>
                      {new Date(review.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer CTA */}
        <div
          className="rounded-2xl p-8 text-center backdrop-blur-xl"
          style={{
            background: `linear-gradient(135deg, ${preset.primary}15, ${preset.accent}15)`,
            border: `1px solid ${preset.primary}20`,
          }}
        >
          <h3 className="text-xl font-bold mb-2">Tertarik bekerja sama?</h3>
          <p className="text-sm mb-5" style={{ color: `${preset.text}80` }}>
            Hubungi saya untuk mendiskusikan project Anda
          </p>
          <button
            onClick={onContact}
            className="px-8 py-3 rounded-xl font-bold text-white transition-all duration-300 hover:scale-105 hover:shadow-xl"
            style={{
              background: `linear-gradient(135deg, ${preset.primary}, ${preset.accent})`,
              boxShadow: `0 8px 32px ${preset.primary}40`,
            }}
          >
            <span className="flex items-center gap-2">
              <Mail size={18} />
              Hubungi Sekarang
            </span>
          </button>
        </div>

        {/* Preview Badge */}
        {isPreview && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 px-6 py-3 bg-black/80 backdrop-blur-lg text-white rounded-full text-sm font-medium flex items-center gap-2 shadow-2xl z-50">
            <Eye size={16} />
            Mode Preview — Ini adalah tampilan yang dilihat klien
          </div>
        )}
      </div>

      {/* Lightbox for selected item */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: `${preset.background}ee` }}
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="max-w-2xl w-full rounded-2xl overflow-hidden backdrop-blur-xl shadow-2xl"
            style={{ background: preset.cardBg, border: `1px solid ${preset.text}15` }}
            onClick={e => e.stopPropagation()}
          >
            <div className="relative">
              <img src={selectedItem.imageUrl} alt={selectedItem.title} className="w-full h-64 sm:h-80 object-cover" />
              <button
                onClick={() => setSelectedItem(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center text-white transition-all hover:scale-110"
                style={{ background: `${preset.background}80` }}
              >
                ✕
              </button>
              {selectedItem.category && (
                <span
                  className="absolute bottom-3 left-3 px-3 py-1.5 rounded-lg text-xs font-bold backdrop-blur-md"
                  style={{ background: `${preset.background}cc`, color: preset.text }}
                >
                  {selectedItem.category}
                </span>
              )}
            </div>
            <div className="p-6">
              <h2 className="text-xl font-bold" style={{ color: preset.text }}>{selectedItem.title}</h2>
              <p className="text-sm mt-2 leading-relaxed" style={{ color: `${preset.text}cc` }}>{selectedItem.description}</p>
              {selectedItem.tags && selectedItem.tags.length > 0 && (
                <div className="flex gap-2 mt-4 flex-wrap">
                  {selectedItem.tags.map((tag, i) => (
                    <span
                      key={i}
                      className="text-xs px-3 py-1 rounded-full font-medium"
                      style={{ background: `${preset.primary}15`, color: preset.primary }}
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
              <div className="mt-4 pt-4 flex items-center justify-between" style={{ borderTop: `1px solid ${preset.text}10` }}>
                <span className="text-xs" style={{ color: `${preset.text}50` }}>
                  {new Date(selectedItem.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                </span>
                <a
                  href={selectedItem.imageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg transition-all hover:scale-105"
                  style={{ background: `${preset.primary}15`, color: preset.primary }}
                >
                  <ExternalLink size={12} />
                  Buka Gambar
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

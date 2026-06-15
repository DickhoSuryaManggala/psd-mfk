import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { getAvatarUrl } from '../lib/utils';
import type { Portfolio, Review, User } from '../types';
import PortfolioShowcase from '../components/PortfolioShowcase';
import type { PortfolioTheme } from '../components/PortfolioThemeEditor';
import { Loader2 } from 'lucide-react';

interface PortfolioLink {
  platform: string;
  url: string;
  label: string;
}

export default function PublicPortfolioPage() {
  const { username } = useParams<{ username: string }>();
  const navigate = useNavigate();

  const [profile, setProfile] = useState<User | null>(null);
  const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [links, setLinks] = useState<PortfolioLink[]>([]);
  const [theme, setTheme] = useState<PortfolioTheme>({ preset: 'indigo_night', layout: 'grid' });
  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [reviewerNames, setReviewerNames] = useState<Record<string, string>>({});

  useEffect(() => {
    const loadPublicProfile = async () => {
      if (!username) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      try {
        // Fetch profile by username
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('username', username)
          .single();

        if (profileError || !profileData) {
          setNotFound(true);
          setLoading(false);
          return;
        }

        const userProfile: User = {
          id: profileData.id,
          username: profileData.username,
          email: profileData.email,
          password: '',
          fullName: profileData.full_name,
          role: profileData.role,
          avatar: profileData.avatar || getAvatarUrl(profileData.full_name),
          phone: profileData.phone,
          address: profileData.address,
          skills: profileData.skills,
          bio: profileData.bio,
          rating: profileData.rating,
          totalJobs: profileData.total_jobs,
          createdAt: profileData.created_at,
          updatedAt: profileData.updated_at,
        };
        setProfile(userProfile);

        // Parse portfolio theme
        if (profileData.portfolio_theme) {
          try {
            const parsedTheme = typeof profileData.portfolio_theme === 'string'
              ? JSON.parse(profileData.portfolio_theme)
              : profileData.portfolio_theme;
            setTheme(parsedTheme);
          } catch {
            // use default
          }
        }

        setHeadline(profileData.portfolio_headline || '');
        setBio(profileData.portfolio_bio || '');
        setCoverUrl(profileData.portfolio_cover_url || '');

        // Parse portfolio links
        if (profileData.portfolio_links) {
          try {
            const parsedLinks = typeof profileData.portfolio_links === 'string'
              ? JSON.parse(profileData.portfolio_links)
              : profileData.portfolio_links;
            setLinks(Array.isArray(parsedLinks) ? parsedLinks : []);
          } catch {
            setLinks([]);
          }
        }

        // Fetch portfolios
        const { data: portfoliosData } = await supabase
          .from('portfolios')
          .select('*')
          .eq('user_id', profileData.id)
          .order('created_at', { ascending: false });

        if (portfoliosData) {
          setPortfolios(
            portfoliosData.map((row: Record<string, unknown>): Portfolio => ({
              id: row.id as string,
              userId: row.user_id as string,
              title: row.title as string,
              description: (row.description as string) || '',
              category: (row.category as string) || '',
              imageUrl: (row.image_url as string) || '',
              tags: (row.tags as string[]) || [],
              createdAt: row.created_at as string,
            }))
          );
        }

        // Fetch reviews for this user
        const { data: reviewsData } = await supabase
          .from('reviews')
          .select('*')
          .eq('reviewed_user_id', profileData.id)
          .order('created_at', { ascending: false });

        if (reviewsData) {
          setReviews(
            reviewsData.map((row: Record<string, unknown>): Review => ({
              id: row.id as string,
              jobId: row.job_id as string,
              reviewerId: row.reviewer_id as string,
              reviewedUserId: row.reviewed_user_id as string,
              rating: row.rating as number,
              comment: (row.comment as string) || '',
              createdAt: row.created_at as string,
            }))
          );

          // Fetch reviewer names
          const reviewerIds = [...new Set(reviewsData.map((r: Record<string, unknown>) => r.reviewer_id as string))];
          if (reviewerIds.length > 0) {
            const { data: reviewerProfiles } = await supabase
              .from('profiles')
              .select('id, full_name')
              .in('id', reviewerIds);

            if (reviewerProfiles) {
              const names: Record<string, string> = {};
              reviewerProfiles.forEach((rp: Record<string, unknown>) => {
                names[rp.id as string] = rp.full_name as string;
              });
              setReviewerNames(names);
            }
          }
        }
      } catch (err) {
        console.error('Error loading public portfolio:', err);
        setNotFound(true);
      }

      setLoading(false);
    };

    loadPublicProfile();
  }, [username]);

  const handleContact = () => {
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="text-center">
          <Loader2 size={40} className="animate-spin text-indigo-400 mx-auto mb-4" />
          <p className="text-gray-400 text-sm">Memuat portfolio...</p>
        </div>
      </div>
    );
  }

  if (notFound || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="w-20 h-20 bg-gray-800 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <span className="text-4xl">🔍</span>
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Portfolio Tidak Ditemukan</h1>
          <p className="text-gray-400 text-sm mb-6">
            Username <span className="text-indigo-400 font-medium">@{username}</span> tidak terdaftar atau portfolio belum dibuat.
          </p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all"
          >
            Kembali ke Beranda
          </button>
        </div>
      </div>
    );
  }

  return (
    <PortfolioShowcase
      profile={profile}
      portfolios={portfolios}
      reviews={reviews}
      links={links}
      theme={theme}
      headline={headline}
      bio={bio}
      coverUrl={coverUrl}
      totalJobs={profile.totalJobs || 0}
      onContact={handleContact}
      getReviewerName={(id) => reviewerNames[id] || 'Klien'}
    />
  );
}

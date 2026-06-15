import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Eye, EyeOff, Briefcase, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getAvatarUrl } from '../lib/utils';
import type { UserRole } from '../types';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { loginWithGoogle } = useAuth();
  const [step, setStep] = useState<'role' | 'form'>('role');
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleGoogleRegister = async () => {
    if (!selectedRole) return;
    setGoogleLoading(true);
    setError('');
    const success = await loginWithGoogle(selectedRole);
    if (!success) {
      setError('Gagal mendaftar dengan Google. Silakan coba lagi.');
    }
    setGoogleLoading(false);
  };

  const handleSelectRole = (role: UserRole) => {
    setSelectedRole(role);
    setStep('form');
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole) return;
    
    setLoading(true);
    setError('');

    try {
      // STEP 1: Sign up dengan Supabase Auth
      const { data: authData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            username: username,
            role: selectedRole,
          },
        },
      });

      if (signUpError) {
        const msg = signUpError.message;
        if (msg.includes('already registered') || msg.includes('already')) {
          setError('Email ini sudah terdaftar. Silakan gunakan email lain atau langsung login.');
        } else if (msg.includes('Database error')) {
          setError('Gagal menyimpan data. Username mungkin sudah dipakai. Coba username lain.');
        } else {
          setError(msg);
        }
        setLoading(false);
        return;
      }

      if (!authData.user) {
        setError('Pendaftaran gagal. Silakan coba lagi.');
        setLoading(false);
        return;
      }

      const userId = authData.user.id;

      // STEP 2: Cek apakah profile sudah dibuat oleh trigger
      const { data: existingProfile } = await supabase
        .from('profiles')
        .select('id')
        .eq('id', userId)
        .maybeSingle();

      // STEP 3: Jika belum ada, buat profile secara manual
      if (!existingProfile) {
        const { error: profileError } = await supabase
          .from('profiles')
          .insert({
            id: userId,
            email: email,
            username: username,
            full_name: fullName,
            role: selectedRole,
            avatar: getAvatarUrl(fullName),
          });

        if (profileError) {
          console.error('Profile insert error:', profileError);
          // Jika gagal karena username duplikat, coba dengan username alternatif
          if (profileError.message.includes('duplicate') || profileError.message.includes('unique')) {
            setError('Username "' + username + '" sudah dipakai. Coba username lain.');
          } else {
            setError('Gagal membuat profil: ' + profileError.message);
          }
          setLoading(false);
          return;
        }

        // STEP 4: Buat wallet
        await supabase
          .from('wallets')
          .insert({
            user_id: userId,
            balance: 0,
            total_earned: 0,
            total_withdrawn: 0,
          });
      }

      // STEP 5: Sign out (user perlu login ulang)
      await supabase.auth.signOut();

      setSuccess('Pendaftaran berhasil! Silakan login dengan akun Anda.');
      setTimeout(() => navigate('/login'), 2000);

    } catch (err) {
      console.error('Registration error:', err);
      setError('Terjadi kesalahan. Silakan coba lagi.');
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-700 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white">MFk</h1>
          <p className="text-blue-200 mt-2">Micro Freelance Kampung</p>
        </div>

        <div className="bg-white rounded-2xl p-8 shadow-2xl">
          {step === 'role' ? (
            <>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Daftar Akun</h2>
              <p className="text-gray-500 text-sm mb-6">Pilih peran Anda untuk mendaftar</p>

              <div className="space-y-4">
                {/* Tombol Penjoki */}
                <button
                  onClick={() => handleSelectRole('penjoki')}
                  className="w-full flex items-center gap-4 p-5 bg-blue-50 border-2 border-blue-200 rounded-xl hover:bg-blue-100 hover:border-blue-400 transition-all group"
                >
                  <div className="w-14 h-14 bg-blue-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Briefcase size={24} className="text-white" />
                  </div>
                  <div className="text-left">
                    <h3 className="text-lg font-bold text-gray-800">Penjoki</h3>
                    <p className="text-sm text-gray-500">Saya penyedia jasa / freelancer yang ingin mencari pekerjaan</p>
                  </div>
                </button>

                {/* Tombol Pencari Jasa */}
                <button
                  onClick={() => handleSelectRole('pencari_jasa')}
                  className="w-full flex items-center gap-4 p-5 bg-green-50 border-2 border-green-200 rounded-xl hover:bg-green-100 hover:border-green-400 transition-all group"
                >
                  <div className="w-14 h-14 bg-green-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                    <UserPlus size={24} className="text-white" />
                  </div>
                  <div className="text-left">
                    <h3 className="text-lg font-bold text-gray-800">Pencari Jasa</h3>
                    <p className="text-sm text-gray-500">Saya membutuhkan jasa freelancer untuk mengerjakan proyek saya</p>
                  </div>
                </button>
              </div>

              <div className="mt-6 text-center">
                <p className="text-sm text-gray-500">
                  Sudah punya akun?{' '}
                  <Link to="/login" className="text-blue-600 font-medium hover:underline">Masuk di sini</Link>
                </p>
              </div>
            </>
          ) : (
            <>
              <button onClick={() => setStep('role')} className="text-sm text-blue-600 mb-4 hover:underline">← Kembali pilih peran</button>
              
              <h2 className="text-2xl font-bold text-gray-800 mb-2">
                Daftar sebagai {selectedRole === 'penjoki' ? 'Penjoki' : 'Pencari Jasa'}
              </h2>
              <p className="text-gray-500 text-sm mb-6">Lengkapi data diri Anda</p>

              {error && <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg mb-4">{error}</div>}
              {success && <div className="bg-green-50 text-green-600 text-sm p-3 rounded-lg mb-4">{success}</div>}

              {/* Google Register Button - after role selected */}
              <button
                onClick={handleGoogleRegister}
                disabled={googleLoading}
                className="w-full flex items-center justify-center gap-3 px-4 py-3 border-2 border-gray-200 rounded-lg text-gray-700 font-medium hover:bg-gray-50 hover:border-gray-300 transition-all disabled:opacity-50 mb-4"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                {googleLoading ? 'Memproses...' : 'Daftar dengan Google'}
              </button>

              {/* Divider */}
              <div className="relative mb-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-white text-gray-500">atau daftar manual</span>
                </div>
              </div>

              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Masukkan nama lengkap"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s/g, ''))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="username_unik"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="email@contoh.com"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Minimal 6 karakter"
                      minLength={6}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Mendaftar...' : 'Daftar Sekarang'}
                </button>
              </form>

              <div className="mt-6 text-center">
                <p className="text-sm text-gray-500">
                  Sudah punya akun?{' '}
                  <Link to="/login" className="text-blue-600 font-medium hover:underline">Masuk di sini</Link>
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

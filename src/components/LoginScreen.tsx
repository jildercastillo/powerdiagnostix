import React, { useState } from 'react';
import { AppUser } from '../types';
import { CompanyLogo } from './CompanyLogo';
import { signInWithGoogle } from '../lib/googleAuth';
import {
  Lock,
  Mail,
  ArrowRight,
  Sparkles,
  Eye,
  EyeOff,
  AlertCircle,
  Key,
  ShieldCheck,
} from 'lucide-react';

interface LoginScreenProps {
  usersList: AppUser[];
  onLogin: (user: AppUser) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ usersList, onLogin }) => {
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Handle standard login form submit
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanUser = usernameInput.trim().toLowerCase();
    const cleanPass = passwordInput.trim();

    if (!cleanUser) {
      setErrorMsg('Por favor ingresa tu usuario o correo.');
      return;
    }
    if (!cleanPass) {
      setErrorMsg('Por favor ingresa tu contraseña.');
      return;
    }

    // Check against predefined & admin-created users
    const matchedUser = usersList.find((u) => {
      const emailMatch = u.email.toLowerCase() === cleanUser;
      const nameMatch = u.name.toLowerCase() === cleanUser;
      const passMatch = (u.password || '123456') === cleanPass;
      return (emailMatch || nameMatch) && passMatch;
    });

    // Fallback checks for explicit user requested credentials:
    // Administrator: usuario: admin / contraseña: 123456
    // Usuario prueba: usuario: usuario / contraseña: 123456
    if (!matchedUser) {
      if ((cleanUser === 'admin' || cleanUser === 'admin@powerdiagnostix.com') && cleanPass === '123456') {
        const adminUser = usersList.find((u) => u.role === 'admin') || {
          id: 'usr_admin_1',
          name: 'Administrador PowerDiagnostix',
          email: 'admin',
          password: '123456',
          role: 'admin' as const,
          assignedSedes: ['all'],
          status: 'active' as const,
          createdAt: new Date().toISOString(),
        };
        onLogin(adminUser);
        return;
      }

      if ((cleanUser === 'usuario' || cleanUser === 'usuario@powerdiagnostix.com') && cleanPass === '123456') {
        const testUser = usersList.find((u) => u.role === 'user') || {
          id: 'usr_user_1',
          name: 'Usuario de Prueba',
          email: 'usuario',
          password: '123456',
          role: 'user' as const,
          assignedSedes: ['all'],
          status: 'active' as const,
          createdAt: new Date().toISOString(),
        };
        onLogin(testUser);
        return;
      }

      setErrorMsg('Usuario o contraseña incorrectos. Verifique sus credenciales.');
      return;
    }

    if (matchedUser.status === 'suspended') {
      setErrorMsg('Esta cuenta se encuentra suspendida por el Administrador.');
      return;
    }

    onLogin(matchedUser);
  };

  // Handle Google Sign-In as optional quick auth
  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await signInWithGoogle();
      const userEmail = res.user.email || 'usuario.google@powerdiagnostix.com';
      const userName = res.user.displayName || userEmail.split('@')[0];

      const existing = usersList.find((u) => u.email.toLowerCase() === userEmail.toLowerCase());
      if (existing) {
        onLogin(existing);
      } else {
        const googleUser: AppUser = {
          id: res.user.uid || `google_${Date.now()}`,
          name: userName,
          email: userEmail,
          password: '123456',
          role: 'user',
          assignedSedes: ['all'],
          avatarUrl: res.user.photoURL || undefined,
          status: 'active',
          createdAt: new Date().toISOString(),
        };
        onLogin(googleUser);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err?.message || 'Error al conectar con Google Authentication.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col md:flex-row overflow-hidden font-sans">
      {/* ========================================================= */}
      {/* LEFT HALF: POWER DIAGNOSTIX BRANDING                      */}
      {/* ========================================================= */}
      <div className="md:w-1/2 lg:w-7/12 bg-gradient-to-br from-zinc-950 via-zinc-900 to-black p-6 sm:p-10 lg:p-16 flex flex-col justify-between border-b md:border-b-0 md:border-r border-zinc-800 relative overflow-hidden">
        {/* Ambient Glows */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-yellow-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-yellow-500/5 rounded-full blur-3xl pointer-events-none" />

        {/* Top Header Logo */}
        <div className="relative z-10">
          <CompanyLogo size="lg" variant="dark" showAppName={true} />
        </div>

        {/* Center Title - Clean & Exactly as requested */}
        <div className="relative z-10 my-auto py-12 space-y-6">
          <div className="inline-flex items-center gap-2 bg-yellow-400/10 border border-yellow-400/30 px-3.5 py-1.5 rounded-full text-yellow-400 text-xs font-black uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
            <span>PLATAFORMA DE GESTIÓN ENERGÉTICA</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-tight">
            Plataforma <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-amber-300 to-yellow-500">
              PowerDiagnostix
            </span>
          </h1>
        </div>

        {/* Footer */}
        <div className="relative z-10 flex items-center justify-between text-xs text-zinc-500 pt-6 border-t border-zinc-900">
          <span>© 2026 CAT ENERGY S.A.C.</span>
          <span className="font-bold text-yellow-500/80">PowerDiagnostix System</span>
        </div>
      </div>

      {/* ========================================================= */}
      {/* RIGHT HALF: LOGIN FORM (WHITE BACKGROUND)                 */}
      {/* ========================================================= */}
      <div className="md:w-1/2 lg:w-5/12 bg-white text-zinc-900 p-6 sm:p-10 lg:p-16 flex flex-col justify-center relative shadow-2xl">
        <div className="max-w-md mx-auto w-full space-y-8">
          {/* Header */}
          <div className="space-y-4 pb-4 border-b border-zinc-200">
            <CompanyLogo size="md" variant="light" showAppName={false} />

            <div className="space-y-1 pt-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-yellow-100 text-yellow-900 rounded-full text-xs font-black uppercase tracking-wider">
                <Lock className="w-3.5 h-3.5 text-yellow-700" />
                <span>Acceso al Sistema</span>
              </div>
              <h2 className="text-3xl font-black text-zinc-900">Iniciar Sesión</h2>
              <p className="text-xs text-zinc-500 font-medium">
                Ingrese su usuario y contraseña para continuar.
              </p>
            </div>
          </div>

          {/* Error Alert */}
          {errorMsg && (
            <div className="bg-red-50 border border-red-300 p-4 rounded-xl flex items-start gap-3 text-xs text-red-800 shadow-sm animate-fade-in">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <span className="font-extrabold block">Error de Autenticación</span>
                <span className="font-medium text-red-700">{errorMsg}</span>
              </div>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleFormSubmit} className="space-y-5">
            {/* Username / Email Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-extrabold text-zinc-800 uppercase tracking-wider flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-yellow-600" />
                <span>Usuario / Correo</span>
              </label>
              <input
                type="text"
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                placeholder="admin o usuario"
                className="w-full bg-zinc-50 border border-zinc-300 rounded-xl px-4 py-3.5 text-sm text-zinc-900 font-medium placeholder-zinc-400 focus:outline-none focus:border-yellow-500 focus:bg-white transition-all shadow-sm"
                required
                autoFocus
              />
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-extrabold text-zinc-800 uppercase tracking-wider flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-yellow-600" />
                <span>Contraseña</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-zinc-50 border border-zinc-300 rounded-xl px-4 py-3.5 text-sm text-zinc-900 font-medium placeholder-zinc-400 focus:outline-none focus:border-yellow-500 focus:bg-white transition-all shadow-sm pr-12"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 p-1 cursor-pointer transition-colors"
                  title={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full bg-yellow-400 hover:bg-yellow-300 text-black font-black py-4 px-5 rounded-xl text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg active:scale-[0.99] mt-2"
            >
              <span>INGRESAR A POWERDIAGNOSTIX</span>
              <ArrowRight className="w-4 h-4 text-black" />
            </button>
          </form>

          {/* Optional Google Workspace Login */}
          <div className="pt-2">
            <div className="relative flex items-center justify-center mb-4">
              <div className="border-t border-zinc-200 w-full" />
              <span className="bg-white px-3 text-[10px] text-zinc-400 font-bold uppercase tracking-wider">
                o acceder con corporativo
              </span>
            </div>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isLoading}
              className="w-full bg-zinc-100 hover:bg-zinc-200 border border-zinc-300 text-zinc-800 font-bold py-3 px-4 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-3 transition-all cursor-pointer shadow-sm"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>{isLoading ? 'Conectando...' : 'Google Workspace'}</span>
            </button>
          </div>

          {/* Information Notice */}
          <div className="bg-yellow-50 border border-yellow-200/80 p-3.5 rounded-xl text-center">
            <p className="text-[11px] text-yellow-900 font-semibold leading-relaxed">
              <ShieldCheck className="w-3.5 h-3.5 text-yellow-700 inline-block mr-1 -mt-0.5" />
              Acceso restringido para el personal de <strong>PowerDiagnostix</strong> y clientes autorizados.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createBrowserClient } from '@supabase/ssr';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const router = useRouter();
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      router.push('/dashboard');
    }
  };

  const handleDemoLogin = async () => {
    setLoading(true);
    setError(null);
    
    const demoEmail = 'demo@studigram.com';
    const demoPass = 'password123';

    const { error } = await supabase.auth.signInWithPassword({
      email: demoEmail,
      password: demoPass,
    });

    if (error) {
      setError("Demo account not set up in Supabase yet. Please create 'demo@studigram.com' in your Supabase Auth dashboard.");
      setLoading(false);
    } else {
      router.push('/dashboard');
    }
  };

  return (
    <div 
      className="h-screen w-screen flex items-center justify-center p-4 bg-cover bg-center bg-no-repeat overflow-hidden relative"
      style={{ backgroundImage: "url('/loginbg.jpg')" }}
    >
      
      {/* Background overlay */}
      <div className="absolute inset-0 bg-black/10 pointer-events-none"></div>

      {/* AESTHETIC GLASS LOGIN BOX */}
      <div className="relative z-10 w-full max-w-[450px] bg-white/20 backdrop-blur-md border border-white/40 p-10 rounded-[2.5rem] shadow-[0_8px_32px_rgba(0,0,0,0.25)]">
        
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold mb-2 tracking-tight text-gray-900 font-sans">
            <span className="bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
              Studigram
            </span>
          </h1>
          <p className="text-gray-800 text-sm font-medium tracking-wide">
            Welcome back! Please login to continue.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3 bg-red-100/80 backdrop-blur-sm border border-red-300 text-red-700 text-sm rounded-xl text-center font-medium shadow-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-8">
          
          {/* Email */}
          <div className="relative border-b-2 border-gray-800/50 focus-within:border-black transition-colors pb-1">
            <label className="block text-xs font-bold text-gray-800 mb-1 ml-1 uppercase tracking-wider">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-1 py-2 bg-transparent text-gray-900 placeholder-gray-500 focus:outline-none text-base font-medium"
              placeholder="hello@example.com"
            />
          </div>

          {/* Password */}
          <div className="relative border-b-2 border-gray-800/50 focus-within:border-black transition-colors pb-1">
            <label className="block text-xs font-bold text-gray-800 mb-1 ml-1 uppercase tracking-wider">Password</label>
            <div className="flex items-center">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-1 py-2 bg-transparent text-gray-900 placeholder-gray-500 focus:outline-none text-base font-medium"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-gray-700 hover:text-black transition-colors ml-2"
              >
                {showPassword ? (
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                )}
              </button>
            </div>
          </div>

          {/* Remember Me & Forgot Password */}
          <div className="flex items-center justify-between text-xs text-gray-800 font-medium pt-1">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input type="checkbox" className="form-checkbox h-4 w-4 rounded border-gray-400 bg-white/50 text-black focus:ring-black" />
              <span>Remember Me</span>
            </label>
            <a href="#" className="hover:text-black transition-colors">Forgot Password?</a>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-400 to-blue-600 text-white font-bold py-3.5 rounded-xl hover:from-blue-500 hover:to-blue-700 active:scale-[0.98] transition-all disabled:opacity-70 disabled:cursor-not-allowed mt-2 shadow-[0_4px_14px_0_rgba(0,118,255,0.39)]"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="mt-8 text-center text-sm font-medium text-gray-800">
          <p>Don't have an Account? <Link href="/signup" className="font-bold hover:text-black hover:underline underline-offset-4">Register</Link></p>
        </div>

        {/* NEW VISIBLE DEMO BUTTON */}
        <div className="mt-6 flex flex-col items-center gap-2">
           <button
            type="button"
            onClick={handleDemoLogin}
            disabled={loading}
            className="w-full bg-white/40 hover:bg-white/60 backdrop-blur-sm border border-white/50 text-gray-900 font-bold py-2.5 rounded-xl text-sm transition-all shadow-sm flex items-center justify-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
            </svg>
            One-Click Demo Login
          </button>
        </div>

      </div>
    </div>
  );
}
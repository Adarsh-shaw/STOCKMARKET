import React, { useState } from 'react';
import { ArrowRight, Lock, Mail, TrendingUp, UserCheck } from 'lucide-react';
import type { UserProfileSettings } from '../../types';

interface WelcomeSlideProps {
  profile: UserProfileSettings;
  onSignIn: (name: string, email: string) => void;
  onEnterGuest: () => void;
}

export const WelcomeSlide: React.FC<WelcomeSlideProps> = ({
  profile,
  onSignIn,
  onEnterGuest,
}) => {
  const [name, setName] = useState(profile.name || 'Adarsh Shaw');
  const [email, setEmail] = useState(profile.email || 'adarshshaw336@gmail.com');
  const [password, setPassword] = useState('••••••••••••');
  const [remember, setRemember] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSignIn(name.trim() || 'Adarsh Shaw', email.trim() || 'investor@stocksense.in');
  };

  return (
    <div className="max-w-5xl mx-auto py-4">
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-xs">
        {/* Left Deep Navy Brand Panel */}
        <div className="lg:col-span-6 bg-gradient-to-br from-[#0B1437] via-[#132056] to-[#1D2F7A] text-white p-8 lg:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="space-y-4 relative z-10">
            <div className="inline-flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/25 border border-indigo-300/30 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-indigo-200" />
              </div>
              <span className="text-xl font-bold tracking-tight font-display">StockSense AI</span>
            </div>

            <div className="text-xs text-indigo-200 font-medium">
              Research · Analyze · Invest Smart
            </div>

            <h1 className="text-3xl font-bold leading-tight pt-4 text-balance">
              Smarter Decisions. Brighter Financial Future.
            </h1>
            <p className="text-sm text-indigo-100/85 leading-relaxed max-w-md">
              An autonomous multi-agent Indian equity research desk that verifies every source,
              quarantines market manipulation, and builds risk-checked paper portfolios.
            </p>
          </div>

          {/* Clean Geometric Bull & Market Grid SVG */}
          <div className="mt-8 relative z-10">
            <svg viewBox="0 0 360 150" className="w-full h-36" aria-hidden="true">
              <defs>
                <linearGradient id="chartGlow" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#34D399" stopOpacity="0.9" />
                </linearGradient>
              </defs>
              <g stroke="rgba(148, 163, 184, 0.16)" strokeWidth="1">
                <line x1="0" y1="30" x2="360" y2="30" />
                <line x1="0" y1="70" x2="360" y2="70" />
                <line x1="0" y1="110" x2="360" y2="110" />
              </g>
              <rect x="28" y="88" width="16" height="42" rx="3" fill="#3B82F6" fillOpacity="0.45" />
              <rect x="56" y="72" width="16" height="58" rx="3" fill="#3B82F6" fillOpacity="0.55" />
              <rect x="84" y="80" width="16" height="50" rx="3" fill="#6366F1" fillOpacity="0.6" />
              <rect x="112" y="54" width="16" height="76" rx="3" fill="#6366F1" fillOpacity="0.7" />
              <rect x="140" y="42" width="16" height="88" rx="3" fill="#38BDF8" fillOpacity="0.75" />
              <rect x="168" y="26" width="16" height="104" rx="3" fill="#10B981" fillOpacity="0.85" />
              <path
                d="M 20 112 L 64 82 L 106 90 L 154 48 L 210 56 L 270 22 L 336 14"
                fill="none"
                stroke="url(#chartGlow)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="336" cy="14" r="5" fill="#34D399" />
              <text x="216" y="96" fill="#E0E7FF" fontSize="11" fontFamily="monospace">
                NSE LIVE · VERIFIED
              </text>
              <text x="216" y="114" fill="#93C5FD" fontSize="10" fontFamily="monospace">
                PAPER PORTFOLIO READY
              </text>
            </svg>
          </div>
        </div>

        {/* Right Sign-In / Profile Entry Panel */}
        <div className="lg:col-span-6 p-8 lg:p-10 flex flex-col justify-center">
          <div className="max-w-sm mx-auto w-full space-y-6">
            <div className="text-center space-y-1">
              <h2 className="text-2xl font-bold text-slate-900">Welcome Back!</h2>
              <p className="text-xs text-slate-500">
                Enter your researcher profile to personalize your paper desk
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Investor Name
                </label>
                <div className="relative">
                  <UserCheck className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email Address"
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Workspace Passcode (Local Sandbox)
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-600">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
                  />
                  <span>Remember local paper portfolio</span>
                </label>
                <span className="text-indigo-700 font-medium">Educational Mode</span>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#3B5BDB] hover:bg-[#324DC2] rounded-lg transition-colors inline-flex items-center justify-center gap-2"
              >
                <span>Enter Research Desk</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="pt-2 border-t border-slate-200 text-center space-y-2">
              <button
                type="button"
                onClick={onEnterGuest}
                className="text-xs font-medium text-indigo-700 hover:underline"
              >
                Skip sign-in and open Live Dashboard directly
              </button>
              <p className="text-[11px] text-slate-400">
                Paper trading sandbox only · Zero real money orders
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

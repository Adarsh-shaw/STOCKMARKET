import React, { useState } from 'react';
import { Bell, CheckCircle2, Globe, LogOut, RotateCcw, Shield, User } from 'lucide-react';
import type { UserProfileSettings } from '../../types';

interface SettingsSlideProps {
  profile: UserProfileSettings;
  onUpdateProfile: (next: UserProfileSettings) => void;
  onResetPortfolio: () => void;
  onOpenWelcome: () => void;
}

export const SettingsSlide: React.FC<SettingsSlideProps> = ({
  profile,
  onUpdateProfile,
  onResetPortfolio,
  onOpenWelcome,
}) => {
  const [savedNotice, setSavedNotice] = useState(false);

  const initials = profile.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'AS';

  const handleSave = (next: UserProfileSettings) => {
    onUpdateProfile(next);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-[#3B5BDB] text-white font-bold text-lg flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">{profile.name}</h1>
              <div className="text-xs text-slate-500">{profile.email}</div>
              <div className="text-xs font-semibold text-indigo-700 mt-0.5">
                Paper Research Member · Risk Mode: {profile.riskProfile}
              </div>
            </div>
          </div>

          {savedNotice && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="w-4 h-4" /> Preferences saved
            </span>
          )}
        </div>

        {/* Account Identity */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
            <User className="w-4 h-4 text-indigo-700" /> Account Settings
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-500 mb-1">Display Name</label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => handleSave({ ...profile, name: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Email Address</label>
              <input
                type="email"
                value={profile.email}
                onChange={(e) => handleSave({ ...profile, email: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>
          </div>
        </div>

        {/* Risk Preferences */}
        <div className="pt-4 border-t border-slate-200 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
            <Shield className="w-4 h-4 text-indigo-700" /> Risk Preferences
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(['Conservative', 'Balanced', 'Growth'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => handleSave({ ...profile, riskProfile: mode })}
                className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-colors ${
                  profile.riskProfile === mode
                    ? 'bg-indigo-50 border-[#3B5BDB] text-[#3B5BDB]'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        {/* Notification & Language Preferences */}
        <div className="pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
              <Bell className="w-4 h-4 text-indigo-700" /> Notification Preferences
            </div>
            <label className="flex items-center justify-between text-xs text-slate-700 cursor-pointer">
              <span>Market Shock Alert Banners</span>
              <input
                type="checkbox"
                checked={profile.shockAlerts}
                onChange={(e) => handleSave({ ...profile, shockAlerts: e.target.checked })}
                className="rounded border-slate-300 text-indigo-600"
              />
            </label>
            <label className="flex items-center justify-between text-xs text-slate-700 cursor-pointer">
              <span>Manipulation Shield Quarantine Warnings</span>
              <input
                type="checkbox"
                checked={profile.citationAlerts}
                onChange={(e) => handleSave({ ...profile, citationAlerts: e.target.checked })}
                className="rounded border-slate-300 text-indigo-600"
              />
            </label>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
              <Globe className="w-4 h-4 text-indigo-700" /> Default Explanation Language
            </div>
            <select
              value={profile.defaultLanguage}
              onChange={(e) => handleSave({ ...profile, defaultLanguage: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600"
            >
              {['English', 'Hindi', 'Bengali', 'Tamil', 'Telugu', 'Marathi'].map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Actions */}
        <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onResetPortfolio}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset ₹10L Paper Portfolio
          </button>

          <button
            type="button"
            onClick={onOpenWelcome}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg"
          >
            <LogOut className="w-3.5 h-3.5" /> Return to Welcome Screen
          </button>
        </div>
      </section>
    </div>
  );
};

'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, User as UserIcon, CreditCard, Bell, Shield, LogOut } from 'lucide-react';
import { createClient } from '@/lib/supabase';
import { User } from '@/lib/types';

export default function SettingsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    async function loadUser() {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) {
        router.push('/login');
        return;
      }

      const { data } = await supabase
        .from('users')
        .select('*')
        .eq('id', authUser.id)
        .single();

      if (data) {
        setUser(data);
        setName(data.name || '');
      }
    }
    loadUser();
  }, [supabase, router]);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);

    await supabase
      .from('users')
      .update({ name })
      .eq('id', user.id);

    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="bg-white border-b px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center gap-4">
          <button 
            onClick={() => router.back()}
            className="w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-bold">Settings</h1>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6">
        {/* Profile Section */}
        <section className="bg-white rounded-2xl p-5 mb-4">
          <div className="flex items-center gap-3 mb-4">
            <UserIcon className="w-5 h-5 text-gray-400" />
            <h2 className="font-bold">Profile</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#FF6B6B] focus:ring-2 focus:ring-[#FF6B6B]/20 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-gray-500"
              />
            </div>

            <button
              onClick={handleSave}
              disabled={saving}
              className="bg-[#FF6B6B] text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-[#e85555] transition disabled:opacity-50"
            >
              {saving ? 'Saving...' : saved ? 'Saved!' : 'Save Changes'}
            </button>
          </div>
        </section>

        {/* Menu Items */}
        <section className="bg-white rounded-2xl overflow-hidden mb-4">
          <MenuItem 
            icon={<CreditCard className="w-5 h-5" />}
            label="Billing"
            sublabel={user?.is_pro ? 'Pro plan' : 'Free plan'}
            onClick={() => router.push('/dashboard/billing')}
          />
          <MenuItem 
            icon={<Bell className="w-5 h-5" />}
            label="Notifications"
            sublabel="Manage alerts"
            onClick={() => {}}
          />
          <MenuItem 
            icon={<Shield className="w-5 h-5" />}
            label="Privacy & Security"
            sublabel="Password, data"
            onClick={() => {}}
          />
        </section>

        {/* Logout */}
        <section className="bg-white rounded-2xl overflow-hidden">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 p-4 text-red-600 hover:bg-red-50 transition"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Log Out</span>
          </button>
        </section>

        {/* App Info */}
        <p className="text-center text-sm text-gray-400 mt-8">
          Money Jars v1.0.0
        </p>
      </main>
    </div>
  );
}

function MenuItem({ 
  icon, 
  label, 
  sublabel, 
  onClick 
}: { 
  icon: React.ReactNode; 
  label: string; 
  sublabel: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 p-4 hover:bg-gray-50 transition border-b last:border-0"
    >
      <div className="text-gray-400">{icon}</div>
      <div className="flex-1 text-left">
        <p className="font-medium">{label}</p>
        <p className="text-sm text-gray-500">{sublabel}</p>
      </div>
      <ArrowLeft className="w-5 h-5 text-gray-300 rotate-180" />
    </button>
  );
}

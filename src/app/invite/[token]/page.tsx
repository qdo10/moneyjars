'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Users, Check, X } from 'lucide-react';
import { createClient } from '@/lib/supabase';
import { Jar } from '@/lib/types';

interface Invite {
  id: string;
  jar_id: string;
  email: string;
  role: string;
  expires_at: string;
  accepted_at: string | null;
  jar?: Jar;
}

export default function InvitePage() {
  const params = useParams();
  const router = useRouter();
  const [invite, setInvite] = useState<Invite | null>(null);
  const [jar, setJar] = useState<Jar | null>(null);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);
  const [error, setError] = useState('');
  const supabase = createClient();

  useEffect(() => {
    async function loadInvite() {
      try {
        // Get invite by token
        const { data: inviteData, error: inviteError } = await supabase
          .from('invites')
          .select('*')
          .eq('token', params.token)
          .single();

        if (inviteError || !inviteData) {
          setError('Invite not found or has expired');
          setLoading(false);
          return;
        }

        // Check if expired
        if (new Date(inviteData.expires_at) < new Date()) {
          setError('This invite has expired');
          setLoading(false);
          return;
        }

        // Check if already accepted
        if (inviteData.accepted_at) {
          setError('This invite has already been used');
          setLoading(false);
          return;
        }

        setInvite(inviteData);

        // Get jar details
        const { data: jarData } = await supabase
          .from('jars')
          .select('*')
          .eq('id', inviteData.jar_id)
          .single();

        if (jarData) {
          setJar(jarData);
        }
      } catch (err) {
        console.error('Error loading invite:', err);
        setError('Failed to load invite');
      } finally {
        setLoading(false);
      }
    }

    loadInvite();
  }, [params.token, supabase]);

  const handleAccept = async () => {
    if (!invite || !jar) return;

    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      // Redirect to signup with return URL
      router.push(`/signup?redirect=/invite/${params.token}`);
      return;
    }

    setAccepting(true);

    try {
      // Add user as jar member
      const { error: memberError } = await supabase
        .from('jar_members')
        .insert({
          jar_id: jar.id,
          user_id: user.id,
          role: invite.role,
          accepted_at: new Date().toISOString(),
        });

      if (memberError) throw memberError;

      // Mark invite as accepted
      await supabase
        .from('invites')
        .update({ accepted_at: new Date().toISOString() })
        .eq('id', invite.id);

      // Redirect to dashboard
      router.push('/dashboard');
    } catch (err) {
      console.error('Error accepting invite:', err);
      setError('Failed to accept invite');
    } finally {
      setAccepting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-[#FF6B6B] border-t-transparent rounded-full" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <X className="w-8 h-8 text-red-600" />
          </div>
          <h1 className="text-xl font-bold mb-2">Oops!</h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => router.push('/')}
            className="text-[#FF6B6B] font-medium hover:underline"
          >
            Go to homepage
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Users className="w-10 h-10 text-purple-600" />
          </div>
          <h1 className="text-2xl font-bold mb-2">You&apos;re invited!</h1>
          <p className="text-gray-600">
            Someone wants to share a Money Jar with you
          </p>
        </div>

        {jar && (
          <div className="bg-white rounded-2xl p-6 shadow-lg mb-6">
            <div className="flex items-center gap-4 mb-4">
              <div 
                className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl"
                style={{ backgroundColor: `${jar.color}20` }}
              >
                {jar.emoji}
              </div>
              <div>
                <h2 className="font-bold text-lg">{jar.name}</h2>
                <p className="text-sm text-gray-500">
                  {invite?.role === 'editor' ? 'Can view & edit' : 'Can view only'}
                </p>
              </div>
            </div>

            <div className="border-t pt-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Current balance</span>
                <span className="font-bold" style={{ color: jar.color }}>
                  ${jar.balance.toFixed(2)}
                </span>
              </div>
              {jar.target_amount && (
                <div className="flex items-center justify-between text-sm mt-2">
                  <span className="text-gray-500">Goal</span>
                  <span className="font-medium">${jar.target_amount.toFixed(0)}</span>
                </div>
              )}
            </div>
          </div>
        )}

        <button
          onClick={handleAccept}
          disabled={accepting}
          className="w-full bg-[#FF6B6B] text-white py-4 rounded-xl font-semibold hover:bg-[#e85555] transition disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {accepting ? (
            'Joining...'
          ) : (
            <>
              <Check className="w-5 h-5" />
              Accept Invite
            </>
          )}
        </button>

        <p className="text-center text-sm text-gray-500 mt-4">
          By accepting, you&apos;ll be able to see and manage this jar together
        </p>
      </div>
    </div>
  );
}

'use client';
import { useState } from 'react';
import { useMutation } from '@apollo/client';
import { CHANGE_PASSWORD } from '@/lib/graphql';
import { Shield, Key, AlertCircle, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useRouter } from 'next/navigation';
import { useCurrentUser } from '@/hooks/useCurrentUser';

export default function ChangePasswordPage() {
  const router = useRouter();
  const { user, refreshUser } = useCurrentUser();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [changePassword, { loading }] = useMutation(CHANGE_PASSWORD, {
    onCompleted: async () => {
      toast.success('Security key updated successfully');
      await refreshUser();
      router.push('/dashboard');
    },
    onError: (err) => toast.error(`Update failed: ${err.message}`),
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    await changePassword({ variables: { newPassword } });
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-6">
      <Card className="max-w-md w-full border-none shadow-premium bg-white rounded-[2.5rem] overflow-hidden">
        <div className="p-8 border-b border-slate-50 text-center">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4">
            <Shield size={32} />
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Security Update Required</h2>
          <p className="text-slate-500 text-sm mt-2 font-medium">
            For your protection, you must establish a new security key before proceeding to the dashboard.
          </p>
        </div>

        <CardContent className="p-8">
          {user?.password_reset_required && (
            <div className="mb-8 p-4 rounded-2xl bg-amber-50 border border-amber-100 flex items-start gap-3">
              <AlertCircle className="text-amber-500 shrink-0" size={18} />
              <p className="text-[11px] font-bold text-amber-700 leading-tight">
                Your account was initialized with a temporal key. Please create a permanent, secure password to activate your session.
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="newPassword" title="Minimum 6 characters recommended" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">New Security Key</Label>
              <div className="relative">
                <Key className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                <Input
                  id="newPassword"
                  type="password"
                  required
                  className="pl-12 h-12 font-bold"
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Confirm Security Key</Label>
              <div className="relative">
                <CheckCircle2 className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                <Input
                  id="confirmPassword"
                  type="password"
                  required
                  className="pl-12 h-12 font-bold"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>

            <Button 
              type="submit" 
              disabled={loading} 
              variant="accent" 
              className="w-full h-12 shadow-xl font-black text-xs uppercase tracking-widest rounded-xl mt-4"
            >
              {loading ? 'Securing Account...' : 'Activate Account'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

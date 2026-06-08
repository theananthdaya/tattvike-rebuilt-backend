import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { GraduationCap, ArrowLeft, Lock } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { markPasswordChanged } from '@/services/profileService';
import { validatePassword } from '@/lib/utils/passwordUtils';

const ChangePasswordPage = () => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isFirstLogin, setIsFirstLogin] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, profile } = useAuth();

  useEffect(() => {
    // Check if user is authenticated
    if (!user) {
      toast.error('Please log in first');
      navigate('/login');
      return;
    }

    // Check if this is first login
    const firstLogin = searchParams.get('firstLogin') === 'true';
    setIsFirstLogin(firstLogin);

    // If first login, check user metadata
    if (firstLogin) {
      const mustChangePassword = user.user_metadata?.must_change_password === true;
      if (!mustChangePassword) {
        // Already changed password, redirect to dashboard
        navigate('/dashboard');
      }
    }
  }, [user, searchParams, navigate]);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate new password
    const passwordValidation = validatePassword(newPassword);
    if (!passwordValidation.valid) {
      toast.error(passwordValidation.error || 'Invalid password');
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    // For regular password change, verify current password
    if (!isFirstLogin) {
      if (!currentPassword) {
        toast.error('Current password is required');
        return;
      }
      
      // Verify current password by attempting to sign in
      const { error: verifyError } = await supabase.auth.signInWithPassword({
        email: user.email || '',
        password: currentPassword,
      });

      if (verifyError) {
        toast.error('Current password is incorrect');
        return;
      }
    }

    setLoading(true);
    try {
      // Update password
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (updateError) {
        toast.error('Password update failed', { description: updateError.message });
        return;
      }

      // If first login, mark password as changed
      if (isFirstLogin) {
        await markPasswordChanged();
        toast.success('Password set successfully', {
          description: 'Your password has been set. You can now access your account.',
        });
      } else {
        toast.success('Password updated successfully', {
          description: 'Your password has been changed.',
        });
      }

      // Redirect to dashboard
      navigate('/dashboard');
    } catch (error) {
      toast.error('Password update failed', {
        description: (error as Error).message,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (isFirstLogin) {
      // For first login, sign out if they cancel
      supabase.auth.signOut();
      navigate('/login');
    } else {
      navigate('/dashboard');
    }
  };

  if (!user) {
    return null; // Will redirect in useEffect
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/10">
      <div className="w-full max-w-md p-4">
        <div className="text-center mb-8">
          <div className="inline-block p-3 rounded-full bg-primary/10 mb-4">
            {isFirstLogin ? (
              <Lock className="h-10 w-10 text-primary" />
            ) : (
              <GraduationCap className="h-10 w-10 text-primary" />
            )}
          </div>
          <h1 className="text-3xl font-bold">AI Tutor</h1>
          <p className="text-muted-foreground">
            {isFirstLogin 
              ? 'Set your password to get started' 
              : 'Change your password'
            }
          </p>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>
              {isFirstLogin ? 'Set Your Password' : 'Change Password'}
            </CardTitle>
            <CardDescription>
              {isFirstLogin
                ? 'Please set a secure password for your account. You will be required to change it on your first login.'
                : 'Enter your current password and choose a new one'
              }
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleChangePassword}>
            <CardContent className="space-y-4">
              {!isFirstLogin && (
                <div className="space-y-2">
                  <Label htmlFor="current-password">Current Password</Label>
                  <Input 
                    id="current-password" 
                    type="password"
                    placeholder="••••••••"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                  />
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="new-password">
                  {isFirstLogin ? 'New Password' : 'New Password'}
                </Label>
                <Input 
                  id="new-password" 
                  type="password"
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={6}
                />
                <p className="text-xs text-muted-foreground">
                  Password must be at least 6 characters long
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm-password">Confirm Password</Label>
                <Input 
                  id="confirm-password" 
                  type="password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={6}
                />
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
              <Button 
                type="submit" 
                className="w-full" 
                disabled={loading || !newPassword || !confirmPassword || newPassword.length < 6 || (!isFirstLogin && !currentPassword)}
              >
                {loading ? 'Updating...' : isFirstLogin ? 'Set Password' : 'Change Password'}
              </Button>
              {!isFirstLogin && (
                <Button 
                  type="button" 
                  variant="ghost" 
                  className="w-full"
                  onClick={handleCancel}
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Cancel
                </Button>
              )}
            </CardFooter>
          </form>
        </Card>
        {isFirstLogin && (
          <p className="text-sm text-muted-foreground text-center mt-4">
            You must set a password before accessing your account.
          </p>
        )}
      </div>
    </div>
  );
};

export default ChangePasswordPage;


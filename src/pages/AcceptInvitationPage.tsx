import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { GraduationCap, ArrowLeft, Mail } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { markPasswordChanged } from '@/services/profileService';
import { validatePassword } from '@/lib/utils/passwordUtils';

const AcceptInvitationPage = () => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isValidLink, setIsValidLink] = useState(false);
  const [isSettingPassword, setIsSettingPassword] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Parse hash fragment (Supabase redirects with tokens in hash)
  const parseHashParams = () => {
    const hash = window.location.hash.substring(1); // Remove #
    const params = new URLSearchParams(hash);
    return {
      access_token: params.get('access_token'),
      refresh_token: params.get('refresh_token'),
      type: params.get('type'),
      error: params.get('error'),
      error_description: params.get('error_description')
    };
  };

  // Check if this is a valid invitation link
  useEffect(() => {
    // Check both query params and hash fragment (Supabase uses hash for redirects)
    const queryParams = {
      access_token: searchParams.get('access_token'),
      refresh_token: searchParams.get('refresh_token'),
      type: searchParams.get('type'),
      error: searchParams.get('error'),
      error_description: searchParams.get('error_description')
    };
    
    const hashParams = parseHashParams();
    
    // Prefer hash params (Supabase redirects use hash), fallback to query params
    const accessToken = hashParams.access_token || queryParams.access_token;
    const refreshToken = hashParams.refresh_token || queryParams.refresh_token;
    const type = hashParams.type || queryParams.type;
    const error = hashParams.error || queryParams.error;
    const errorDescription = hashParams.error_description || queryParams.error_description;
    
    console.log('AcceptInvitationPage - URL params:', {
      accessToken: accessToken ? 'present' : 'missing',
      refreshToken: refreshToken ? 'present' : 'missing',
      type,
      error,
      errorDescription,
      hash: window.location.hash,
      fullUrl: window.location.href
    });
    
    // Check for errors first
    if (error) {
      toast.error('Invitation link invalid', { 
        description: errorDescription || 'Please contact your administrator for a new invitation' 
      });
      navigate('/login');
      return;
    }
    
    // If we have tokens, try to set the session
    if (accessToken && refreshToken && type === 'invite') {
      console.log('Attempting to set session with invitation tokens...');
      supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      }).then(({ data, error }) => {
        if (error) {
          console.error('Session setting error:', error);
          toast.error('Invalid or expired invitation link', { 
            description: 'Please contact your administrator for a new invitation' 
          });
          navigate('/login');
        } else {
          console.log('Session set successfully:', data);
          // Clear hash from URL
          window.history.replaceState(null, '', window.location.pathname);
          setIsValidLink(true);
        }
      });
    } else {
      // Check if we're already authenticated (maybe Supabase handled it automatically)
      supabase.auth.getSession().then(({ data: sessionData, error: sessionError }) => {
        console.log('Current session check:', { sessionData, sessionError });
        
        if (sessionData?.session) {
          // Check if this is an invitation flow by checking user metadata
          const mustChangePassword = sessionData.session.user.user_metadata?.must_change_password === true;
          if (mustChangePassword || type === 'invite') {
            console.log('User is already authenticated for invitation');
            // Clear hash from URL
            window.history.replaceState(null, '', window.location.pathname);
            setIsValidLink(true);
          } else {
            // Already logged in but not an invitation, redirect to dashboard
            navigate('/dashboard');
          }
        } else {
          console.log('Invalid invitation link - missing required parameters or not authenticated');
          toast.error('Invalid invitation link', { 
            description: 'Please use the link from your invitation email' 
          });
          navigate('/login');
        }
      });
    }
  }, [searchParams, navigate]);

  const handleSetPassword = async (e: React.FormEvent) => {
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
    
    setIsSettingPassword(true);
    setLoading(true);
    
    try {
      // Update password
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword
      });
      
      if (updateError) {
        toast.error('Password setup failed', { description: updateError.message });
        return;
      }

      // Mark password as changed (clear must_change_password flag)
      await markPasswordChanged();
      
      toast.success('Password set successfully', {
        description: 'Welcome! Your account is now ready to use.',
      });
      
      // Redirect to dashboard
      navigate('/dashboard');
    } catch (error) {
      toast.error('Password setup failed', {
        description: (error as Error).message,
      });
    } finally {
      setLoading(false);
      setIsSettingPassword(false);
    }
  };

  const handleCancel = () => {
    supabase.auth.signOut();
    navigate('/login');
  };

  if (!isValidLink) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/10">
        <div className="w-full max-w-md p-4">
          <div className="text-center">
            <div className="inline-block p-3 rounded-full bg-primary/10 mb-4">
              <Mail className="h-10 w-10 text-primary" />
            </div>
            <h1 className="text-3xl font-bold mb-2">AI Tutor</h1>
            <p className="text-muted-foreground">Validating invitation link...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/10">
      <div className="w-full max-w-md p-4">
        <div className="text-center mb-8">
          <div className="inline-block p-3 rounded-full bg-primary/10 mb-4">
            <Mail className="h-10 w-10 text-primary" />
          </div>
          <h1 className="text-3xl font-bold">AI Tutor</h1>
          <p className="text-muted-foreground">Welcome! Set your password to get started</p>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Set Your Password</CardTitle>
            <CardDescription>
              You've been invited to join AI Tutor. Please set a secure password for your account.
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSetPassword}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="new-password">New Password</Label>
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
                disabled={loading || !newPassword || !confirmPassword || newPassword.length < 6}
              >
                {loading ? 'Setting Password...' : 'Set Password & Continue'}
              </Button>
              <Button 
                type="button" 
                variant="ghost" 
                className="w-full"
                onClick={handleCancel}
                disabled={loading}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Cancel
              </Button>
            </CardFooter>
          </form>
        </Card>
        <p className="text-sm text-muted-foreground text-center mt-4">
          You must set a password to access your account.
        </p>
      </div>
    </div>
  );
};

export default AcceptInvitationPage;


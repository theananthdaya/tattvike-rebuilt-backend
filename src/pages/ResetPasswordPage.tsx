import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { GraduationCap, ArrowLeft } from 'lucide-react';
import { supabase } from '@/lib/supabase';

const ResetPasswordPage = () => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isValidLink, setIsValidLink] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Check if this is a valid password reset link
  useEffect(() => {
    const accessToken = searchParams.get('access_token');
    const refreshToken = searchParams.get('refresh_token');
    const type = searchParams.get('type');
    const error = searchParams.get('error');
    const errorDescription = searchParams.get('error_description');
    
    console.log('ResetPasswordPage - URL params:', {
      accessToken: accessToken ? 'present' : 'missing',
      refreshToken: refreshToken ? 'present' : 'missing',
      type,
      error,
      errorDescription,
      fullUrl: window.location.href
    });
    
    // Check for errors first
    if (error) {
      toast.error('Password reset failed', { 
        description: errorDescription || 'Please try requesting a new password reset email' 
      });
      navigate('/login');
      return;
    }
    
    // If we have tokens, try to set the session
    if (accessToken && refreshToken && type === 'recovery') {
      console.log('Attempting to set session with tokens...');
      supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      }).then(({ data, error }) => {
        if (error) {
          console.error('Session setting error:', error);
          toast.error('Invalid or expired reset link', { 
            description: 'Please request a new password reset email' 
          });
          navigate('/login');
        } else {
          console.log('Session set successfully:', data);
          setIsValidLink(true);
        }
      });
    } else {
      // Check if we're already authenticated (maybe Supabase handled it automatically)
      supabase.auth.getSession().then(({ data: sessionData, error: sessionError }) => {
        console.log('Current session check:', { sessionData, sessionError });
        
        if (sessionData?.session && type === 'recovery') {
          console.log('User is already authenticated for recovery');
          setIsValidLink(true);
        } else {
          console.log('Invalid reset link - missing required parameters or not authenticated');
          toast.error('Invalid reset link', { 
            description: 'Please use the link from your email' 
          });
          navigate('/login');
        }
      });
    }
  }, [searchParams, navigate]);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }
    
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      });
      
      if (error) {
        toast.error('Password update failed', { description: error.message });
      } else {
        toast.success('Password updated successfully', {
          description: 'You can now sign in with your new password',
        });
        // Sign out the user and redirect to login
        await supabase.auth.signOut();
        navigate('/login');
      }
    } catch (error) {
      toast.error('Password update failed', {
        description: (error as Error).message,
      });
    } finally {
      setLoading(false);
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
              <GraduationCap className="h-10 w-10 text-primary" />
            </div>
            <h1 className="text-3xl font-bold mb-2">AI Tutor</h1>
            <p className="text-muted-foreground">Validating reset link...</p>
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
            <GraduationCap className="h-10 w-10 text-primary" />
          </div>
          <h1 className="text-3xl font-bold">AI Tutor</h1>
          <p className="text-muted-foreground">Your personalized learning companion</p>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Set New Password</CardTitle>
            <CardDescription>
              Enter your new password below
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleUpdatePassword}>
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
                {loading ? 'Updating...' : 'Update Password'}
              </Button>
              <Button 
                type="button" 
                variant="ghost" 
                className="w-full"
                onClick={handleCancel}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Cancel
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default ResetPasswordPage; 
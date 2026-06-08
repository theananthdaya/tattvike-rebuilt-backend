import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const navigate = useNavigate();
  const { profile } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        toast.error('Login failed', { description: error.message });
      } else {
        // Check if user needs to change password (first login)
        const mustChangePassword = data.user?.user_metadata?.must_change_password === true;
        if (mustChangePassword) {
          // Redirect to password change page
          navigate('/change-password?firstLogin=true');
        } else {
          // Set flag to indicate fresh login (for conversational UI overlay)
          sessionStorage.setItem('justLoggedIn', 'true');
          toast.success('Welcome back!');
        }
      }
    } catch (error) {
      toast.error('Login failed', {
        description: (error as Error).message,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error('Please enter your email address');
      return;
    }
    
    setResetLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password?type=recovery`,
      });
      
      if (error) {
        toast.error('Password reset failed', { description: error.message });
      } else {
        toast.success('Password reset email sent', {
          description: 'Check your email for password reset instructions',
        });
        setShowForgotPassword(false);
        setEmail('');
      }
    } catch (error) {
      toast.error('Password reset failed', {
        description: (error as Error).message,
      });
    } finally {
      setResetLoading(false);
    }
  };

  useEffect(() => {
    if (profile) {
      // Redirect to dashboard which will handle role-based routing
      navigate('/dashboard');
    }
  }, [profile, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/10">
      <div className="w-full max-w-md p-4">
        <div className="text-center mb-8">
          <img
            src="/tattvik-logo.png"
            alt="Tattvik AI"
            className="h-28 w-28 mx-auto mb-4 object-contain"
          />
          <p className="text-xl font-medium">Your Personal AI Tutor</p>
          
        </div>
        <Card>
          <CardHeader>
            <CardTitle>
              {showForgotPassword ? 'Reset Password' : 'Log In'}
            </CardTitle>
            <CardDescription>
              {showForgotPassword 
                ? 'Enter your email to receive password reset instructions'
                : 'Enter your credentials to access your account'
              }
            </CardDescription>
          </CardHeader>
          
          {showForgotPassword ? (
            // Forgot Password Form
            <form onSubmit={handleForgotPassword}>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="reset-email">Email</Label>
                  <Input 
                    id="reset-email" 
                    type="email"
                    placeholder="your.email@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-4">
                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={resetLoading || !email}
                >
                  {resetLoading ? 'Sending...' : 'Send Reset Email'}
                </Button>
                <Button 
                  type="button" 
                  variant="ghost" 
                  className="w-full"
                  onClick={() => {
                    setShowForgotPassword(false);
                    setEmail('');
                  }}
                >
                  Back to Login
                </Button>
              </CardFooter>
            </form>
          ) : (
            // Login Form
            <form onSubmit={handleSubmit}>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input 
                    id="email" 
                    type="email"
                    placeholder="your.email@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input 
                    id="password" 
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-4">
                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={loading || !email || password.length < 6}
                >
                  {loading ? 'Signing in...' : 'Sign In'}
                </Button>
                <Button 
                  type="button" 
                  variant="link" 
                  className="w-full text-sm"
                  onClick={() => setShowForgotPassword(true)}
                >
                  Forgot your password?
                </Button>
                <p className="text-center text-sm text-muted-foreground mt-2">
                  Don&apos;t have an account?{' '}
                  <Button type="button" variant="link" className="p-0 h-auto font-medium" onClick={() => navigate('/register')}>
                    Sign up
                  </Button>
                </p>
              </CardFooter>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
};

export default LoginPage;

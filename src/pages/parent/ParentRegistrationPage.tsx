import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';

export const PENDING_PARENT_REGISTRATION_KEY = 'pendingParentRegistration';

export default function ParentRegistrationPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }

    const trimmedFirst = firstName.trim();
    const trimmedLast = lastName.trim();
    if (!trimmedFirst || !trimmedLast) {
      toast.error('First name and last name are required');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        first_name: trimmedFirst,
        last_name: trimmedLast,
      };
      sessionStorage.setItem(PENDING_PARENT_REGISTRATION_KEY, JSON.stringify(payload));

      const redirectTo = `${window.location.origin}/complete-registration`;

      const { error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            ...payload,
            role: 'parent',
            signupType: 'parent',
          },
          emailRedirectTo: redirectTo,
        },
      });

      if (error) {
        throw error;
      }

      toast.success('Check your email', {
        description: 'Click the link to confirm your email and complete parent registration.',
      });
      navigate('/login', { replace: true });
    } catch (err) {
      toast.error('Sign up failed', { description: (err as Error).message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/10 px-4 py-6 sm:py-8">
      <div className="w-full max-w-md">
        <header className="text-center mb-6 sm:mb-8">
          <img
            src="/tattvik-logo.png"
            alt="Tattvik AI"
            className="h-20 w-20 sm:h-28 sm:w-28 mx-auto mb-3 sm:mb-4 object-contain"
          />
          <p className="text-lg sm:text-xl font-medium text-foreground">Create your parent account</p>
        </header>
        <Card className="shadow-sm">
          <CardHeader className="space-y-1.5 pb-4">
            <CardTitle className="text-xl">Parent registration</CardTitle>
            <CardDescription>Monitor your child&apos;s learning and chat activity.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-0">
            <form id="parent-reg-form" onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div className="space-y-2">
                  <Label htmlFor="parent-first-name">First name</Label>
                  <Input
                    id="parent-first-name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="First name"
                    required
                    className="h-10"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="parent-last-name">Last name</Label>
                  <Input
                    id="parent-last-name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Last name"
                    required
                    className="h-10"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="parent-email">Email</Label>
                <Input
                  id="parent-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  required
                  className="h-10"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="parent-password">Password</Label>
                <Input
                  id="parent-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 8 characters"
                  required
                  minLength={8}
                  className="h-10"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="parent-confirm-password">Confirm password</Label>
                <Input
                  id="parent-confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm password"
                  required
                  className="h-10"
                />
              </div>
            </form>
          </CardContent>
          <CardFooter className="flex flex-col gap-3 pt-0">
            <Button
              type="submit"
              form="parent-reg-form"
              className="w-full"
              disabled={submitting}
            >
              {submitting ? 'Creating account...' : 'Create parent account'}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}


import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { useRegistrationOptions } from '@/hooks/useRegistration';

const PENDING_REGISTRATION_KEY = 'pendingStudentRegistration';

const B2C_DESCRIPTION = 'Use Tattvik on your own. No school approval needed.';
const B2B2C_DESCRIPTION = 'Your school is on Tattvik. You may need admin approval.';

export default function StudentRegistrationPage() {
  const navigate = useNavigate();
  const { data: options, isLoading: optionsLoading, error: optionsError } = useRegistrationOptions();
  const [signupType, setSignupType] = useState<'b2c' | 'b2b2c' | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [grade, setGrade] = useState<number | ''>('');
  const [boardId, setBoardId] = useState('');
  const [schoolId, setSchoolId] = useState('');
  const [schoolDisplayName, setSchoolDisplayName] = useState('');
  const [schoolDisplayAddress, setSchoolDisplayAddress] = useState('');
  const [schoolOption, setSchoolOption] = useState<'dropdown' | 'others'>('dropdown');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (optionsError) {
      toast.error('Failed to load options', { description: (optionsError as Error).message });
    }
  }, [optionsError]);

  const rawGradesB2C = boardId ? options?.tattvikSchoolsByBoard?.[boardId]?.grades : undefined;
  const gradesB2C = Array.isArray(rawGradesB2C) ? rawGradesB2C : [];
  const rawGradesB2B2C = schoolId ? options?.schoolsWithGrades?.[schoolId] : undefined;
  const gradesB2B2C = Array.isArray(rawGradesB2B2C) ? rawGradesB2B2C : [];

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
    if (!signupType) return;
    if (signupType === 'b2c' && !boardId) {
      toast.error('Please select a board');
      return;
    }
    if (signupType === 'b2b2c' && !schoolId) {
      toast.error('Please select your school');
      return;
    }
    if (grade === '' || grade < 1 || grade > 12) {
      toast.error('Please select a grade');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        signupType,
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        grade: Number(grade),
        ...(signupType === 'b2c' && {
          board_id: boardId,
          school_display_name: schoolOption === 'others' ? schoolDisplayName.trim() || undefined : undefined,
          school_display_address: schoolOption === 'others' ? schoolDisplayAddress.trim() || undefined : undefined
        }),
        ...(signupType === 'b2b2c' && { school_id: schoolId })
      };
      sessionStorage.setItem(PENDING_REGISTRATION_KEY, JSON.stringify(payload));

      const redirectTo = `${window.location.origin}/complete-registration`;
      // Store full payload in user_metadata so it survives the email confirmation link (which often opens in a new tab where sessionStorage is empty).
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/c667bb2a-2a7c-4048-8704-3bca08125ab9', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'StudentRegistrationPage.tsx:beforeSignUp', message: 'signUp attempt', data: { hasEmail: !!email.trim() }, timestamp: Date.now(), sessionId: 'debug-session', hypothesisId: 'H1,H2,H5' }) }).catch(() => {});
      // #endregion
      const result = await supabase.auth.signUp(
        { email: email.trim(), password, options: { data: { ...payload }, emailRedirectTo: redirectTo } }
      );
      const { error, data } = result;
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/c667bb2a-2a7c-4048-8704-3bca08125ab9', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'StudentRegistrationPage.tsx:afterSignUp', message: 'signUp response', data: { hasError: !!error, errorCode: error?.code, errorMessage: error?.message, userId: data?.user?.id ?? null, identitiesLength: data?.user?.identities?.length ?? null }, timestamp: Date.now(), sessionId: 'debug-session', hypothesisId: 'H1,H2,H4,H5' }) }).catch(() => {});
      // #endregion
      if (error) throw error;
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/c667bb2a-2a7c-4048-8704-3bca08125ab9', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'StudentRegistrationPage.tsx:branch', message: 'no error branch', data: { identitiesLength: data?.user?.identities?.length ?? null }, timestamp: Date.now(), sessionId: 'debug-session', hypothesisId: 'H1,H3,H5' }) }).catch(() => {});
      // #endregion
      if ((data?.user?.identities?.length ?? 0) === 0) {
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/c667bb2a-2a7c-4048-8704-3bca08125ab9', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'StudentRegistrationPage.tsx:alreadyRegistered', message: 'identities empty, showing already registered', data: {}, timestamp: Date.now(), sessionId: 'debug-session', runId: 'post-fix', hypothesisId: 'H1' }) }).catch(() => {});
        // #endregion
        toast.error('This email is already registered', { description: 'Try signing in or use a different email.' });
        setSubmitting(false);
        return;
      }
      toast.success('Check your email', { description: 'Click the link to confirm your email and complete registration.' });
      navigate('/login', { replace: true });
    } catch (err) {
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/c667bb2a-2a7c-4048-8704-3bca08125ab9', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'StudentRegistrationPage.tsx:catch', message: 'signUp threw', data: { message: (err as Error)?.message }, timestamp: Date.now(), sessionId: 'debug-session', hypothesisId: 'H3' }) }).catch(() => {});
      // #endregion
      toast.error('Sign up failed', { description: (err as Error).message });
    } finally {
      setSubmitting(false);
    }
  };

  if (optionsLoading || !options) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/10 p-4">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center space-y-3">
            <Skeleton className="h-24 w-24 rounded-lg mx-auto" />
            <Skeleton className="h-5 w-40 mx-auto" />
          </div>
          <Card>
            <CardHeader className="space-y-2">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </CardHeader>
            <CardContent className="space-y-3">
              <Skeleton className="h-12 w-full rounded-md" />
              <Skeleton className="h-12 w-full rounded-md" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/10 px-4 py-6 sm:py-8">
      <div className="w-full max-w-md">
        <header className="text-center mb-6 sm:mb-8">
          <img
            src="/tattvik-logo.png"
            alt="Tattvik AI"
            className="h-20 w-20 sm:h-28 sm:w-28 mx-auto mb-3 sm:mb-4 object-contain"
          />
          <p className="text-lg sm:text-xl font-medium text-foreground">Create your account</p>
        </header>
        <Card className="shadow-sm">
          <CardHeader className="space-y-1.5 pb-4">
            <CardTitle className="text-xl">Student registration</CardTitle>
            <CardDescription>How are you joining?</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-0">
            {signupType === null ? (
              <div className="grid gap-2 sm:gap-3">
                <div
                  role="button"
                  tabIndex={0}
                  className="inline-flex h-auto min-h-11 items-center justify-between gap-2 rounded-lg border border-input bg-background px-4 py-3 text-left text-sm font-medium ring-offset-background transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 cursor-pointer"
                  onClick={() => setSignupType('b2c')}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSignupType('b2c'); } }}
                >
                  <span className="font-medium truncate">Personal use / trial</span>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        className="shrink-0 rounded-full p-1 text-muted-foreground hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        onClick={(e) => e.stopPropagation()}
                        aria-label="More info"
                      >
                        <Info className="h-4 w-4" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="max-w-[240px] sm:max-w-[280px]">
                      {B2C_DESCRIPTION}
                    </TooltipContent>
                  </Tooltip>
                </div>
                <div
                  role="button"
                  tabIndex={0}
                  className="inline-flex h-auto min-h-11 items-center justify-between gap-2 rounded-lg border border-input bg-background px-4 py-3 text-left text-sm font-medium ring-offset-background transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 cursor-pointer"
                  onClick={() => setSignupType('b2b2c')}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSignupType('b2b2c'); } }}
                >
                  <span className="font-medium truncate">My school uses Tattvik</span>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        className="shrink-0 rounded-full p-1 text-muted-foreground hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        onClick={(e) => e.stopPropagation()}
                        aria-label="More info"
                      >
                        <Info className="h-4 w-4" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="max-w-[240px] sm:max-w-[280px]">
                      {B2B2C_DESCRIPTION}
                    </TooltipContent>
                  </Tooltip>
                </div>
              </div>
            ) : (
              <form id="reg-form" onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="reg-first-name">First name</Label>
                    <Input id="reg-first-name" value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="First name" required className="h-10" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reg-last-name">Last name</Label>
                    <Input id="reg-last-name" value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Last name" required className="h-10" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reg-email">Email</Label>
                  <Input id="reg-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your@email.com" required className="h-10" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reg-password">Password</Label>
                  <Input id="reg-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min 8 characters" required minLength={8} className="h-10" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reg-confirm-password">Confirm password</Label>
                  <Input id="reg-confirm-password" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm password" required className="h-10" />
                </div>

                {signupType === 'b2c' && (
                  <>
                    <div className="space-y-2">
                      <Label>Board</Label>
                      <Select value={boardId} onValueChange={(v) => { setBoardId(v); setGrade(''); }}>
                        <SelectTrigger className="h-10"><SelectValue placeholder="Select board" /></SelectTrigger>
                        <SelectContent>
                          {(options.boards ?? []).map((b) => (
                            <SelectItem key={b.id} value={b.id}>{b.title}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Grade</Label>
                      <Select value={grade === '' ? '' : String(grade)} onValueChange={(v) => setGrade(v ? Number(v) : '')} disabled={!boardId}>
                        <SelectTrigger className="h-10"><SelectValue placeholder="Select grade" /></SelectTrigger>
                        <SelectContent>
                          {gradesB2C.map((g) => (
                            <SelectItem key={g} value={String(g)}>Grade {g}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Your school (optional)</Label>
                      <div className="flex gap-2 flex-wrap">
                        <Button type="button" variant={schoolOption === 'dropdown' ? 'default' : 'outline'} size="sm" onClick={() => setSchoolOption('dropdown')}>From list</Button>
                        <Button type="button" variant={schoolOption === 'others' ? 'default' : 'outline'} size="sm" onClick={() => setSchoolOption('others')}>Others</Button>
                      </div>
                      {schoolOption === 'dropdown' && (
                        <Select value={schoolId} onValueChange={setSchoolId}>
                          <SelectTrigger className="h-10"><SelectValue placeholder="Select school" /></SelectTrigger>
                          <SelectContent>
                            {(options.schools ?? []).map((s) => (
                              <SelectItem key={s.id} value={s.id}>{s.title}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                      {schoolOption === 'others' && (
                        <div className="space-y-2">
                          <Input value={schoolDisplayName} onChange={(e) => setSchoolDisplayName(e.target.value)} placeholder="School name" className="h-10" />
                          <Input value={schoolDisplayAddress} onChange={(e) => setSchoolDisplayAddress(e.target.value)} placeholder="School address" className="h-10" />
                        </div>
                      )}
                    </div>
                  </>
                )}

                {signupType === 'b2b2c' && (
                  <>
                    <div className="space-y-2">
                      <Label>Your school</Label>
                      <Select value={schoolId} onValueChange={(v) => { setSchoolId(v); setGrade(''); }}>
                        <SelectTrigger className="h-10"><SelectValue placeholder="Select school" /></SelectTrigger>
                        <SelectContent>
                          {(options.schools ?? []).map((s) => (
                            <SelectItem key={s.id} value={s.id}>{s.title}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Grade</Label>
                      <Select value={grade === '' ? '' : String(grade)} onValueChange={(v) => setGrade(v ? Number(v) : '')} disabled={!schoolId}>
                        <SelectTrigger className="h-10"><SelectValue placeholder="Select grade" /></SelectTrigger>
                        <SelectContent>
                          {gradesB2B2C.map((g) => (
                            <SelectItem key={g} value={String(g)}>Grade {g}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </>
                )}
              </form>
            )}
          </CardContent>
          {signupType !== null && (
            <CardFooter className="flex flex-col gap-3 pt-0">
              <Button form="reg-form" type="submit" className="w-full h-10" disabled={submitting}>
                {submitting ? 'Creating account...' : 'Create account'}
              </Button>
              <Button type="button" variant="ghost" className="w-full h-10" onClick={() => { setSignupType(null); setGrade(''); setBoardId(''); setSchoolId(''); }}>
                Back
              </Button>
            </CardFooter>
          )}
        </Card>
        <p className="text-center text-sm text-muted-foreground mt-4 sm:mt-6">
          Already have an account?{' '}
          <Button type="button" variant="link" className="p-0 h-auto font-medium" onClick={() => navigate('/login')}>
            Log in
          </Button>
        </p>
      </div>
    </div>
  );
}

export { PENDING_REGISTRATION_KEY };

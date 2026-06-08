import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertTriangle, ArrowLeft, LogOut, Home } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

interface UnauthorizedPageProps {
  allowedRoles: string[];
  currentRole?: string;
}

export function UnauthorizedPage({ allowedRoles, currentRole }: UnauthorizedPageProps) {
  const navigate = useNavigate();
  const { signOut } = useAuth();

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  const handleGoHome = () => {
    // Navigate to role-appropriate dashboard
    if (currentRole === 'platform_teacher') {
      navigate('/platform-teacher');
    } else if (currentRole === 'school_teacher') {
      navigate('/teacher');
    } else if (currentRole === 'student') {
      navigate('/');
    } else {
      navigate('/dashboard');
    }
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
            <AlertTriangle className="h-6 w-6 text-red-600" />
          </div>
          <CardTitle className="text-xl">Access Denied</CardTitle>
          <CardDescription>
            This page is not available for your role
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-sm text-gray-600 space-y-2">
            <p>
              <strong>Required roles:</strong> {allowedRoles.join(', ')}
            </p>
            {currentRole && (
              <p>
                <strong>Your role:</strong> {currentRole}
              </p>
            )}
          </div>
          
          <div className="flex flex-col space-y-2">
            <Button onClick={handleGoHome} className="w-full">
              <Home className="h-4 w-4 mr-2" />
              Go to My Dashboard
            </Button>
            
            <Button variant="outline" onClick={handleGoBack} className="w-full">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Go Back
            </Button>
            
            <Button variant="outline" onClick={handleLogout} className="w-full">
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 
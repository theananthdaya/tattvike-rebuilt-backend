import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { NavigationGuard } from '@/components/auth/NavigationGuard';
import { useUnauthorizedNavigation } from '@/hooks/useUnauthorizedNavigation';
import { toast } from 'sonner';

export function UnauthorizedExamplePage() {
  const [showInlineExample, setShowInlineExample] = useState(false);
  const { handleUnauthorizedAction } = useUnauthorizedNavigation();

  const handleStudentOnlyAction = () => {
    handleUnauthorizedAction('View student progress', ['student']);
  };

  const handleTeacherOnlyAction = () => {
    handleUnauthorizedAction('Manage exam topics', ['school_teacher']);
  };

  const handleAdminOnlyAction = () => {
    handleUnauthorizedAction('System administration', ['platform_admin', 'school_admin']);
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Role-Based Access Examples</h1>
        <p className="text-gray-600 mt-2">Examples of how role-based access is handled</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Toast Notifications Example */}
        <Card>
          <CardHeader>
            <CardTitle>Toast Notifications</CardTitle>
            <CardDescription>
              Role-restricted actions show toast notifications
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button onClick={handleStudentOnlyAction} variant="outline" className="w-full">
              Try Student-Only Action
            </Button>
            <Button onClick={handleTeacherOnlyAction} variant="outline" className="w-full">
              Try Teacher-Only Action
            </Button>
            <Button onClick={handleAdminOnlyAction} variant="outline" className="w-full">
              Try Admin-Only Action
            </Button>
          </CardContent>
        </Card>

        {/* Inline Messages Example */}
        <Card>
          <CardHeader>
            <CardTitle>Inline Messages</CardTitle>
            <CardDescription>
              Role-restricted content shows inline messages
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button 
              onClick={() => setShowInlineExample(!showInlineExample)} 
              className="w-full"
            >
              {showInlineExample ? 'Hide' : 'Show'} Inline Example
            </Button>
            
            {showInlineExample && (
              <div className="space-y-4">
                <NavigationGuard allowedRoles={['student']} showInline>
                  <Card className="border-green-200 bg-green-50">
                    <CardContent className="p-4">
                      <p className="text-green-800">This content is only visible to students</p>
                    </CardContent>
                  </Card>
                </NavigationGuard>

                <NavigationGuard allowedRoles={['school_teacher']} showInline>
                  <Card className="border-blue-200 bg-blue-50">
                    <CardContent className="p-4">
                      <p className="text-blue-800">This content is only visible to teachers</p>
                    </CardContent>
                  </Card>
                </NavigationGuard>

                <NavigationGuard allowedRoles={['platform_admin']} showInline>
                  <Card className="border-purple-200 bg-purple-50">
                    <CardContent className="p-4">
                      <p className="text-purple-800">This content is only visible to admins</p>
                    </CardContent>
                  </Card>
                </NavigationGuard>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Manual Toast Example */}
      <Card>
        <CardHeader>
          <CardTitle>Manual Toast Examples</CardTitle>
          <CardDescription>
            You can also show manual toast notifications
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button 
              onClick={() => toast.error('Access Denied', { description: 'You need student role for this action' })}
              variant="outline"
            >
              Show Error Toast
            </Button>
            <Button 
              onClick={() => toast.warning('Warning', { description: 'This action requires confirmation' })}
              variant="outline"
            >
              Show Warning Toast
            </Button>
            <Button 
              onClick={() => toast.info('Information', { description: 'This is an informational message' })}
              variant="outline"
            >
              Show Info Toast
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 
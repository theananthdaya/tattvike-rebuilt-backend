import React from 'react';
import { SchoolAdminLayout } from '@/components/layout/RoleBasedLayouts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, GraduationCap, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useSchoolUserManagement } from '@/hooks/useSchoolUserManagement';
import { useSchoolSummary } from '@/hooks/useSchoolManagement';

export default function SchoolAdminDashboard() {
  const navigate = useNavigate();
  const { profile, loading } = useAuth();
  const schoolId = profile?.school_id;

  // Use hook for school user management (React Query pattern)
  const { teachers, students } = useSchoolUserManagement(schoolId);
  const { schoolSummary } = useSchoolSummary(schoolId || '');

  if (loading || !profile) {
    return (
      <SchoolAdminLayout>
        <div className="min-h-screen flex items-center justify-center">
          <Card>
            <CardContent className="pt-6">
              <p className="text-muted-foreground">Loading...</p>
            </CardContent>
          </Card>
        </div>
      </SchoolAdminLayout>
    );
  }

  if (!schoolId) {
    return (
      <SchoolAdminLayout>
        <div className="min-h-screen flex items-center justify-center">
          <Card>
            <CardContent className="pt-6">
              <p className="text-muted-foreground">
                School information not found. Please contact support.
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                Profile ID: {profile.id}, Role: {profile.role}, School ID: {schoolId || 'null'}
              </p>
            </CardContent>
          </Card>
        </div>
      </SchoolAdminLayout>
    );
  }

  const dashboardItems = [
    {
      title: 'User Management',
      description: 'Manage school teachers and students',
      icon: Users,
      path: '/school-admin/users',
      color: 'text-blue-600',
      count: teachers.length + students.length
    },
    {
      title: 'Academic Calendar',
      description: 'Override and customize your school academic calendar',
      icon: Calendar,
      path: '/school-admin/calendar',
      color: 'text-indigo-600'
    }
  ];

  return (
    <SchoolAdminLayout>
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-4xl font-bold">School Administration</h1>
          <p className="mt-2 text-muted-foreground">
            Manage your school's teachers and students
          </p>
        </div>
        {schoolSummary?.logoUrl && (
          <img
            src={schoolSummary.logoUrl}
            alt={schoolSummary.title || 'School'}
            className="h-16 w-16 object-contain flex-shrink-0"
          />
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid gap-6 md:grid-cols-3 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">Total Teachers</p>
                <p className="text-2xl font-bold">{teachers.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-muted-foreground">Total Students</p>
                <p className="text-2xl font-bold">{students.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm text-muted-foreground">Total Users</p>
                <p className="text-2xl font-bold">{teachers.length + students.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Dashboard Items */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {dashboardItems.map((item) => {
          const Icon = item.icon;
          return (
            <Card 
              key={item.path} 
              className="hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => navigate(item.path)}
            >
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg bg-gray-100 ${item.color}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <CardTitle className="text-lg">{item.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  {item.description}
                </p>
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(item.path);
                  }}
                >
                  Manage
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </SchoolAdminLayout>
  );
}


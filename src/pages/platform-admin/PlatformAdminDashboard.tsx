import React from 'react';
import { PlatformAdminLayout } from '@/components/layout/RoleBasedLayouts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Building2, Users, School, BookOpen, Globe, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function PlatformAdminDashboard() {
  const navigate = useNavigate();

  const dashboardItems = [
    {
      title: 'Board Management',
      description: 'Configure educational boards, grades, and subjects',
      icon: Building2,
      path: '/platform-admin/boards',
      color: 'text-blue-600'
    },
    {
      title: 'Subject Management',
      description: 'Manage subjects for each board and grade',
      icon: BookOpen,
      path: '/platform-admin/subjects',
      color: 'text-green-600'
    },
    {
      title: 'School Onboarding',
      description: 'Enroll new schools and configure their settings',
      icon: School,
      path: '/platform-admin/schools',
      color: 'text-purple-600'
    },
    {
      title: 'Platform Teachers',
      description: 'Manage platform teachers and their subjects',
      icon: Users,
      path: '/platform-admin/platform-teachers',
      color: 'text-orange-600'
    },
    {
      title: 'Language Settings',
      description: 'Configure supported languages and AI responses',
      icon: Globe,
      path: '/platform-admin/languages',
      color: 'text-red-600'
    },
    {
      title: 'Academic Calendar',
      description: 'Set up academic calendar templates for boards',
      icon: Calendar,
      path: '/platform-admin/calendar',
      color: 'text-indigo-600'
    },
    {
      title: 'Group Management',
      description: 'Manage groups and organizations that own schools',
      icon: Building2,
      path: '/platform-admin/groups',
      color: 'text-teal-600'
    }
  ];

  return (
    <PlatformAdminLayout>
      <div className="mb-8">
        <h1 className="text-4xl font-bold">Platform Administration</h1>
        <p className="mt-2 text-muted-foreground">
          Manage the platform configuration, boards, schools, and expert teachers
        </p>
      </div>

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

      <div className="mt-12">
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              <Button 
                variant="outline"
                onClick={() => navigate('/platform-admin/boards')}
              >
                <Building2 className="h-4 w-4 mr-2" />
                Add New Board
              </Button>
              <Button 
                variant="outline"
                onClick={() => navigate('/platform-admin/schools')}
              >
                <School className="h-4 w-4 mr-2" />
                Onboard New School
              </Button>
              <Button 
                variant="outline"
                onClick={() => navigate('/platform-admin/expert-teachers')}
              >
                <Users className="h-4 w-4 mr-2" />
                Add Expert Teacher
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </PlatformAdminLayout>
  );
}

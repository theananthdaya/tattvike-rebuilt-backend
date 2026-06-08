import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { UIPlatformTeacherStats } from '@/lib/types/uiModels';
import { Users, BookOpen, UserCheck, TrendingUp } from 'lucide-react';

interface PlatformTeacherStatsProps {
  stats: UIPlatformTeacherStats;
  isLoading?: boolean;
}

export function PlatformTeacherStats({ stats, isLoading }: PlatformTeacherStatsProps) {
  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="h-4 w-20 bg-muted animate-pulse rounded" />
              <div className="h-4 w-4 bg-muted animate-pulse rounded" />
            </CardHeader>
            <CardContent>
              <div className="h-8 w-16 bg-muted animate-pulse rounded mb-2" />
              <div className="h-3 w-24 bg-muted animate-pulse rounded" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const statsCards = [
    {
      title: 'Total Teachers',
      value: stats.totalTeachers,
      subtitle: `${stats.activeTeachers} active`,
      icon: Users,
      color: 'text-blue-600'
    },
    {
      title: 'Active Teachers',
      value: stats.activeTeachers,
      subtitle: `${stats.totalTeachers - stats.activeTeachers} inactive`,
      icon: UserCheck,
      color: 'text-green-600'
    },
    {
      title: 'Subject Assignments',
      value: stats.totalSubjectAssignments,
      subtitle: `${stats.averageSubjectsPerTeacher.toFixed(1)} avg per teacher`,
      icon: BookOpen,
      color: 'text-purple-600'
    },
    {
      title: 'Unassigned Subjects',
      value: stats.unassignedSubjects,
      subtitle: 'Available for assignment',
      icon: TrendingUp,
      color: 'text-orange-600'
    }
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {statsCards.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <Icon className={`h-4 w-4 text-muted-foreground ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">
                {stat.subtitle}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

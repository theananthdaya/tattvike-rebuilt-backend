import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { getSubjectPracticeConfiguration, getPracticeConfigurationById } from '@/services/subjectContentManagementService';
import { UIPracticeConfiguration } from '@/lib/types/uiModels';
import { Settings, AlertCircle, Info } from 'lucide-react';

interface PracticeConfigurationDisplayProps {
  practiceConfigurationId: string | null | undefined; // Subject's practice configuration ID
  subjectId?: string; // Optional: subject ID (if provided, uses service method)
  subjectTitle?: string; // Optional: for display context
  showManageLink?: boolean; // Optional: show link to manage configurations (default: true)
}

export function PracticeConfigurationDisplay({
  practiceConfigurationId,
  subjectId,
  subjectTitle,
  showManageLink = true
}: PracticeConfigurationDisplayProps) {
  const navigate = useNavigate();

  // Fetch practice configuration using React Query
  const {
    data: practiceConfig,
    isLoading,
    error
  } = useQuery<UIPracticeConfiguration | null>({
    queryKey: ['subject-practice-config', practiceConfigurationId, subjectId],
    queryFn: async () => {
      if (!practiceConfigurationId) return null;
      
      // If subjectId is provided, use the service method (which uses repository)
      if (subjectId) {
        return getSubjectPracticeConfiguration(subjectId);
      }
      
      // Otherwise, fetch by practice configuration ID using service method (which uses repository)
      return getPracticeConfigurationById(practiceConfigurationId);
    },
    enabled: !!practiceConfigurationId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // If no practice configuration ID provided, show empty state
  if (!practiceConfigurationId) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Practice Configuration</CardTitle>
          <CardDescription>
            Practice configuration for daily topic practice
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <AlertCircle className="w-4 h-4" />
            <span>No practice configuration assigned to this subject</span>
          </div>
          {showManageLink && (
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => navigate('/platform-teacher/practice-configurations')}
            >
              <Settings className="w-4 h-4 mr-2" />
              Manage Configurations
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  // Loading state
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Practice Configuration</CardTitle>
          <CardDescription>
            Practice configuration for daily topic practice
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <div className="grid grid-cols-5 gap-4 mt-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Error state
  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Practice Configuration</CardTitle>
          <CardDescription>
            Practice configuration for daily topic practice
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 text-sm text-destructive">
            <AlertCircle className="w-4 h-4" />
            <span>Error loading practice configuration</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  // No configuration found
  if (!practiceConfig) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Practice Configuration</CardTitle>
          <CardDescription>
            Practice configuration for daily topic practice
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <AlertCircle className="w-4 h-4" />
            <span>Practice configuration not found</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Display practice configuration
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">Practice Configuration</CardTitle>
            <CardDescription>
              Applied to all topics in {subjectTitle || 'this subject'}
            </CardDescription>
          </div>
          {showManageLink && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/platform-teacher/practice-configurations')}
            >
              <Settings className="w-4 h-4 mr-2" />
              Manage
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Info badge */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Info className="w-4 h-4" />
            <span>This configuration is inherited by all topics in the subject</span>
          </div>

          {/* Mark Distribution Grid */}
          <div>
            <h4 className="text-sm font-medium mb-3">Question Distribution by Marks</h4>
            <div className="grid grid-cols-5 gap-2 sm:gap-4">
              {[
                { label: '1 Mark', value: practiceConfig.noOf1MarkQuestions, color: 'bg-blue-100 text-blue-700' },
                { label: '2 Marks', value: practiceConfig.noOf2MarkQuestions, color: 'bg-green-100 text-green-700' },
                { label: '5 Marks', value: practiceConfig.noOf5MarkQuestions, color: 'bg-yellow-100 text-yellow-700' },
                { label: '10 Marks', value: practiceConfig.noOf10MarkQuestions, color: 'bg-orange-100 text-orange-700' },
                { label: '15 Marks', value: practiceConfig.noOf15MarkQuestions, color: 'bg-red-100 text-red-700' }
              ].map((item) => (
                <div
                  key={item.label}
                  className={`p-2 sm:p-4 rounded-lg border text-center min-w-0 ${item.color}`}
                >
                  <div className="text-lg sm:text-2xl font-bold break-words">{item.value}</div>
                  <div className="text-xs mt-1 break-words line-clamp-2">{item.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Total Marks */}
          <div className="flex items-center justify-between pt-4 border-t">
            <span className="text-sm font-medium">Total Marks</span>
            <Badge variant="secondary" className="text-lg px-3 py-1">
              {practiceConfig.totalMarks}
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}


import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { QuestionCategoryBadge } from './question-category-badge';
import { useQuestionCategoryStats } from '@/hooks/useQuestionCategories';
import { cn } from '@/lib/utils';

interface QuestionCategoryAnalyticsProps {
  topicId?: string;
  examId?: string;
  className?: string;
}

export function QuestionCategoryAnalytics({ 
  topicId, 
  examId, 
  className 
}: QuestionCategoryAnalyticsProps) {
  const { stats, isLoading, error } = useQuestionCategoryStats(topicId);

  if (isLoading) {
    return (
      <Card className={cn("w-full", className)}>
        <CardHeader>
          <CardTitle className="text-lg">Question Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-between">
                  <div className="h-4 w-20 bg-gray-200 rounded animate-pulse" />
                  <div className="h-4 w-12 bg-gray-200 rounded animate-pulse" />
                </div>
                <div className="h-2 bg-gray-200 rounded animate-pulse" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={cn("w-full", className)}>
        <CardHeader>
          <CardTitle className="text-lg">Question Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Unable to load question statistics.
          </p>
        </CardContent>
      </Card>
    );
  }

  const totalQuestions = stats.reduce((sum, stat) => sum + stat.questionCount, 0);

  return (
    <Card className={cn("w-full", className)}>
      <CardHeader>
        <CardTitle className="text-lg">Question Distribution</CardTitle>
        <p className="text-sm text-muted-foreground">
          Breakdown of questions by type
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {stats.map((stat) => (
            <div key={stat.value} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <QuestionCategoryBadge
                    category={stat}
                    size="sm"
                    variant="outline"
                  />
                  <span className="text-sm font-medium capitalize">
                    {stat.value}
                  </span>
                </div>
                <div className="text-sm text-muted-foreground">
                  {stat.questionCount} ({stat.percentage}%)
                </div>
              </div>
              <Progress 
                value={stat.percentage} 
                className="h-2"
                style={{
                  '--progress-color': stat.color
                } as React.CSSProperties}
              />
            </div>
          ))}
          
          {stats.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">
              No question statistics available.
            </p>
          )}
          
          {stats.length > 0 && (
            <div className="pt-4 border-t">
              <div className="flex justify-between text-sm">
                <span className="font-medium">Total Questions:</span>
                <span className="text-muted-foreground">{totalQuestions}</span>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// Simplified version for inline display
interface InlineCategoryAnalyticsProps {
  topicId?: string;
  className?: string;
}

export function InlineCategoryAnalytics({ 
  topicId, 
  className 
}: InlineCategoryAnalyticsProps) {
  const { stats, isLoading } = useQuestionCategoryStats(topicId);

  if (isLoading || !stats.length) {
    return null;
  }

  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {stats.map((stat) => (
        <div
          key={stat.value}
          className="flex items-center gap-1 text-xs"
          style={{ color: stat.color }}
        >
          <QuestionCategoryBadge
            category={stat}
            size="sm"
            variant="outline"
          />
          <span className="font-medium">{stat.questionCount}</span>
        </div>
      ))}
    </div>
  );
} 
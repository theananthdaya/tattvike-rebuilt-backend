import React from 'react';
import { useNavigate } from 'react-router-dom';
import { PlatformTeacherLayout } from '@/components/layout/RoleBasedLayouts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAITraining } from '@/hooks/useAITraining';
import { useAuth } from '@/hooks/useAuth';
import { Brain, ArrowLeft, CheckCircle, AlertCircle, TrendingUp, MessageSquare } from 'lucide-react';

/**
 * AI Training Page Component
 * AI model review and training interface
 */
export function AITrainingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const platformTeacherId = user?.id || '';

  const {
    aiResponses,
    trainingStats,
    isLoadingResponses,
    isLoadingStats,
    responsesError,
    statsError
  } = useAITraining(platformTeacherId);

  const isLoading = isLoadingResponses || isLoadingStats;
  const hasError = responsesError || statsError;

  if (isLoading) {
    return (
      <PlatformTeacherLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-gray-600">Loading AI training data...</div>
        </div>
      </PlatformTeacherLayout>
    );
  }

  if (hasError) {
    return (
      <PlatformTeacherLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-red-600">
            Error: {responsesError?.message || statsError?.message || 'Failed to load AI training data'}
          </div>
        </div>
      </PlatformTeacherLayout>
    );
  }

  return (
    <PlatformTeacherLayout>
      <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => {
          navigate('/platform-teacher');
        }}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">AI Training & Review</h1>
          <p className="text-sm text-gray-600">Review AI explanations and improve model responses</p>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">AI Responses</p>
                <p className="text-2xl font-bold text-gray-900">
                  {trainingStats?.totalResponses || aiResponses.length || 0}
                </p>
              </div>
              <div className="p-3 bg-orange-100 rounded-lg">
                <Brain className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Reviewed</p>
                <p className="text-2xl font-bold text-gray-900">
                  {trainingStats ? (trainingStats.approved + trainingStats.rejected) : 0}
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Needs Review</p>
                <p className="text-2xl font-bold text-gray-900">
                  {trainingStats?.pendingReview || aiResponses.filter(r => r.reviewStatus === 'pending').length || 0}
                </p>
              </div>
              <div className="p-3 bg-red-100 rounded-lg">
                <AlertCircle className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Accuracy Score</p>
                <p className="text-2xl font-bold text-gray-900">
                  {trainingStats && trainingStats.totalResponses > 0 
                    ? `${Math.round((trainingStats.approved / trainingStats.totalResponses) * 100)}%` 
                    : '-'}
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <TrendingUp className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>AI Training Interface</span>
            <Button onClick={() => {
              // TODO: Start review session
              console.log('Start review session');
            }}>
              <Brain className="w-4 h-4 mr-2" />
              Start Review
            </Button>
          </CardTitle>
          <CardDescription>
            Review AI explanations, assessment feedback, and training data
          </CardDescription>
        </CardHeader>
        <CardContent>
          {aiResponses.length > 0 ? (
            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                {aiResponses.length} AI responses available for review
              </p>
              {/* TODO: Add AI response review UI */}
            </div>
          ) : (
            <div className="p-12 text-center text-gray-500">
              <Brain className="w-16 h-16 mx-auto mb-6 text-gray-300" />
              <h3 className="text-xl font-semibold mb-2">No AI Responses Yet</h3>
              <p className="text-gray-600 mb-6 max-w-md mx-auto">
                AI responses will appear here once students start interacting with the platform.
              </p>
              <div className="space-y-4">
                <div className="flex items-center justify-center gap-4">
                  <Badge variant="outline">Response Review</Badge>
                  <Badge variant="outline">Explanation Feedback</Badge>
                  <Badge variant="outline">Model Training</Badge>
                </div>
                <div className="flex items-center justify-center gap-4">
                  <Badge variant="outline">Quality Assessment</Badge>
                  <Badge variant="outline">Content Accuracy</Badge>
                  <Badge variant="outline">Performance Metrics</Badge>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Features Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Response Review</CardTitle>
            <CardDescription>Review AI-generated explanations</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-4">
              Review AI explanations for concepts, practice questions, and student queries to ensure accuracy and clarity.
            </p>
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-blue-600" />
              <span className="text-sm text-gray-600">Interactive Review</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Assessment Feedback</CardTitle>
            <CardDescription>Improve AI assessment accuracy</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-4">
              Review and refine AI assessment feedback for practice tests and exam preparations to improve learning outcomes.
            </p>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              <span className="text-sm text-gray-600">Feedback Quality</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Training Data</CardTitle>
            <CardDescription>Continuous model improvement</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-4">
              Analyze student interactions and expert feedback to continuously improve AI model performance and accuracy.
            </p>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-orange-600" />
              <span className="text-sm text-gray-600">Model Performance</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Content Accuracy</CardTitle>
            <CardDescription>Ensure educational standards</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-4">
              Validate AI-generated content against curriculum standards and educational best practices.
            </p>
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600" />
              <span className="text-sm text-gray-600">Quality Control</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Performance Metrics</CardTitle>
            <CardDescription>Track improvement over time</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-4">
              Monitor AI performance metrics including response accuracy, student satisfaction, and learning effectiveness.
            </p>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-600" />
              <span className="text-sm text-gray-600">Analytics Dashboard</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Expert Review</CardTitle>
            <CardDescription>Subject matter expert validation</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-4">
              Collaborate with subject matter experts to validate AI responses and maintain educational excellence.
            </p>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              <span className="text-sm text-gray-600">Expert Validation</span>
            </div>
          </CardContent>
        </Card>
      </div>
      </div>
    </PlatformTeacherLayout>
  );
}

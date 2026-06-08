
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { BookOpen, FileCheck, AlertTriangle, Loader2, ChevronRight } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { useNextUpcomingExam, DashboardExamProgress } from "@/hooks/useNextUpcomingExam";
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';

// Mobile Exam Card
const MobileExamCard = ({ exam }: { exam: DashboardExamProgress }) => {
  const navigate = useNavigate();

  const totalRevised = exam.subjectsProgress.reduce((acc, subject) => acc + subject.revised.current, 0);
  const totalRevisionItems = exam.subjectsProgress.reduce((acc, subject) => acc + subject.revised.total, 0);
  const totalRevisionPercentage = totalRevisionItems > 0 ? Math.round((totalRevised / totalRevisionItems) * 100) : 0;

  const totalPassed = exam.subjectsProgress.reduce(
    (acc, subject) => acc + (subject.practiced.passed ?? subject.practiced.current),
    0
  );
  const totalPracticeItems = exam.subjectsProgress.reduce((acc, subject) => acc + subject.practiced.total, 0);
  const totalPracticePercentage = totalPracticeItems > 0 ? Math.round((totalPassed / totalPracticeItems) * 100) : 0;

  const readinessScore = Math.round(totalRevisionPercentage * 0.6 + totalPracticePercentage * 0.4);

  return (
    <Card className="w-full">
      <CardContent className="p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold">{exam.name}</h3>
            <p className="text-sm text-muted-foreground">{exam.date}</p>
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => navigate('/assessments')}
            className="p-2"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        {/* Days Remaining */}
        <div className="mb-4">
          <Badge 
            className={`w-full justify-center ${
              exam.daysRemaining <= 7 ? "bg-red-100 text-red-800" : 
              exam.daysRemaining <= 14 ? "bg-amber-100 text-amber-800" : 
              "bg-green-100 text-green-800"
            }`}
          >
            {exam.daysRemaining} days left
          </Badge>
        </div>

        {/* Overall Readiness */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Exam Readiness</span>
            <span className={`font-semibold ${
              readinessScore >= 70 ? "text-green-600" : 
              readinessScore >= 40 ? "text-amber-600" : 
              "text-red-600"
            }`}>
              {readinessScore}%
            </span>
          </div>
          <Progress 
            value={readinessScore} 
            className={`h-3 ${
              readinessScore >= 70 ? "bg-green-200" : 
              readinessScore >= 40 ? "bg-amber-200" : 
              "bg-red-200"
            }`}
          />
        </div>

        {/* Subject Progress Summary */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium">Subject Progress</h4>
          {exam.subjectsProgress.map((subject) => {
            const revisionPercentage = subject.revised.total > 0 ? Math.round((subject.revised.current / subject.revised.total) * 100) : 0;
            const passed = subject.practiced.passed ?? subject.practiced.current;
            const practicePercentage = subject.practiced.total > 0 ? Math.round((passed / subject.practiced.total) * 100) : 0;
            const subjectReadiness = Math.round(revisionPercentage * 0.6 + practicePercentage * 0.4);

            return (
              <div key={subject.subjectId} className="bg-gray-50 rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-sm">{subject.subject}</span>
                  <Badge
                    className={`${
                      subjectReadiness >= 70 ? "bg-green-100 text-green-800" :
                      subjectReadiness >= 40 ? "bg-amber-100 text-amber-800" :
                      "bg-red-100 text-red-800"
                    }`}
                  >
                    {subjectReadiness >= 70 ? "Ready" :
                     subjectReadiness >= 40 ? "In Progress" :
                     "Needs Work"}
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <div className="flex items-center gap-1 mb-1">
                      <BookOpen className="h-3 w-3 text-blue-500" />
                      <span>Revision</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{subject.revised.current}/{subject.revised.total}</span>
                      <span className="font-medium">{revisionPercentage}%</span>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-1 mb-1">
                      <FileCheck className="h-3 w-3 text-amber-500" />
                      <span>Practice</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{passed}/{subject.practiced.total} passed</span>
                      <span className="font-medium">{practicePercentage}%</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

const ExamCard = ({ exam }: { exam: DashboardExamProgress }) => {
  const navigate = useNavigate();

  const totalRevised = exam.subjectsProgress.reduce((acc, subject) => acc + subject.revised.current, 0);
  const totalRevisionItems = exam.subjectsProgress.reduce((acc, subject) => acc + subject.revised.total, 0);
  const totalRevisionPercentage = totalRevisionItems > 0 ? Math.round((totalRevised / totalRevisionItems) * 100) : 0;

  const totalPassed = exam.subjectsProgress.reduce(
    (acc, subject) => acc + (subject.practiced.passed ?? subject.practiced.current),
    0
  );
  const totalPracticeItems = exam.subjectsProgress.reduce((acc, subject) => acc + subject.practiced.total, 0);
  const totalPracticePercentage = totalPracticeItems > 0 ? Math.round((totalPassed / totalPracticeItems) * 100) : 0;

  const readinessScore = Math.round(totalRevisionPercentage * 0.6 + totalPracticePercentage * 0.4);

  return (
    <Card className="w-full">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-center mb-1">
          <h3 className="text-lg font-semibold">{exam.name}</h3>
          <Badge 
            className={`${
              exam.daysRemaining <= 7 ? "bg-red-100 text-red-800" : 
              exam.daysRemaining <= 14 ? "bg-amber-100 text-amber-800" : 
              "bg-green-100 text-green-800"
            }`}
          >
            {exam.daysRemaining} days left
          </Badge>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">{exam.date}</span>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Exam Readiness:</span>
            <span className={`font-semibold ${
              readinessScore >= 70 ? "text-green-600" : 
              readinessScore >= 40 ? "text-amber-600" : 
              "text-red-600 flex items-center"
            }`}>
              {readinessScore}%
              {readinessScore < 40 && <AlertTriangle className="h-3 w-3 ml-1" />}
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Subject</TableHead>
              <TableHead>Revision</TableHead>
              <TableHead>Practice</TableHead>
              <TableHead className="text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {exam.subjectsProgress.map((subject) => {
              const revisionPercentage = subject.revised.total > 0 ? Math.round((subject.revised.current / subject.revised.total) * 100) : 0;
              const passed = subject.practiced.passed ?? subject.practiced.current;
              const practicePercentage = subject.practiced.total > 0 ? Math.round((passed / subject.practiced.total) * 100) : 0;
              const subjectReadiness = Math.round(revisionPercentage * 0.6 + practicePercentage * 0.4);

              return (
                <TableRow key={subject.subjectId}>
                  <TableCell className="font-medium">{subject.subject}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-3 w-3 text-blue-500" />
                      <div className="w-full">
                        <div className="flex justify-between text-xs mb-1">
                          <span className={subject.revised.current === subject.revised.total ? "text-green-600 font-medium" : "text-muted-foreground"}>
                            {subject.revised.current}/{subject.revised.total}
                          </span>
                          <span className={`font-medium ${
                            revisionPercentage >= 70 ? "text-green-600" : 
                            revisionPercentage >= 40 ? "text-amber-600" : 
                            "text-red-600"
                          }`}>{revisionPercentage}%</span>
                        </div>
                        <Progress 
                          value={revisionPercentage} 
                          className={`h-1.5 ${
                            revisionPercentage >= 70 ? "bg-green-200" : 
                            revisionPercentage >= 40 ? "bg-amber-200" : 
                            "bg-red-200"
                          }`}
                        />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <FileCheck className="h-3 w-3 text-amber-500" />
                      <div className="w-full">
                        <div className="flex justify-between text-xs mb-1">
                          <span className={passed >= (subject.practiced.total || 2) ? "text-green-600 font-medium" : "text-muted-foreground"}>
                            {passed}/{subject.practiced.total} passed
                          </span>
                          <span className={`font-medium ${
                            practicePercentage >= 70 ? "text-green-600" :
                            practicePercentage >= 40 ? "text-amber-600" :
                            "text-red-600"
                          }`}>{practicePercentage}%</span>
                        </div>
                        <Progress
                          value={practicePercentage}
                          className={`h-1.5 ${
                            practicePercentage >= 70 ? "bg-green-200" : 
                            practicePercentage >= 40 ? "bg-amber-200" : 
                            "bg-red-200"
                          }`}
                        />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge
                      className={`${
                        subjectReadiness >= 70 ? "bg-green-100 text-green-800" :
                        subjectReadiness >= 40 ? "bg-amber-100 text-amber-800" :
                        "bg-red-100 text-red-800"
                      }`}
                    >
                      {subjectReadiness >= 70 ? "Ready" :
                       subjectReadiness >= 40 ? "In Progress" :
                       "Needs Work"}
                    </Badge>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        <div className="mt-4 flex justify-end">
          <Button size="sm" onClick={() => navigate('/assessments')}>
            View Exam Details
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

const LoadingState = () => (
  <Card className="w-full">
    <CardContent className="flex items-center justify-center p-8">
      <div className="flex items-center gap-2">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span className="text-muted-foreground">Loading upcoming exam progress...</span>
      </div>
    </CardContent>
  </Card>
);

const ErrorState = ({ error }: { error: Error }) => (
  <Card className="w-full">
    <CardContent className="text-center p-8">
      <div className="text-red-600 mb-2">Failed to load upcoming exam progress</div>
      <div className="text-sm text-muted-foreground">{error.message}</div>
    </CardContent>
  </Card>
);

const NoUpcomingExamsState = () => (
  <Card className="w-full">
    <CardContent className="text-center p-8">
      <div className="text-muted-foreground mb-2">No upcoming exams</div>
      <div className="text-sm text-muted-foreground">
        You don't have any upcoming exams scheduled at the moment.
      </div>
    </CardContent>
  </Card>
);

export const ExamProgressSection = () => {
  const { data: nextExam, isLoading, error } = useNextUpcomingExam();
  const { isMobile } = useResponsiveLayout();

  if (isLoading) {
    return <LoadingState />;
  }

  if (error) {
    return <ErrorState error={error} />;
  }

  if (!nextExam) {
    return <NoUpcomingExamsState />;
  }

  // Mobile Layout
  if (isMobile) {
    return (
      <div className="w-full">
        <MobileExamCard exam={nextExam} />
      </div>
    );
  }

  // Desktop/Tablet Layout
  return (
    <div className="w-full">
      <ExamCard exam={nextExam} />
    </div>
  );
};

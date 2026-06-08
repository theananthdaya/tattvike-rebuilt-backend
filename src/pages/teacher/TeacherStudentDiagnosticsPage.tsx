import React from 'react';
import { Link, useParams, useLocation } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { TeacherLayout } from '@/components/layout/RoleBasedLayouts';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

/** State passed when navigating from Student Dashboard to Diagnostics */
interface DiagnosticsLocationState {
  userId?: string;
  boardGradeSubjectId?: string;
  schoolGradeId?: string;
  subjectName?: string;
  grade?: number;
  classSelectorValue?: string;
}

export default function TeacherStudentDiagnosticsPage() {
  const { userId } = useParams<{ userId: string }>();
  const location = useLocation();
  const state = location.state as DiagnosticsLocationState | null;

  const backToStudentUrl = userId ? `/teacher/class-dashboard/student/${userId}` : '/teacher/class-dashboard';
  const backToStudentState = state
    ? {
        boardGradeSubjectId: state.boardGradeSubjectId,
        schoolGradeId: state.schoolGradeId,
        subjectName: state.subjectName,
        grade: state.grade,
        classSelectorValue: state.classSelectorValue,
      }
    : undefined;

  const backToClassDashboardState = state?.classSelectorValue
    ? { selectedClassValue: state.classSelectorValue, boardGradeSubjectId: state.boardGradeSubjectId, schoolGradeId: state.schoolGradeId }
    : undefined;

  return (
    <TeacherLayout>
      <div className="space-y-4">
        <nav className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link
            to="/teacher/class-dashboard"
            state={backToClassDashboardState}
            className="text-primary hover:underline"
          >
            Class Dashboard
          </Link>
          <ChevronRight className="h-4 w-4" />
          <Link to={backToStudentUrl} state={backToStudentState} className="text-primary hover:underline">
            Student
          </Link>
          <ChevronRight className="h-4 w-4" />
          <span className="font-medium text-foreground">Diagnostics & intervention</span>
        </nav>

        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">
              Diagnostics & intervention (suggested actions, reminders, nudges, notes) will be available here.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button variant="outline" asChild>
                <Link to={backToStudentUrl} state={backToStudentState}>
                  Back to student dashboard
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/teacher/class-dashboard" state={backToClassDashboardState}>
                  Back to class dashboard
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </TeacherLayout>
  );
}

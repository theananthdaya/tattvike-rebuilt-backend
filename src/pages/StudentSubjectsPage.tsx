import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { StudentLayout } from "@/components/layout/RoleBasedLayouts";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen } from "lucide-react";
import { useAuth } from '@/hooks/useAuth';
import { useStudentSubjects } from '@/hooks/useStudentSubjects';
import { getSubjectProgressSummary } from '@/services/subjectService';

const StudentSubjectsPage = () => {
  const navigate = useNavigate();
  const { profile, user } = useAuth();
  const schoolId = profile?.school_id;
  const grade = profile?.grade;
  const { data: subjects, isLoading, error } = useStudentSubjects(schoolId, grade);

  // Progress summaries for each subject
  const [progressSummaries, setProgressSummaries] = useState<Record<string, any>>({});
  const [loadingSummaries, setLoadingSummaries] = useState(false);

  useEffect(() => {
    if (!subjects || !user?.id) return;
    setLoadingSummaries(true);
    Promise.all(subjects.map(async (subject) => {
      const summary = await getSubjectProgressSummary(user.id, subject.id);
      return { subjectId: subject.id, summary };
    })).then(results => {
      const summaries: Record<string, any> = {};
      results.forEach(({ subjectId, summary }) => {
        summaries[subjectId] = summary;
      });
      setProgressSummaries(summaries);
      setLoadingSummaries(false);
    });
  }, [subjects, user?.id]);

  return (
    <StudentLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Subjects</h1>
        <p className="text-muted-foreground">
          Select a subject to start learning
        </p>
      </div>
      
      {isLoading || loadingSummaries ? (
        <div className="flex items-center justify-center p-8">
          <div className="flex items-center gap-2">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
            <span className="text-muted-foreground">Loading subjects...</span>
          </div>
        </div>
      ) : error ? (
        <div className="text-center p-8">
          <div className="text-red-600 mb-2">Failed to load subjects</div>
          <div className="text-sm text-muted-foreground">{error.message}</div>
        </div>
      ) : !subjects || subjects.length === 0 ? (
        <div className="text-center p-8">
          <div className="text-muted-foreground">No subjects found</div>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {subjects.map((subject) => {
            const summary = progressSummaries[subject.id] || { totalTopics: 0, taught: 0, revised: 0, practiced: 0 };
            return (
              <Card key={subject.id} className="overflow-hidden">
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold">{subject.title}</h3>
                    <span className="text-sm text-muted-foreground">
                      {/* You can add lesson count here if needed */}
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    {subject.description}
                  </p>
                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-sm">
                      <span>Taught Topics</span>
                      <span>{summary.taught}/{summary.totalTopics}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Revised Topics</span>
                      <span>{summary.revised}/{summary.taught}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Practiced Topics</span>
                      <span>{summary.practiced}/{summary.revised}</span>
                    </div>
                  </div>
                  <Button 
                    className="w-full gap-2"
                    onClick={() => navigate(`/subjects/${subject.id}`)}
                  >
                    <BookOpen className="h-4 w-4" />
                    View Lessons
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </StudentLayout>
  );
};

export default StudentSubjectsPage;


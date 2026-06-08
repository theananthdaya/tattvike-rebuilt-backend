import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { BookOpen, CheckCircle, FileCheck, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from '@/hooks/useAuth';
import { useStudentSubjects } from '@/hooks/useStudentSubjects';
import { useEffect, useState } from 'react';
import { getSubjectProgressSummary } from '@/services/subjectService';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';

const ProgressItem = ({ label, current, total }: { label: string; current: number; total: number }) => {
  const percentage = total > 0 ? Math.round((current / total) * 100) : 0;
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2 text-sm font-medium">
          {label === "Taught" && <BookOpen className="h-4 w-4 text-blue-500" />}
          {label === "Daily Revision" && <CheckCircle className="h-4 w-4 text-green-500" />}
          {label === "Practiced" && <FileCheck className="h-4 w-4 text-amber-500" />}
          <span>{label}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">{current}/{total}</span>
          <span className={`text-xs font-medium ${
            percentage >= 70 ? "text-green-500" :
            percentage >= 40 ? "text-amber-500" :
            "text-red-500"
          }`}>
            {percentage}%
          </span>
        </div>
      </div>
      <Progress 
        value={percentage} 
        className="h-2" 
        color={
          percentage >= 70 ? "bg-green-500" :
          percentage >= 40 ? "bg-amber-500" :
          "bg-red-500"
        }
      />
    </div>
  );
};

// Mobile Subject Card
const MobileSubjectCard = ({ name, id, taught, dailyRevision, practiced }: { 
  name: string; 
  id: string; 
  taught: { current: number; total: number }; 
  dailyRevision: { current: number; total: number }; 
  practiced: { current: number; total: number }; 
}) => {
  const navigate = useNavigate();
  const totalPercentage = taught.total + dailyRevision.total + practiced.total > 0
    ? Math.round(((taught.current + dailyRevision.current + practiced.current) / (taught.total + dailyRevision.total + practiced.total)) * 100)
    : 0;

  return (
    <Card className="w-full hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">{name}</h3>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => navigate(`/subjects/${id}`)}
            className="p-2"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        
        {/* Progress Summary */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Overall Progress</span>
            <span className={`text-sm font-bold ${
              totalPercentage >= 70 ? "text-green-600" :
              totalPercentage >= 40 ? "text-amber-600" :
              "text-red-600"
            }`}>
              {totalPercentage}%
            </span>
          </div>
          <Progress 
            value={totalPercentage} 
            className="h-3" 
          />
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-blue-50 rounded-lg p-2">
            <div className="text-lg font-bold text-blue-600">{taught.current}</div>
            <div className="text-xs text-blue-500">Taught</div>
          </div>
          <div className="bg-green-50 rounded-lg p-2">
            <div className="text-lg font-bold text-green-600">{dailyRevision.current}</div>
            <div className="text-xs text-green-500">Revised</div>
          </div>
          <div className="bg-amber-50 rounded-lg p-2">
            <div className="text-lg font-bold text-amber-600">{practiced.current}</div>
            <div className="text-xs text-amber-500">Practiced</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

const SubjectCard = ({ name, id, taught, dailyRevision, practiced }: { name: string; id: string; taught: { current: number; total: number }; dailyRevision: { current: number; total: number }; practiced: { current: number; total: number }; }) => {
  const navigate = useNavigate();
  const totalPercentage = taught.total + dailyRevision.total + practiced.total > 0
    ? Math.round(((taught.current + dailyRevision.current + practiced.current) / (taught.total + dailyRevision.total + practiced.total)) * 100)
    : 0;
  return (
    <Card className="col-span-1 hover:shadow-md transition-shadow">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold">{name}</h3>
          <span className={`text-sm font-medium rounded-full px-2 py-0.5 ${
            totalPercentage >= 70 ? "bg-green-100 text-green-800" :
            totalPercentage >= 40 ? "bg-amber-100 text-amber-800" :
            "bg-red-100 text-red-800"
          }`}>
            {totalPercentage}%
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <ProgressItem 
          label="Taught" 
          current={taught.current} 
          total={taught.total} 
        />
        <ProgressItem 
          label="Daily Revision" 
          current={dailyRevision.current} 
          total={dailyRevision.total} 
        />
        <ProgressItem 
          label="Practiced" 
          current={practiced.current} 
          total={practiced.total} 
        />
        <Button 
          variant="outline" 
          className="w-full mt-2" 
          onClick={() => navigate(`/subjects/${id}`)}
        >
          View Subject
        </Button>
      </CardContent>
    </Card>
  );
};

export const StudentSubjectProgressSection = () => {
  const { profile, user } = useAuth();
  const schoolId = profile?.school_id;
  const grade = profile?.grade;
  const { data: subjects, isLoading, error } = useStudentSubjects(schoolId, grade);
  const [progressSummaries, setProgressSummaries] = useState<Record<string, any>>({});
  const [loadingSummaries, setLoadingSummaries] = useState(false);
  const { isMobile, getGridClasses } = useResponsiveLayout();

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

  if (isLoading || loadingSummaries) return <div>Loading...</div>;
  if (error) return <div>Error loading subjects</div>;
  if (!subjects || subjects.length === 0) return <div>No subjects found</div>;

  // Mobile Layout
  if (isMobile) {
    return (
      <div className="space-y-4">
        {subjects.map((subject) => {
          const summary = progressSummaries[subject.id] || { totalTopics: 0, taught: 0, revised: 0, practiced: 0 };
          return (
            <MobileSubjectCard
              key={subject.id}
              name={subject.title}
              id={subject.id}
              taught={{ current: summary.taught, total: summary.totalTopics }}
              dailyRevision={{ current: summary.revised, total: summary.taught }}
              practiced={{ current: summary.practiced, total: summary.revised }}
            />
          );
        })}
      </div>
    );
  }

  // Desktop/Tablet Layout
  return (
    <div className={`grid ${getGridClasses()} gap-6`}>
      {subjects.map((subject) => {
        const summary = progressSummaries[subject.id] || { totalTopics: 0, taught: 0, revised: 0, practiced: 0 };
        return (
          <SubjectCard
            key={subject.id}
            name={subject.title}
            id={subject.id}
            taught={{ current: summary.taught, total: summary.totalTopics }}
            dailyRevision={{ current: summary.revised, total: summary.taught }}
            practiced={{ current: summary.practiced, total: summary.revised }}
          />
        );
      })}
    </div>
  );
};


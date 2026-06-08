import { BoardGradeSubjects } from '@/lib/types/dataModels';
import { DashboardExamProgress } from '@/hooks/useNextUpcomingExam';
import { ExamReadinessCard } from './ExamReadinessCard';
import { useAuth } from '@/hooks/useAuth';
import { useEffect, useState, useRef } from 'react';
import { getSubjectProgressSummary } from '@/services/subjectService';

interface ProgressSectionProps {
  subjects: BoardGradeSubjects[] | null;
  nextExam: DashboardExamProgress | null;
  onSubjectClick: (subjectId: string) => void;
  onExamClick: () => void;
}

export const ProgressSection: React.FC<ProgressSectionProps> = ({
  subjects,
  nextExam,
  onSubjectClick,
  onExamClick
}) => {
  const { user } = useAuth();
  const [progressSummaries, setProgressSummaries] = useState<Record<string, any>>({});
  const [loadingSummaries, setLoadingSummaries] = useState(false);

  // Fetch progress summaries for all subjects (same as SubjectProgressSection)
  const lastSubjectIdsKeyRef = useRef<string>('');
  
  useEffect(() => {
    if (!subjects || !user?.id || subjects.length === 0) return;
    
    // Create a stable key from subject IDs to prevent unnecessary re-fetches
    const subjectIdsKey = subjects.map(s => s.id).sort().join(',');
    
    // Only fetch if subject IDs actually changed
    if (subjectIdsKey === lastSubjectIdsKeyRef.current) return;
    lastSubjectIdsKeyRef.current = subjectIdsKey;
    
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
    }).catch(error => {
      console.error('Error fetching progress summaries:', error);
      setLoadingSummaries(false);
    });
  }, [subjects, user?.id]);
  if (!subjects || subjects.length === 0) {
    return (
      <div className="mb-6">
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-center">
          <p className="text-sm text-gray-600">
            No subjects available. Please contact your teacher.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mb-6">
      {/* Subject Readiness */}
      <div className="flex items-center gap-2 mb-4">
        <span className="text-lg">📚</span>
        <h2 className="text-lg font-semibold text-gray-900">Overall Subject Readiness</h2>
      </div>
      
      <div className="grid grid-cols-2 gap-2 mb-4">
        {subjects.map((subject) => {
          const summary = progressSummaries[subject.id] || { totalTopics: 0, taught: 0, revised: 0, practiced: 0 };
          
          // Calculate overall progress the same way as desktop
          const totalCurrent = summary.taught + summary.revised + summary.practiced;
          const totalPossible = summary.totalTopics + summary.taught + summary.revised;
          const overallPercentage = totalPossible > 0 
            ? Math.round((totalCurrent / totalPossible) * 100) 
            : 0;
          
          return (
            <div
              key={subject.id}
              className="bg-white border-2 border-blue-500 rounded-xl p-3 shadow-sm cursor-pointer transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 bg-gradient-to-br from-blue-50 to-blue-100"
              onClick={() => onSubjectClick(subject.id)}
            >
              {/* Header */}
              <div className="text-center mb-2">
                <div className="text-sm font-semibold text-gray-700 mb-1 truncate">{subject.title}</div>
                <div className="text-lg font-bold text-gray-900 mb-1">{overallPercentage}%</div>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-gray-200 rounded-full h-1 mb-2">
                <div 
                  className="h-1 rounded-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-300"
                  style={{ width: `${overallPercentage}%` }}
                />
              </div>

              {/* Compact Breakdown */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-600">📚 Taught</span>
                  <span className="font-medium text-blue-600">{summary.taught}/{summary.totalTopics}</span>
                </div>
                
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-600">📖 Revised</span>
                  <span className="font-medium text-green-600">{summary.revised}/{summary.taught || 0}</span>
                </div>
                
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-600">✅ Done</span>
                  <span className="font-medium text-orange-600">{summary.practiced}/{summary.revised || 0}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      
      <div className="text-xs text-gray-500 text-center mb-6">
        Tap any subject to continue learning
      </div>

      {/* Exam Readiness */}
      {nextExam && (
        <>
          <div className="flex items-center gap-2 mb-4">
            <span className="text-lg">🎯</span>
            <h2 className="text-lg font-semibold text-gray-900">Upcoming Exam Readiness</h2>
          </div>
          
          <ExamReadinessCard
            exam={nextExam}
            onClick={onExamClick}
          />
          
          <div className="text-xs text-gray-500 text-center mt-2">
            Tap to start exam revision
          </div>
        </>
      )}
    </div>
  );
}; 
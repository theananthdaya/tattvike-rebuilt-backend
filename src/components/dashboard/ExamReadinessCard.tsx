import { DashboardExamProgress } from '@/hooks/useNextUpcomingExam';
import { cn } from "@/lib/utils";

interface ExamReadinessCardProps {
  exam: DashboardExamProgress;
  onClick: () => void;
}

export const ExamReadinessCard: React.FC<ExamReadinessCardProps> = ({ 
  exam, 
  onClick 
}) => {
  // Calculate readiness from exam data (same as ExamProgressSection)
  const totalRevised = exam.subjectsProgress.reduce((acc, subject) => acc + subject.revised.current, 0);
  const totalRevisionItems = exam.subjectsProgress.reduce((acc, subject) => acc + subject.revised.total, 0);
  const totalRevisionPercentage = totalRevisionItems > 0 ? Math.round((totalRevised / totalRevisionItems) * 100) : 0;
  
  const totalPassed = exam.subjectsProgress.reduce(
    (acc, subject) => acc + (subject.practiced.passed ?? subject.practiced.current),
    0
  );
  const totalPracticeItems = exam.subjectsProgress.reduce((acc, subject) => acc + subject.practiced.total, 0);
  const totalPracticePercentage = totalPracticeItems > 0 ? Math.round((totalPassed / totalPracticeItems) * 100) : 0;

  const readinessPercentage = Math.round(totalRevisionPercentage * 0.6 + totalPracticePercentage * 0.4);

  return (
    <div 
      className={cn(
        "bg-white border-2 border-orange-500 rounded-xl p-4 shadow-sm cursor-pointer transition-all duration-200",
        "bg-gradient-to-br from-orange-50 to-orange-100",
        "hover:shadow-md hover:-translate-y-0.5 hover:from-orange-100 hover:to-orange-200"
      )}
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="font-semibold text-gray-900 text-sm">{exam.name}</div>
        <div className="font-bold text-orange-600 text-lg">{readinessPercentage}%</div>
      </div>
      
      <div className="flex items-center justify-between mb-3">
        <div className="text-xs text-gray-600">Due in {exam.daysRemaining} days</div>
        <div className="text-xs text-orange-600 font-medium">
          {totalRevised}/{totalRevisionItems} topics complete
        </div>
      </div>
      
      <div className="w-full bg-gray-200 rounded-full h-1.5">
        <div 
          className="bg-gradient-to-r from-orange-500 to-orange-600 h-1.5 rounded-full transition-all duration-300"
          style={{ width: `${readinessPercentage}%` }}
        />
      </div>
    </div>
  );
}; 
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, UserPlus, LayoutDashboard, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { UIParentStudentLink } from '@/lib/types/uiModels';

interface MobileParentDashboardProps {
  linkedStudents: UIParentStudentLink[] | undefined;
  isLoading: boolean;
  error: Error | null;
  onManageChildren: () => void;
  onOpenChildDashboard: (studentId: string) => void;
  onOpenChatMonitoring: (studentId?: string) => void;
}

/**
 * Mobile-native parent dashboard. Completely separate design from desktop:
 * full-screen layout, brand-gradient header, touch-friendly child cards, quick actions.
 * Rendered only when isMobile; desktop uses ParentDashboardPage desktop branch.
 */
export const MobileParentDashboard: React.FC<MobileParentDashboardProps> = ({
  linkedStudents,
  isLoading,
  error,
  onManageChildren,
  onOpenChildDashboard,
  onOpenChatMonitoring,
}) => {
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="brand-gradient p-6 rounded-b-3xl mb-6">
          <div className="flex items-center gap-3 mb-2">
            <Skeleton className="h-10 w-10 rounded-full bg-white/20" />
            <div>
              <Skeleton className="h-6 w-40 bg-white/20 mb-2" />
              <Skeleton className="h-4 w-56 bg-white/20" />
            </div>
          </div>
        </div>
        <div className="px-4 pb-32 space-y-4">
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-20 w-full rounded-xl" />
          <Skeleton className="h-20 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="brand-gradient p-6 rounded-b-3xl mb-6">
          <h1 className="text-xl font-bold text-white">Parent dashboard</h1>
          <p className="text-blue-100 text-sm mt-1">Monitor your children</p>
        </div>
        <div className="px-4 pb-32">
          <div className="bg-red-50 border border-red-200 rounded-xl p-4">
            <p className="text-sm text-red-600">Unable to load children. Please try again.</p>
            <Button variant="outline" size="sm" className="mt-3" onClick={() => navigate(0)}>
              Retry
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const hasChildren = linkedStudents && linkedStudents.length > 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="brand-gradient p-6 rounded-b-3xl mb-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-white">Parent dashboard</h1>
            <p className="text-blue-100 text-sm mt-1">
              {hasChildren
                ? `${linkedStudents!.length} child${linkedStudents!.length > 1 ? 'ren' : ''} linked`
                : 'Link your child to get started'}
            </p>
          </div>
          <Button
            size="sm"
            onClick={onManageChildren}
            className="bg-white/20 hover:bg-white/30 text-white border-white/30 shrink-0"
          >
            <UserPlus className="h-4 w-4 mr-1" />
            Link child
          </Button>
        </div>
      </div>

      <div className="px-4 pb-32 space-y-4">
        {/* My Children - touch-friendly cards */}
        <section>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
            My Children
          </h2>
          {hasChildren ? (
            <div className="space-y-3">
              {linkedStudents!.map((student) => (
                <div
                  key={student.studentId}
                  className="bg-white rounded-xl p-4 shadow-sm border border-gray-100"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-gray-900 truncate">
                        {student.studentName || 'Child'}
                      </h3>
                      <p className="text-xs text-gray-500 truncate">{student.studentEmail}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 gap-2 h-11"
                      onClick={() => onOpenChildDashboard(student.studentId)}
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      Dashboard
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 gap-2 h-11"
                      onClick={() => onOpenChatMonitoring(student.studentId)}
                    >
                      <BarChart3 className="h-4 w-4" />
                      Chat
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-xl p-6 text-center border border-gray-100 shadow-sm">
              <Users className="h-12 w-12 mx-auto text-gray-300 mb-3" />
              <p className="font-medium text-gray-700 mb-1">No children linked</p>
              <p className="text-sm text-gray-500 mb-4">
                Link your child&apos;s account to monitor their learning and chat activity.
              </p>
              <Button onClick={onManageChildren} className="gap-2">
                <UserPlus className="h-4 w-4" />
                Link your first child
              </Button>
            </div>
          )}
        </section>

        {/* Quick actions - only when has children */}
        {hasChildren && (
          <section>
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
              Quick actions
            </h2>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => onOpenChatMonitoring()}
                className="w-full flex items-center gap-3 p-4 bg-white rounded-xl border border-gray-100 shadow-sm text-left hover:bg-gray-50 active:bg-gray-100 transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <BarChart3 className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <span className="font-medium text-gray-900 block">Chat monitoring</span>
                  <span className="text-sm text-gray-500">View any child&apos;s chat activity</span>
                </div>
              </button>
              <button
                type="button"
                onClick={onManageChildren}
                className="w-full flex items-center gap-3 p-4 bg-white rounded-xl border border-gray-100 shadow-sm text-left hover:bg-gray-50 active:bg-gray-100 transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <Users className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <span className="font-medium text-gray-900 block">Manage children</span>
                  <span className="text-sm text-gray-500">Link or unlink accounts</span>
                </div>
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

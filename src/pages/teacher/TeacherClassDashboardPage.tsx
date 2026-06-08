import React, { useMemo, useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import {
  Users,
  TrendingUp,
  AlertCircle,
  CalendarX,
  Zap,
  ChevronRight,
  X,
  AlertTriangle,
} from 'lucide-react';
import { TeacherLayout } from '@/components/layout/RoleBasedLayouts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  useTeacherClassSummary,
  useStudentClassMetrics,
  useHotspotStudents,
} from '@/hooks/useTeacherClassDashboard';
import { useSchoolTeacherSubjects } from '@/hooks/useSchoolTeacher';
import type { UIClassDashboardSummary, UIStudentClassMetrics } from '@/lib/types/uiModels';

const SELECT_VALUE_SEP = '|';

function selectorValue(boardGradeSubjectId: string | null, schoolGradeId: string | null): string {
  return [boardGradeSubjectId ?? '', schoolGradeId ?? ''].join(SELECT_VALUE_SEP);
}

function parseSelectorValue(value: string): { boardGradeSubjectId: string; schoolGradeId: string } {
  const [boardGradeSubjectId, schoolGradeId] = value.split(SELECT_VALUE_SEP);
  return { boardGradeSubjectId, schoolGradeId };
}

function statusBadge(status: UIStudentClassMetrics['status']) {
  switch (status) {
    case 'exam-at-risk':
      return (
        <Badge variant="destructive" className="bg-red-100 text-red-800 hover:bg-red-100">
          Exam at risk
        </Badge>
      );
    case 'needs-attention':
      return (
        <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">
          Needs attention
        </Badge>
      );
    default:
      return (
        <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
          On track
        </Badge>
      );
  }
}

/** State passed when returning from Student Dashboard to restore class selection */
interface ClassDashboardLocationState {
  selectedClassValue?: string;
  boardGradeSubjectId?: string;
  schoolGradeId?: string;
}

export default function TeacherClassDashboardPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { subjects: assignedSubjects, isLoading: subjectsLoading, error: subjectsError } = useSchoolTeacherSubjects(user?.id);
  const [selectedValue, setSelectedValue] = useState<string>('');
  const [detailPanel, setDetailPanel] = useState<'needs-attention' | 'exam-at-risk' | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Restore class selection when returning from Student Dashboard
  useEffect(() => {
    const state = location.state as ClassDashboardLocationState | null;
    if (state?.selectedClassValue) {
      setSelectedValue(state.selectedClassValue);
    }
  }, [location.state]);

  const selected = useMemo(() => {
    if (!selectedValue) return null;
    try {
      return parseSelectorValue(selectedValue);
    } catch {
      return null;
    }
  }, [selectedValue]);

  const boardGradeSubjectId = selected?.boardGradeSubjectId ?? undefined;
  const schoolGradeId = selected?.schoolGradeId ?? undefined;

  const { data: classSummary, isLoading: summaryLoading } = useTeacherClassSummary(
    boardGradeSubjectId,
    schoolGradeId
  );
  const { data: roster, isLoading: rosterLoading } = useStudentClassMetrics(
    boardGradeSubjectId,
    schoolGradeId
  );
  const { data: hotspots } = useHotspotStudents(boardGradeSubjectId, schoolGradeId);

  // Dropdown options from teacher's assigned subjects (same data as Exam Schedule / Teaching Schedule)
  const options = useMemo(() => {
    if (!assignedSubjects?.length) return [];
    return assignedSubjects.map((s) => ({
      value: selectorValue(s.boardGradeSubjectId, s.schoolGradeId),
      label: `${s.subjectName} — Grade ${s.grade}`,
    }));
  }, [assignedSubjects]);

  const filteredRoster = useMemo(() => {
    if (!roster) return [];
    if (!searchQuery.trim()) return roster;
    const q = searchQuery.trim().toLowerCase();
    return roster.filter(
      (r) => (r.studentName ?? '').toLowerCase().includes(q)
    );
  }, [roster, searchQuery]);

  const isLoading = subjectsLoading || (selected && (summaryLoading || rosterLoading));
  const showOutdated = classSummary?.isOutdated ?? false;

  // Subject label for breadcrumb when aggregation data not yet available
  const selectedOption = useMemo(
    () => assignedSubjects?.find((s) => selectorValue(s.boardGradeSubjectId, s.schoolGradeId) === selectedValue),
    [assignedSubjects, selectedValue]
  );

  return (
    <TeacherLayout>
      <div className="space-y-4">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-muted-foreground">
          <span className="font-medium text-foreground">Class Dashboard</span>
          {(classSummary || selectedOption) && (
            <>
              <span>—</span>
              <span>
                {classSummary?.subjectName ?? selectedOption?.subjectName ?? 'Subject'}
                {(classSummary?.grade != null || selectedOption?.grade != null)
                  ? ` · Grade ${classSummary?.grade ?? selectedOption?.grade}`
                  : ''}
              </span>
            </>
          )}
        </nav>

        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Class Dashboard</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Snapshot by class/subject. Click cards to see details; click a student to open their dashboard.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Select
              value={selectedValue}
              onValueChange={(v) => {
                setSelectedValue(v);
                setDetailPanel(null);
              }}
            >
              <SelectTrigger className="w-[280px]">
                <SelectValue placeholder="Select class / subject" />
              </SelectTrigger>
              <SelectContent>
                {options.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </header>

        {subjectsError && (
          <Card className="border-destructive/50 bg-destructive/5">
            <CardContent className="pt-4">
              <p className="text-sm text-destructive">{subjectsError.message}</p>
            </CardContent>
          </Card>
        )}

        {!subjectsError && assignedSubjects?.length === 0 && !subjectsLoading && (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              <Users className="mx-auto h-12 w-12 opacity-50 mb-2" />
              <p>No classes assigned yet. Your administrator can assign subjects to you; they will appear here.</p>
            </CardContent>
          </Card>
        )}

        {!subjectsError && options.length > 0 && !selectedValue && (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              <p>Select a class/subject above to view KPIs and roster.</p>
            </CardContent>
          </Card>
        )}

        {selected && (
          <>
            {showOutdated && (
              <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                <AlertTriangle className="h-5 w-5 shrink-0" />
                <span>Data is from a previous day. If this persists, the nightly aggregation job may need attention.</span>
              </div>
            )}

            {isLoading && (
              <div className="text-sm text-muted-foreground">Loading…</div>
            )}

            {!isLoading && selected && !classSummary && (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  <p>No aggregated data for this class yet. KPIs and roster will appear after the next daily run.</p>
                </CardContent>
              </Card>
            )}

            {!isLoading && classSummary && (
              <>
                {/* KPI cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <Card>
                    <CardContent className="pt-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Students</p>
                          <p className="text-2xl font-bold">{classSummary.totalStudents}</p>
                        </div>
                        <Users className="h-8 w-8 text-muted-foreground" />
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Avg. progress</p>
                          <p className="text-2xl font-bold text-green-600">
                            {Math.round(classSummary.avgLearningProgressPct)}%
                          </p>
                        </div>
                        <TrendingUp className="h-8 w-8 text-green-500" />
                      </div>
                    </CardContent>
                  </Card>
                  <Card
                    className="cursor-pointer border-2 border-transparent transition-colors hover:border-amber-400"
                    onClick={() => setDetailPanel((p) => (p === 'needs-attention' ? null : 'needs-attention'))}
                  >
                    <CardContent className="pt-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Needs attention</p>
                          <p className="text-2xl font-bold text-amber-600">
                            {classSummary.needsAttentionCount}
                          </p>
                          <p className="text-xs text-amber-600 mt-0.5">Click to see list</p>
                        </div>
                        <AlertCircle className="h-8 w-8 text-amber-500" />
                      </div>
                    </CardContent>
                  </Card>
                  <Card
                    className="cursor-pointer border-2 border-transparent transition-colors hover:border-red-400"
                    onClick={() => setDetailPanel((p) => (p === 'exam-at-risk' ? null : 'exam-at-risk'))}
                  >
                    <CardContent className="pt-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Exam at risk</p>
                          <p className="text-2xl font-bold text-red-600">
                            {classSummary.examAtRiskCount}
                          </p>
                          <p className="text-xs text-red-600 mt-0.5">Click to see list</p>
                        </div>
                        <CalendarX className="h-8 w-8 text-red-500" />
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Drill-down detail panel */}
                {detailPanel && roster && (
                  <Card className="border-2 border-amber-200">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b bg-amber-50/50 py-3">
                      <h3 className="font-semibold">
                        {detailPanel === 'needs-attention'
                          ? 'Students needing attention'
                          : 'Students at exam risk'}
                      </h3>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDetailPanel(null)}
                        className="gap-1"
                      >
                        <X className="h-4 w-4" /> Close
                      </Button>
                    </CardHeader>
                    <CardContent className="p-4">
                      <ul className="space-y-2">
                        {roster
                          .filter((r) =>
                            detailPanel === 'needs-attention'
                              ? r.needsAttention
                              : r.examAtRisk
                          )
                          .map((r) => (
                            <li
                              key={r.userId}
                              className="flex items-center justify-between rounded-lg border bg-card p-3 text-sm"
                            >
                              <div className="flex items-center gap-2">
                                <span
                                  className={`h-2 w-2 shrink-0 rounded-full ${
                                    r.examAtRisk ? 'bg-red-500' : 'bg-amber-500'
                                  }`}
                                />
                                <span className="font-medium">{r.studentName ?? 'Unknown'}</span>
                                <span className="text-muted-foreground">
                                  {detailPanel === 'needs-attention'
                                    ? r.needsAttentionReason ?? '—'
                                    : r.examAtRiskReason ?? '—'}
                                </span>
                              </div>
                              <Link
                                to={`/teacher/class-dashboard/student/${r.userId}`}
                                state={{
                                  boardGradeSubjectId,
                                  schoolGradeId,
                                  subjectName: classSummary.subjectName,
                                  grade: classSummary.grade,
                                  classSelectorValue: selectedValue,
                                }}
                                className="text-primary hover:underline font-medium flex items-center gap-1"
                              >
                                View dashboard <ChevronRight className="h-4 w-4" />
                              </Link>
                            </li>
                          ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}

                {/* Hotspots */}
                {hotspots && hotspots.length > 0 && (
                  <Card className="border-amber-200 bg-amber-50/30">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Zap className="h-5 w-5 text-amber-600" />
                        Hotspots — click a row to open that student&apos;s dashboard
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {hotspots.map((s) => (
                          <Link
                            key={s.userId}
                            to={`/teacher/class-dashboard/student/${s.userId}`}
                            state={{
                              boardGradeSubjectId,
                              schoolGradeId,
                              subjectName: classSummary.subjectName,
                              grade: classSummary.grade,
                              classSelectorValue: selectedValue,
                            }}
                            className="flex items-center justify-between rounded-lg border border-amber-100 bg-card p-3 text-sm transition-colors hover:bg-muted/50"
                          >
                            <div className="flex items-center gap-3">
                              <span
                                className={`h-2 w-2 shrink-0 rounded-full ${
                                  s.examAtRisk ? 'bg-red-500' : 'bg-amber-500'
                                }`}
                              />
                              <span className="font-medium">{s.studentName ?? 'Unknown'}</span>
                              <span className="text-muted-foreground">
                                {(s.needsAttentionReason || s.examAtRiskReason) ?? '—'}
                              </span>
                            </div>
                            <span className="text-amber-700 font-medium flex items-center gap-1">
                              View dashboard <ChevronRight className="h-4 w-4" />
                            </span>
                          </Link>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Class roster */}
                <Card>
                  <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b">
                    <h3 className="text-lg font-semibold">
                      Class roster — click a row to open that student&apos;s dashboard
                    </h3>
                    <Input
                      placeholder="Search students..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full sm:w-56"
                    />
                  </CardHeader>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Student</TableHead>
                          <TableHead>Learning progress</TableHead>
                          <TableHead>Exam prep</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="w-28">Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredRoster.map((row) => (
                          <TableRow
                            key={row.userId}
                            className="cursor-pointer hover:bg-muted/50"
                            onClick={() =>
                              navigate(`/teacher/class-dashboard/student/${row.userId}`, {
                                state: {
                                  boardGradeSubjectId,
                                  schoolGradeId,
                                  subjectName: classSummary.subjectName,
                                  grade: classSummary.grade,
                                  classSelectorValue: selectedValue,
                                },
                              })
                            }
                          >
                            <TableCell className="font-medium">
                              {row.studentName ?? 'Unknown'}
                            </TableCell>
                            <TableCell>
                              <span
                                className={
                                  row.learningProgressPct >= 70
                                    ? 'text-green-600 font-medium'
                                    : row.learningProgressPct >= 40
                                      ? 'text-amber-600 font-medium'
                                      : 'text-red-600 font-medium'
                                }
                              >
                                {Math.round(row.learningProgressPct)}%
                              </span>
                              {' '}
                              Taught {row.taughtCount}/{row.totalTopics} · Revised {row.revisedCount}
                            </TableCell>
                            <TableCell>
                              {row.examPracticesTotal > 0
                                ? `${row.examPracticesCompleted}/${row.examPracticesTotal} practices`
                                : '—'}
                            </TableCell>
                            <TableCell>{statusBadge(row.status)}</TableCell>
                            <TableCell onClick={(e) => e.stopPropagation()}>
                              <Link
                                to={`/teacher/class-dashboard/student/${row.userId}`}
                                state={{
                                  boardGradeSubjectId,
                                  schoolGradeId,
                                  subjectName: classSummary.subjectName,
                                  grade: classSummary.grade,
                                  classSelectorValue: selectedValue,
                                }}
                                className="text-primary font-medium hover:underline"
                              >
                                View dashboard
                              </Link>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                    {filteredRoster.length === 0 && roster && roster.length > 0 && (
                      <div className="p-4 text-center text-sm text-muted-foreground">
                        No students match your search.
                      </div>
                    )}
                    {roster?.length === 0 && (
                      <div className="p-4 text-center text-sm text-muted-foreground">
                        No students in this class.
                      </div>
                    )}
                  </CardContent>
                </Card>
              </>
            )}
          </>
        )}
      </div>
    </TeacherLayout>
  );
}

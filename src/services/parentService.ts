import { supabase } from '@/lib/supabase';
import { parentStudentInvitationRepository } from '@/repositories/implementations/ParentStudentInvitationRepositoryImpl';
import { parentStudentLinkRepository } from '@/repositories/implementations/ParentStudentLinkRepositoryImpl';
import { parentStrictModeRepository } from '@/repositories/implementations/ParentStrictModeRepositoryImpl';
import { profileRepository } from '@/repositories/implementations/ProfileRepositoryImpl';
import { getThreads } from '@/services/generalChatService';
import { getStudentMetricsForUser } from '@/services/teacherClassDashboardService';
import { getSubjectsByGradeBySchoolByStatus } from '@/services/subjectService';
import { 
  UIParentStudentInvitation,
  UIParentStudentLink,
  UIParentStrictModeSettings,
  UIParentStudentInvitationCreateRequest,
  UIParentStrictModeSettingsUpdateRequest,
  UIAuthenticityDashboard,
  UIGeneralChatThread,
  UIStudentClassMetrics
} from '@/lib/types/uiModels';
import { 
  mapDbInvitationToUi,
  mapUiInvitationToDb,
  mapDbLinkToUi,
  mapUiLinkToDb,
  mapDbStrictModeToUi,
  mapUiStrictModeToDb
} from '@/lib/utils/dataMappers';
import { AUTHENTICITY_SCORE_CONFIG } from '@/config/generalChatConfig';

/**
 * Service for managing parent-student relationships
 * Handles invitations, linking, and strict mode settings
 */

/**
 * Generate a random 6-digit linking code
 */
function generateLinkingCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Send student invitation
 * Creates invitation and sends code to student email
 * @param parentId The parent ID
 * @param studentEmail The student email address
 * @returns The created invitation
 */
export async function sendStudentInvitation(
  parentId: string,
  studentEmail: string
): Promise<UIParentStudentInvitation> {
  try {
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(studentEmail)) {
      throw new Error('Invalid email format');
    }

    // Check if student exists
    const student = await profileRepository.getProfileByEmail(studentEmail);
    if (!student) {
      throw new Error('Student not found. Please ask the student to register first.');
    }

    // Check if student is actually a student role
    if (student.role !== 'student') {
      throw new Error('Email does not belong to a student account');
    }

    // Generate unique linking code
    let linkingCode = generateLinkingCode();
    let attempts = 0;
    while (await parentStudentInvitationRepository.getInvitationByCode(linkingCode) && attempts < 10) {
      linkingCode = generateLinkingCode();
      attempts++;
    }

    if (attempts >= 10) {
      throw new Error('Failed to generate unique linking code');
    }

    // Create expiration (24 hours from now)
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24);

    const request: UIParentStudentInvitationCreateRequest = {
      parentId,
      studentEmail,
    };

    const dbInvitation = mapUiInvitationToDb({
      ...request,
      id: '',
      linkingCode,
      expiresAt: expiresAt.toISOString(),
      usedAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    const invitation = await parentStudentInvitationRepository.createInvitation(dbInvitation);

    const functionsUrl = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, '') + '/functions/v1';
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        const res = await fetch(`${functionsUrl}/send-parent-invitation-email`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`,
            'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY || '',
          },
          body: JSON.stringify({ studentEmail, linkingCode }),
        });
        const result = await res.json().catch(() => ({}));
        if (!(result as { sent?: boolean }).sent && (result as { error?: string }).error) {
          console.warn('[parentService] Invitation email not sent:', (result as { error?: string }).error);
        }
      }
    } catch (err) {
      console.warn('[parentService] Failed to send invitation email:', err);
    }

    return mapDbInvitationToUi(invitation);
  } catch (error) {
    console.error('[parentService] Error sending student invitation:', error);
    throw error;
  }
}

/**
 * Link student using invitation code
 * Validates code and creates parent-student link
 * @param parentId The parent ID
 * @param linkingCode The 6-digit linking code
 * @returns The created link
 */
export async function linkStudentWithCode(
  parentId: string,
  linkingCode: string
): Promise<UIParentStudentLink> {
  try {
    // Validate code format
    if (!/^\d{6}$/.test(linkingCode)) {
      throw new Error('Invalid code format. Code must be 6 digits.');
    }

    // Get invitation by code
    const invitation = await parentStudentInvitationRepository.getInvitationByCode(linkingCode);
    if (!invitation) {
      throw new Error('Invalid code. Please check and try again.');
    }

    // Verify invitation belongs to this parent
    if (invitation.parent_id !== parentId) {
      throw new Error('This code does not belong to you.');
    }

    // Check if code is valid (not expired, not used)
    const isValid = await parentStudentInvitationRepository.isValidCode(linkingCode);
    if (!isValid) {
      if (invitation.used_at) {
        throw new Error('This code has already been used.');
      }
      throw new Error('Code has expired. Please send a new invitation.');
    }

    // Get student by email
    const student = await profileRepository.getProfileByEmail(invitation.student_email);
    if (!student) {
      throw new Error('Student account not found.');
    }

    // Check if link already exists
    const existingLink = await parentStudentLinkRepository.getLinkByParentAndStudent(
      parentId,
      student.id
    );
    if (existingLink) {
      throw new Error('Student is already linked to your account.');
    }

    // Create link
    const dbLink = mapUiLinkToDb({
      id: '',
      parentId,
      studentId: student.id,
      invitationId: invitation.id,
      linkedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      studentName: null,
      studentEmail: null,
    });

    const link = await parentStudentLinkRepository.createLink(dbLink);

    // Mark invitation as used
    await parentStudentInvitationRepository.markInvitationAsUsed(invitation.id);

    // Populate display fields
    const uiLink = mapDbLinkToUi(link);
    uiLink.studentName = `${student.first_name || ''} ${student.last_name || ''}`.trim() || student.contact_email || null;
    uiLink.studentEmail = invitation.student_email;

    return uiLink;
  } catch (error) {
    console.error('[parentService] Error linking student with code:', error);
    throw error;
  }
}

/**
 * Get all linked students for a parent
 * @param parentId The parent ID
 * @returns Array of links with student information
 */
export async function getLinkedStudents(parentId: string): Promise<UIParentStudentLink[]> {
  try {
    const links = await parentStudentLinkRepository.getLinksByParentId(parentId);
    
    // Populate display fields
    const uiLinks = await Promise.all(
      links.map(async (link) => {
        const uiLink = mapDbLinkToUi(link);
        const student = await profileRepository.getProfile(link.student_id);
        if (student) {
          uiLink.studentName = `${student.first_name || ''} ${student.last_name || ''}`.trim() || student.contact_email || null;
          uiLink.studentEmail = student.contact_email || null;
        }
        return uiLink;
      })
    );

    return uiLinks;
  } catch (error) {
    console.error('[parentService] Error getting linked students:', error);
    throw error;
  }
}

/**
 * Unlink a student from parent
 * @param parentId The parent ID
 * @param studentId The student ID
 */
export async function unlinkStudent(parentId: string, studentId: string): Promise<void> {
  try {
    await parentStudentLinkRepository.deleteLinkByParentAndStudent(parentId, studentId);
  } catch (error) {
    console.error('[parentService] Error unlinking student:', error);
    throw error;
  }
}

/**
 * Get strict mode settings for a parent-student pair
 * @param parentId The parent ID
 * @param studentId The student ID
 * @returns The settings or null if not found
 */
export async function getStrictModeSettings(
  parentId: string,
  studentId: string
): Promise<UIParentStrictModeSettings | null> {
  try {
    const settings = await parentStrictModeRepository.getSettingsByParentAndStudent(
      parentId,
      studentId
    );
    if (!settings) {
      return null;
    }

    const uiSettings = mapDbStrictModeToUi(settings);
    
    // Populate display field
    const student = await profileRepository.getProfile(studentId);
    if (student) {
      uiSettings.studentName = `${student.first_name || ''} ${student.last_name || ''}`.trim() || student.contact_email || null;
    }

    return uiSettings;
  } catch (error) {
    console.error('[parentService] Error getting strict mode settings:', error);
    throw error;
  }
}

/**
 * Toggle strict mode for a student
 * @param parentId The parent ID
 * @param studentId The student ID
 * @param enabled Whether strict mode should be enabled
 * @returns The updated settings
 */
export async function toggleStrictMode(
  parentId: string,
  studentId: string,
  enabled: boolean
): Promise<UIParentStrictModeSettings> {
  try {
    const existing = await parentStrictModeRepository.getSettingsByParentAndStudent(
      parentId,
      studentId
    );

    const updateData: Partial<UIParentStrictModeSettings> = {
      parentId,
      studentId,
      strictModeEnabled: enabled,
      enabledAt: enabled ? new Date().toISOString() : null,
      disabledAt: enabled ? null : new Date().toISOString(),
    };

    if (existing) {
      const dbUpdate = mapUiStrictModeToDb({
        ...mapDbStrictModeToUi(existing),
        ...updateData,
      });
      const updated = await parentStrictModeRepository.updateSettings(
        parentId,
        studentId,
        dbUpdate
      );
      return mapDbStrictModeToUi(updated);
    } else {
      const dbSettings = mapUiStrictModeToDb({
        id: '',
        parentId,
        studentId,
        strictModeEnabled: enabled,
        enabledAt: enabled ? new Date().toISOString() : null,
        disabledAt: enabled ? null : new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        studentName: null,
      });
      const created = await parentStrictModeRepository.upsertSettings(dbSettings);
      return mapDbStrictModeToUi(created);
    }
  } catch (error) {
    console.error('[parentService] Error toggling strict mode:', error);
    throw error;
  }
}

/**
 * Get authenticity dashboard data for a student
 * Calculates overall authenticity score from all threads
 * @param parentId The parent ID
 * @param studentId The student ID
 * @returns The dashboard data
 */
export async function getStudentAuthenticityDashboard(
  parentId: string,
  studentId: string
): Promise<UIAuthenticityDashboard> {
  try {
    // Verify link exists
    const link = await parentStudentLinkRepository.getLinkByParentAndStudent(parentId, studentId);
    if (!link) {
      throw new Error('Student is not linked to this parent account');
    }

    // Get student profile
    const student = await profileRepository.getProfile(studentId);
    if (!student) {
      throw new Error('Student not found');
    }

    // Get strict mode settings
    const strictMode = await getStrictModeSettings(parentId, studentId);

    // Get all threads for the student
    const threads = await getThreads(studentId);
    
    // Calculate overall authenticity score (weighted average of thread scores)
    let totalScore = 0;
    let totalWeight = 0;
    const threadsWithScores: UIGeneralChatThread[] = [];
    
    threads.forEach((thread) => {
      if (thread.authenticityScore !== null && thread.authenticityScore !== undefined) {
        // Weight by recency (more recent threads have higher weight)
        const daysSinceUpdate = Math.max(1, Math.floor(
          (Date.now() - new Date(thread.updatedAt).getTime()) / (1000 * 60 * 60 * 24)
        ));
        const weight = 1 / daysSinceUpdate; // More recent = higher weight
        
        totalScore += thread.authenticityScore * weight;
        totalWeight += weight;
      }
      threadsWithScores.push(thread);
    });
    
    // Calculate overall score (default to initial score if no threads)
    const overallScore = totalWeight > 0 
      ? Math.round(totalScore / totalWeight)
      : AUTHENTICITY_SCORE_CONFIG.INITIAL_SCORE;
    
    // Clamp score to valid range
    const clampedScore = Math.max(
      AUTHENTICITY_SCORE_CONFIG.MIN_SCORE,
      Math.min(AUTHENTICITY_SCORE_CONFIG.MAX_SCORE, overallScore)
    );

    // Get recent activity (last 5 threads sorted by updatedAt)
    const recentActivity = threadsWithScores
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, 5)
      .map((thread) => ({
        threadId: thread.id,
        threadTitle: thread.title || 'Untitled Chat',
        lastMessageAt: thread.updatedAt,
        authenticityScore: thread.authenticityScore || AUTHENTICITY_SCORE_CONFIG.INITIAL_SCORE,
      }));

    return {
      studentId,
      studentName: `${student.first_name || ''} ${student.last_name || ''}`.trim() || student.contact_email || 'Student',
      authenticityScore: clampedScore,
      threads: threadsWithScores,
      strictModeEnabled: strictMode?.strictModeEnabled || false,
      recentActivity,
    };
  } catch (error) {
    console.error('[parentService] Error getting authenticity dashboard:', error);
    throw error;
  }
}

/**
 * Get student threads (read-only for parent)
 * @param parentId The parent ID
 * @param studentId The student ID
 * @returns Array of threads
 */
export async function getStudentThreads(
  parentId: string,
  studentId: string
): Promise<UIGeneralChatThread[]> {
  try {
    // Verify link exists
    const link = await parentStudentLinkRepository.getLinkByParentAndStudent(parentId, studentId);
    if (!link) {
      throw new Error('Student is not linked to this parent account');
    }

    // Get threads using generalChatService
    const threads = await getThreads(studentId);
    return threads;
  } catch (error) {
    console.error('[parentService] Error getting student threads:', error);
    throw error;
  }
}

/** Per-subject metrics for parent child dashboard (combined view grouped by subject). */
export interface UIChildDashboardSubject {
  boardGradeSubjectId: string;
  subjectName: string;
  grade?: number;
  metrics: UIStudentClassMetrics | null;
}

/**
 * Get learning dashboard metrics for a linked child, grouped by subject.
 * Returns one entry per subject the child is assigned (school/grade); each has metrics or null.
 */
export async function getChildDashboardMetrics(
  parentId: string,
  studentId: string
): Promise<UIChildDashboardSubject[]> {
  try {
    const link = await parentStudentLinkRepository.getLinkByParentAndStudent(parentId, studentId);
    if (!link) {
      throw new Error('Child is not linked to this parent account');
    }

    const student = await profileRepository.getProfile(studentId);
    if (!student) {
      throw new Error('Student not found');
    }

    const schoolId = student.school_id ?? undefined;
    const grade = student.grade ?? undefined;
    if (!schoolId || grade == null) {
      return [];
    }

    const subjects = await getSubjectsByGradeBySchoolByStatus(schoolId, grade, 'active');
    if (!subjects.length) {
      return [];
    }

    const results: UIChildDashboardSubject[] = await Promise.all(
      subjects.map(async (subject) => {
        const metrics = await getStudentMetricsForUser(studentId, subject.id);
        return {
          boardGradeSubjectId: subject.id,
          subjectName: subject.title,
          grade: subject.board_grade_id ? undefined : grade,
          metrics,
        };
      })
    );

    return results;
  } catch (error) {
    console.error('[parentService] Error getting child dashboard metrics:', error);
    throw error;
  }
}


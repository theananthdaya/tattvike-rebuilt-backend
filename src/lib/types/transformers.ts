/**
 * Data transformation utilities
 * Converts between database and UI models
 */

import type { Profiles, StudentTopicConceptProgress, StudentTopicRevisionChatMessages, UserRole } from './dataModels';
import type { UiProfile, UiConceptProgress, UiChatMessage } from './uiModels';

export const transformers = {
  toUi: {
    profile: (db: Profiles): UiProfile => ({
      id: db.id,
      firstName: db.first_name,
      lastName: db.last_name,
      avatarUrl: db.avatar_url,
      role: db.role,
      grade: db.grade,
      createdAt: db.created_at,
      updatedAt: db.updated_at
    }),

    conceptProgress: (db: StudentTopicConceptProgress): UiConceptProgress => ({
      id: db.id,
      userId: db.user_id,
      topicId: db.board_grade_subject_lesson_topic_id,
      conceptId: db.board_grade_subject_lesson_topic_concept_id,
      isReviewed: db.is_reviewed,
      reviewedAt: db.reviewed_at
    }),

    chatMessage: (db: StudentTopicRevisionChatMessages): UiChatMessage => ({
      id: db.id,
      sender: db.sender,
      content: db.content,
      timestamp: new Date(db.created_at),
      isHighlighted: db.is_highlighted,
      suggestedQuestions: db.suggested_questions
    })
  },

  toDb: {
    profile: (ui: UiProfile): Profiles => ({
      id: ui.id,
      first_name: ui.firstName,
      last_name: ui.lastName,
      avatar_url: ui.avatarUrl,
      role: ui.role as UserRole,
      grade: ui.grade,
      created_at: ui.createdAt,
      updated_at: ui.updatedAt
    }),

    conceptProgress: (ui: UiConceptProgress): StudentTopicConceptProgress => ({
      id: ui.id,
      user_id: ui.userId,
      board_grade_subject_lesson_topic_id: ui.topicId,
      board_grade_subject_lesson_topic_concept_id: ui.conceptId,
      is_reviewed: ui.isReviewed,
      reviewed_at: ui.reviewedAt,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }),

    chatMessage: (ui: UiChatMessage): StudentTopicRevisionChatMessages => ({
      id: ui.id || crypto.randomUUID(),
      user_id: '', // This should be provided by the context
      topic_id: '', // This should be provided by the context
      is_exam_topic: false, // This should be provided by the context
      sender: ui.sender,
      content: ui.content,
      is_highlighted: ui.isHighlighted,
      suggested_questions: ui.suggestedQuestions,
      created_at: ui.timestamp.toISOString(),
      updated_at: ui.timestamp.toISOString()
    })
  }
};
# Smart Learning Recommendations - Step-by-Step Implementation Plan

## Overview
This document breaks down the AI-first LLM-based Smart Learning Recommendations implementation into manageable steps, starting from database changes and progressing through to UI components.

**Approach**: Each step requires confirmation before proceeding to the next.

---

## Step 1: Database Schema - Performance Metrics Table

### Files to Create
- `migrations/create_student_performance_metrics_table.sql`

### SQL Migration
```sql
-- Create student_performance_metrics table
CREATE TABLE IF NOT EXISTS student_performance_metrics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  subject_id UUID REFERENCES board_grade_subjects(id),
  topic_id UUID REFERENCES board_grade_subject_lesson_topics(id),
  
  -- Practice metrics
  practice_accuracy DECIMAL(5,2), -- Average accuracy %
  practice_attempts INTEGER DEFAULT 0,
  last_practice_score DECIMAL(5,2),
  last_practice_date TIMESTAMP WITH TIME ZONE,
  
  -- Exam metrics
  exam_practice_scores DECIMAL(5,2)[], -- Array of scores
  average_exam_score DECIMAL(5,2),
  exam_readiness_trend VARCHAR(20) CHECK (exam_readiness_trend IN ('improving', 'stable', 'declining')),
  
  -- Time metrics
  average_time_per_topic INTEGER, -- minutes
  total_time_spent INTEGER, -- minutes
  
  -- Mastery
  mastery_level VARCHAR(20) CHECK (mastery_level IN ('mastered', 'proficient', 'developing', 'needs-work')),
  last_reviewed_at TIMESTAMP WITH TIME ZONE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  UNIQUE(user_id, topic_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_performance_user ON student_performance_metrics(user_id);
CREATE INDEX IF NOT EXISTS idx_performance_topic ON student_performance_metrics(topic_id);
CREATE INDEX IF NOT EXISTS idx_performance_subject ON student_performance_metrics(subject_id);
CREATE INDEX IF NOT EXISTS idx_performance_user_subject ON student_performance_metrics(user_id, subject_id);

-- Comments
COMMENT ON TABLE student_performance_metrics IS 'Stores performance metrics for each student-topic combination';
COMMENT ON COLUMN student_performance_metrics.practice_accuracy IS 'Average accuracy percentage across all practice sessions for this topic';
COMMENT ON COLUMN student_performance_metrics.exam_readiness_trend IS 'Trend in exam readiness: improving, stable, or declining';
COMMENT ON COLUMN student_performance_metrics.mastery_level IS 'Current mastery level: mastered, proficient, developing, or needs-work';
```

### Tasks
- [ ] Create migration file
- [ ] Review SQL schema
- [ ] Test migration locally
- [ ] Apply migration to database

### Deliverables
- Migration file created
- Table created in database
- Indexes created

**Status**: ⏳ Awaiting Confirmation

---

## Step 2: Database Schema - Learning Patterns Table

### Files to Create
- `migrations/create_student_learning_patterns_table.sql`

### SQL Migration
```sql
-- Create student_learning_patterns table
CREATE TABLE IF NOT EXISTS student_learning_patterns (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  
  -- Velocity
  learning_velocity DECIMAL(5,2), -- Topics per week
  average_time_per_topic INTEGER, -- minutes
  
  -- Preferences
  preferred_study_times TIME[], -- Array of preferred time slots
  subject_preferences JSONB, -- {subjectId: enjoymentScore} e.g., {"uuid1": 8.5, "uuid2": 7.2}
  
  -- Consistency
  consistency_score DECIMAL(5,2) CHECK (consistency_score >= 0 AND consistency_score <= 100), -- 0-100
  study_days_per_week INTEGER CHECK (study_days_per_week >= 0 AND study_days_per_week <= 7),
  average_session_duration INTEGER, -- minutes
  
  -- Adaptation
  difficulty_adaptation_score DECIMAL(5,2), -- How well handles difficult topics (0-10)
  
  calculated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  UNIQUE(user_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_patterns_user ON student_learning_patterns(user_id);
CREATE INDEX IF NOT EXISTS idx_patterns_updated ON student_learning_patterns(updated_at);

-- Comments
COMMENT ON TABLE student_learning_patterns IS 'Stores learning patterns and preferences for each student';
COMMENT ON COLUMN student_learning_patterns.learning_velocity IS 'Average number of topics completed per week';
COMMENT ON COLUMN student_learning_patterns.subject_preferences IS 'JSON object mapping subject IDs to enjoyment scores (0-10)';
COMMENT ON COLUMN student_learning_patterns.consistency_score IS 'Score from 0-100 indicating how consistent the student''s study habits are';
```

### Tasks
- [ ] Create migration file
- [ ] Review SQL schema
- [ ] Test migration locally
- [ ] Apply migration to database

### Deliverables
- Migration file created
- Table created in database
- Indexes created

**Status**: ⏳ Awaiting Confirmation

---

## Step 3: Database Schema - Recommendation History Table

### Files to Create
- `migrations/create_recommendation_history_table.sql`

### SQL Migration
```sql
-- Create recommendation_history table
CREATE TABLE IF NOT EXISTS recommendation_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  recommendation_id VARCHAR(255) NOT NULL, -- From LearningRecommendation.id
  recommendation_type VARCHAR(50) CHECK (recommendation_type IN ('revision', 'practice', 'exam-prep', 'catch-up', 'preparation', 'spaced-repetition')),
  subject_id UUID REFERENCES board_grade_subjects(id),
  topic_id UUID REFERENCES board_grade_subject_lesson_topics(id),
  
  -- Display tracking
  shown_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  clicked_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  
  -- Outcome tracking
  was_useful BOOLEAN,
  student_feedback VARCHAR(20) CHECK (student_feedback IN ('helpful', 'not-helpful', 'skip')),
  
  -- Context snapshot
  context_snapshot JSONB, -- Store context when recommendation was shown
  -- Example: {"source": "ai", "availableTime": 60, "energyLevel": "medium", "daysUntilExam": 7}
  
  -- Source tracking
  source VARCHAR(20) CHECK (source IN ('ai', 'rule-based')), -- Which system generated this
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_recommendation_history_user ON recommendation_history(user_id);
CREATE INDEX IF NOT EXISTS idx_recommendation_history_shown ON recommendation_history(shown_at);
CREATE INDEX IF NOT EXISTS idx_recommendation_history_user_shown ON recommendation_history(user_id, shown_at DESC);
CREATE INDEX IF NOT EXISTS idx_recommendation_history_recommendation_id ON recommendation_history(recommendation_id);

-- Comments
COMMENT ON TABLE recommendation_history IS 'Tracks recommendation display, interaction, and outcomes';
COMMENT ON COLUMN recommendation_history.context_snapshot IS 'JSON snapshot of student context when recommendation was shown';
COMMENT ON COLUMN recommendation_history.source IS 'Whether recommendation was generated by AI or rule-based system';
```

### Tasks
- [ ] Create migration file
- [ ] Review SQL schema
- [ ] Test migration locally
- [ ] Apply migration to database

### Deliverables
- Migration file created
- Table created in database
- Indexes created

**Status**: ⏳ Awaiting Confirmation

---

## Step 3.5: Database Schema - Recommendation Daily Cache Table

### ⚠️ NEW STEP ADDED FOR DAILY CACHING

### Files to Create
- `migrations/create_recommendation_daily_cache_table.sql`

### SQL Migration
```sql
-- Create recommendation_daily_cache table for daily caching
-- One row per user - always UPDATE, never create multiple rows
CREATE TABLE IF NOT EXISTS public.recommendation_daily_cache (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  
  -- Cached recommendations (stored as JSONB)
  recommendations jsonb NOT NULL, -- Array of LearningRecommendation objects
  source text NOT NULL CHECK (source IN ('ai', 'rule-based')),
  
  -- Daily tracking
  generated_date date NOT NULL, -- YYYY-MM-DD format for daily comparison
  generated_type text NOT NULL CHECK (generated_type IN ('auto', 'manual')),
  -- 'auto' = Generated automatically on first login of the day
  -- 'manual' = Generated when user clicks regenerate button
  
  -- Metadata
  ai_confidence numeric(3,2) NULL, -- 0.00-1.00 if source is 'ai'
  fallback_reason text NULL, -- Reason if rule-based was used
  
  -- Standard fields
  created_at timestamp without time zone NULL DEFAULT now(),
  updated_at timestamp without time zone NULL DEFAULT now(),
  created_by uuid NOT NULL, -- User ID (always the user who owns the recommendations)
  
  CONSTRAINT recommendation_daily_cache_pkey PRIMARY KEY (id),
  CONSTRAINT recommendation_daily_cache_user_id_fkey 
    FOREIGN KEY (user_id)
    REFERENCES public.profiles(id)
    ON DELETE CASCADE,
  CONSTRAINT recommendation_daily_cache_created_by_fkey
    FOREIGN KEY (created_by)
    REFERENCES public.profiles(id)
    ON DELETE CASCADE,
  CONSTRAINT recommendation_daily_cache_user_unique UNIQUE (user_id)
  -- One row per user - always UPDATE, never INSERT multiple rows
) TABLESPACE pg_default;

-- Index for fast user lookup
CREATE INDEX IF NOT EXISTS idx_recommendation_cache_user 
  ON public.recommendation_daily_cache(user_id);

-- Comments
COMMENT ON TABLE public.recommendation_daily_cache IS 'Stores daily cached recommendations - one row per user. Always UPDATE existing row, never create multiple rows. Saves AI costs and improves performance.';
COMMENT ON COLUMN public.recommendation_daily_cache.generated_date IS 'Date in YYYY-MM-DD format for daily comparison. If different from CURRENT_DATE, regenerate recommendations.';
COMMENT ON COLUMN public.recommendation_daily_cache.generated_type IS 'How recommendations were generated: auto (on first login) or manual (user clicked regenerate button)';
COMMENT ON COLUMN public.recommendation_daily_cache.recommendations IS 'JSONB array of LearningRecommendation objects';
COMMENT ON COLUMN public.recommendation_daily_cache.created_by IS 'User ID - always the user who owns these recommendations';
```

### Tasks
- [ ] Create migration file
- [ ] Review SQL schema
- [ ] Test migration locally
- [ ] Apply migration to database

### Deliverables
- Migration file created
- Table created in database
- Indexes created for performance

**Status**: ⏳ Awaiting Confirmation

---

## Step 4: Database Schema - User Preferences (AI Recommendations)

### ⚠️ STEP CANCELLED

**Decision**: No user opt-in/preference needed for AI recommendations.
- AI recommendations are **always enabled at product level**
- **Always AI-first** approach (no user choice)
- No database changes needed for user preferences

**Implementation Note**: 
- AI recommendations will be controlled by feature flags at product level (if needed)
- No user-level preference storage required
- System will always try AI first, fallback to rules if AI unavailable

**Status**: ✅ Cancelled - Not Needed

---

## Step 5: Repository Layer - Performance Metrics Repository

### Files to Create
- `src/repositories/interfaces/PerformanceMetricsRepository.ts`
- `src/repositories/implementations/PerformanceMetricsRepositoryImpl.ts`

### Interface
```typescript
// src/repositories/interfaces/PerformanceMetricsRepository.ts
export interface PerformanceMetricsRepository {
  // CRUD operations
  createOrUpdateMetrics(metrics: CreatePerformanceMetricsInput): Promise<PerformanceMetrics>;
  getMetricsByUserId(userId: string): Promise<PerformanceMetrics[]>;
  getMetricsByUserAndTopic(userId: string, topicId: string): Promise<PerformanceMetrics | null>;
  getMetricsByUserAndSubject(userId: string, subjectId: string): Promise<PerformanceMetrics[]>;
  
  // Aggregations
  getAverageAccuracyBySubject(userId: string, subjectId: string): Promise<number>;
  getTotalPracticeAttempts(userId: string, topicId: string): Promise<number>;
  getMasteryLevel(userId: string, topicId: string): Promise<string | null>;
}

export interface PerformanceMetrics {
  id: string;
  userId: string;
  subjectId?: string;
  topicId?: string;
  practiceAccuracy?: number;
  practiceAttempts: number;
  lastPracticeScore?: number;
  lastPracticeDate?: Date;
  examPracticeScores?: number[];
  averageExamScore?: number;
  examReadinessTrend?: 'improving' | 'stable' | 'declining';
  averageTimePerTopic?: number;
  totalTimeSpent?: number;
  masteryLevel?: 'mastered' | 'proficient' | 'developing' | 'needs-work';
  lastReviewedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreatePerformanceMetricsInput {
  userId: string;
  subjectId?: string;
  topicId?: string;
  practiceAccuracy?: number;
  practiceAttempts?: number;
  lastPracticeScore?: number;
  lastPracticeDate?: Date;
  examPracticeScores?: number[];
  averageExamScore?: number;
  examReadinessTrend?: 'improving' | 'stable' | 'declining';
  averageTimePerTopic?: number;
  totalTimeSpent?: number;
  masteryLevel?: 'mastered' | 'proficient' | 'developing' | 'needs-work';
  lastReviewedAt?: Date;
}
```

### Implementation Tasks
- [ ] Create interface file
- [ ] Create implementation file
- [ ] Implement CRUD operations
- [ ] Implement aggregation methods
- [ ] Add error handling
- [ ] Add logging
- [ ] Write unit tests

### Deliverables
- Repository interface defined
- Repository implementation complete
- Tests passing

**Status**: ⏳ Awaiting Confirmation

---

## Step 6: Repository Layer - Learning Patterns Repository

### Files to Create
- `src/repositories/interfaces/LearningPatternsRepository.ts`
- `src/repositories/implementations/LearningPatternsRepositoryImpl.ts`

### Interface
```typescript
// src/repositories/interfaces/LearningPatternsRepository.ts
export interface LearningPatternsRepository {
  createOrUpdatePatterns(patterns: CreateLearningPatternsInput): Promise<LearningPatterns>;
  getPatternsByUserId(userId: string): Promise<LearningPatterns | null>;
  deletePatterns(userId: string): Promise<void>;
}

export interface LearningPatterns {
  id: string;
  userId: string;
  learningVelocity?: number;
  averageTimePerTopic?: number;
  preferredStudyTimes?: string[];
  subjectPreferences?: Record<string, number>;
  consistencyScore?: number;
  studyDaysPerWeek?: number;
  averageSessionDuration?: number;
  difficultyAdaptationScore?: number;
  calculatedAt: Date;
  updatedAt: Date;
}

export interface CreateLearningPatternsInput {
  userId: string;
  learningVelocity?: number;
  averageTimePerTopic?: number;
  preferredStudyTimes?: string[];
  subjectPreferences?: Record<string, number>;
  consistencyScore?: number;
  studyDaysPerWeek?: number;
  averageSessionDuration?: number;
  difficultyAdaptationScore?: number;
}
```

### Implementation Tasks
- [ ] Create interface file
- [ ] Create implementation file
- [ ] Implement CRUD operations
- [ ] Handle JSONB fields (subjectPreferences)
- [ ] Handle array fields (preferredStudyTimes)
- [ ] Add error handling
- [ ] Add logging
- [ ] Write unit tests

### Deliverables
- Repository interface defined
- Repository implementation complete
- Tests passing

**Status**: ⏳ Awaiting Confirmation

---

## Step 7: Repository Layer - Recommendation History Repository

### Files to Create
- `src/repositories/interfaces/RecommendationHistoryRepository.ts`
- `src/repositories/implementations/RecommendationHistoryRepositoryImpl.ts`

### Interface
```typescript
// src/repositories/interfaces/RecommendationHistoryRepository.ts
export interface RecommendationHistoryRepository {
  createHistory(history: CreateRecommendationHistoryInput): Promise<RecommendationHistory>;
  trackShown(userId: string, recommendationId: string, context: Record<string, any>): Promise<void>;
  trackClicked(userId: string, recommendationId: string): Promise<void>;
  trackCompleted(userId: string, recommendationId: string, outcome: RecommendationOutcome): Promise<void>;
  getRecentRecommendations(userId: string, limit?: number): Promise<RecommendationHistory[]>;
  getRecommendationHistory(userId: string, recommendationId: string): Promise<RecommendationHistory | null>;
}

export interface RecommendationHistory {
  id: string;
  userId: string;
  recommendationId: string;
  recommendationType?: 'revision' | 'practice' | 'exam-prep' | 'catch-up' | 'preparation' | 'spaced-repetition';
  subjectId?: string;
  topicId?: string;
  shownAt: Date;
  clickedAt?: Date;
  completedAt?: Date;
  wasUseful?: boolean;
  studentFeedback?: 'helpful' | 'not-helpful' | 'skip';
  contextSnapshot?: Record<string, any>;
  source?: 'ai' | 'rule-based';
  createdAt: Date;
}

export interface CreateRecommendationHistoryInput {
  userId: string;
  recommendationId: string;
  recommendationType?: string;
  subjectId?: string;
  topicId?: string;
  contextSnapshot?: Record<string, any>;
  source?: 'ai' | 'rule-based';
}

export interface RecommendationOutcome {
  wasUseful: boolean;
  feedback?: 'helpful' | 'not-helpful' | 'skip';
  actualTimeSpent?: number;
  completedSuccessfully: boolean;
}
```

### Implementation Tasks
- [ ] Create interface file
- [ ] Create implementation file
- [ ] Implement tracking methods
- [ ] Handle JSONB context snapshot
- [ ] Add query methods for recent recommendations
- [ ] Add error handling
- [ ] Add logging
- [ ] Write unit tests

### Deliverables
- Repository interface defined
- Repository implementation complete
- Tests passing

**Status**: ⏳ Awaiting Confirmation

---

## Step 8: Service Layer - Performance Metrics Service

### Files to Create
- `src/services/performanceMetricsService.ts`

### Service Interface
```typescript
// src/services/performanceMetricsService.ts
export interface PerformanceMetrics {
  // Practice performance
  practiceAccuracy: number;
  practiceAttempts: number;
  lastPracticeScore?: number;
  
  // Exam performance
  examPracticeScores: number[];
  averageExamScore?: number;
  examReadinessTrend?: 'improving' | 'stable' | 'declining';
  
  // Topic-level performance
  topicPerformance: Record<string, {
    accuracy: number;
    attempts: number;
    timeSpent: number;
    lastReviewed: Date;
    masteryLevel: 'mastered' | 'proficient' | 'developing' | 'needs-work';
  }>;
}

export async function calculatePerformanceMetrics(userId: string): Promise<PerformanceMetrics>;
export async function updateTopicPerformance(userId: string, topicId: string, data: UpdateTopicPerformanceInput): Promise<void>;
export async function updateExamPerformance(userId: string, examId: string, score: number): Promise<void>;
```

### Implementation Tasks
- [ ] Create service file
- [ ] Implement calculatePerformanceMetrics()
  - Aggregate data from practice sessions
  - Calculate accuracy trends
  - Determine mastery levels
  - Calculate exam readiness trends
- [ ] Implement updateTopicPerformance()
  - Update metrics when practice completed
  - Recalculate mastery level
- [ ] Implement updateExamPerformance()
  - Track exam practice scores
  - Calculate trends
- [ ] Add caching (optional)
- [ ] Add error handling
- [ ] Add logging
- [ ] Write unit tests

### Deliverables
- Performance metrics service complete
- Can calculate and update performance metrics
- Tests passing

**Status**: ⏳ Awaiting Confirmation

---

## Step 9: Service Layer - Learning Patterns Service

### Files to Create
- `src/services/learningPatternsService.ts`

### Service Interface
```typescript
// src/services/learningPatternsService.ts
export interface LearningPatterns {
  averageTimePerTopic: number;
  learningVelocity: number; // Topics per week
  preferredStudyTimes: string[];
  subjectPreferences: Record<string, number>;
  difficultyAdaptation: number;
  consistencyScore: number;
}

export async function analyzeLearningPatterns(userId: string): Promise<LearningPatterns>;
export async function updateLearningPatterns(userId: string): Promise<void>;
```

### Implementation Tasks
- [ ] Create service file
- [ ] Implement analyzeLearningPatterns()
  - Calculate learning velocity (topics per week)
  - Calculate average time per topic
  - Analyze preferred study times
  - Calculate subject preferences
  - Calculate consistency score
  - Calculate difficulty adaptation score
- [ ] Implement updateLearningPatterns()
  - Recalculate and save patterns
- [ ] Add caching (daily refresh)
- [ ] Add error handling
- [ ] Add logging
- [ ] Write unit tests

### Deliverables
- Learning patterns service complete
- Can analyze and update learning patterns
- Tests passing

**Status**: ⏳ Awaiting Confirmation

---

## Step 10: Service Layer - Contextual Data Service

### Files to Create
- `src/services/contextualDataService.ts`

### Service Interface
```typescript
// src/services/contextualDataService.ts
export interface ContextualData {
  availableStudyTime: number; // Minutes available today
  energyLevel: 'high' | 'medium' | 'low';
  upcomingDeadlines: Array<{
    type: 'exam' | 'assignment' | 'teaching-schedule';
    date: Date;
    subjectId: string;
    priority: number;
  }>;
  recentActivity: {
    lastStudySession: Date;
    topicsCompletedToday: number;
    practiceSessionsToday: number;
  };
}

export async function getContextualData(userId: string): Promise<ContextualData>;
```

### Implementation Tasks
- [ ] Create service file
- [ ] Implement getContextualData()
  - Calculate available study time (from user preferences or default)
  - Estimate energy level based on time of day
  - Get upcoming deadlines (exams, teaching schedule)
  - Get recent activity (last session, today's progress)
- [ ] Add error handling
- [ ] Add logging
- [ ] Write unit tests

### Deliverables
- Contextual data service complete
- Can gather contextual information
- Tests passing

**Status**: ⏳ Awaiting Confirmation

---

## Step 11: Service Layer - Student Data Aggregation Service

### Files to Create
- `src/services/studentDataService.ts`

### Service Interface
```typescript
// src/services/studentDataService.ts
export interface StudentData {
  profile: {
    userId: string;
    firstName: string;
    grade: number;
    schoolId: string;
    subjects: Subject[];
  };
  performance: PerformanceMetrics;
  patterns: LearningPatterns;
  context: ContextualData;
  exam?: ExamContext;
  schedule?: {
    topicsScheduledToday: Topic[];
    topicsScheduledThisWeek: Topic[];
    topicsScheduledNextWeek: Topic[];
  };
  activity: {
    lastStudySession: Date;
    topicsCompletedToday: number;
    practiceSessionsToday: number;
    recommendationsShownRecently: string[];
  };
}

export async function gatherStudentData(userId: string): Promise<StudentData>;
```

### Implementation Tasks
- [ ] Create service file
- [ ] Implement gatherStudentData()
  - Fetch profile and subjects (parallel)
  - Fetch performance metrics
  - Fetch learning patterns
  - Fetch contextual data
  - Fetch exam context (if exists)
  - Fetch teaching schedule data
  - Fetch recent activity
  - Combine into StudentData object
- [ ] Optimize with parallel requests
- [ ] Add caching (short-term)
- [ ] Add error handling
- [ ] Add logging
- [ ] Write unit tests

### Deliverables
- Student data aggregation service complete
- Can gather all student data efficiently
- Tests passing

**Status**: ⏳ Awaiting Confirmation

---

## Step 12: Service Layer - Rule-Based Recommendation Service (Refactor)

### Files to Modify
- `src/services/recommendationService.ts` → Refactor into `src/services/ruleBasedRecommendationService.ts`

### Service Interface
```typescript
// src/services/ruleBasedRecommendationService.ts
export async function generateRuleBasedRecommendations(
  userId: string,
  studentData: StudentData
): Promise<LearningRecommendation[]>;
```

### Implementation Tasks
- [ ] Create new service file
- [ ] Move existing rule-based logic from recommendationService.ts
- [ ] Refactor to use StudentData instead of individual fetches
- [ ] Keep all existing rules and logic intact
- [ ] Add error handling
- [ ] Add logging
- [ ] Update tests

### Deliverables
- Rule-based service refactored
- Works independently
- Tests passing

**Status**: ⏳ Awaiting Confirmation

---

## Step 13: Service Layer - AI Recommendation Service

### Files to Create
- `src/services/aiRecommendationService.ts`

### Service Interface
```typescript
// src/services/aiRecommendationService.ts
export interface AIRecommendationRequest {
  studentProfile: {
    userId: string;
    firstName: string;
    grade: number;
    schoolId: string;
    subjects: Subject[];
  };
  performanceMetrics: PerformanceMetrics;
  learningPatterns: LearningPatterns;
  contextualData: ContextualData;
  examContext?: ExamContext;
  teachingSchedule?: {
    topicsScheduledToday: Topic[];
    topicsScheduledThisWeek: Topic[];
    topicsScheduledNextWeek: Topic[];
  };
  recentActivity: {
    lastStudySession: Date;
    topicsCompletedToday: number;
    practiceSessionsToday: number;
    recommendationsShownRecently: string[];
  };
}

export interface AIRecommendationResponse {
  recommendations: LearningRecommendation[];
  reasoning: string;
  confidence: number; // 0-1
}

export async function generateRecommendations(
  request: AIRecommendationRequest
): Promise<AIRecommendationResponse>;
```

### Implementation Tasks
- [ ] Create service file
- [ ] Integrate with existing LLM infrastructure (LLMServiceFactory)
- [ ] Design prompt template (from proposal)
- [ ] Implement buildPrompt() function
- [ ] Implement generateRecommendations()
  - Build comprehensive prompt
  - Call LLM service
  - Parse structured JSON response
  - Validate response structure
- [ ] Implement parseLLMResponse()
- [ ] Implement handleLLMError()
- [ ] Add retry logic
- [ ] Add error handling
- [ ] Add logging
- [ ] Write unit tests

### Deliverables
- AI recommendation service complete
- Can generate recommendations via LLM
- Tests passing

**Status**: ⏳ Awaiting Confirmation

---

## Step 14: Service Layer - Recommendation Cache Service (Daily Caching)

### ✅ DECISIONS CONFIRMED

**Key Requirement**: Generate recommendations **once per day** (on first login) and cache for the entire day to:
- **Save AI costs** (reduce API calls by ~95% for users who login multiple times)
- **Improve speed** (instant load from cache vs 1-3 second AI generation)
- **Better UX** (no loading delays on subsequent page loads)

**Caching Strategy**:
- ✅ **Option A**: Database-based caching (store in `recommendation_daily_cache` table)
- ✅ **No auto-invalidation**: Never invalidate during the day automatically
- ✅ **Manual regenerate**: User can manually regenerate via button if needed
- ✅ **Date-based regeneration**: Regenerate when date changes (check on login)

### Files to Create
- `src/services/recommendationCacheService.ts`

### Service Interface
```typescript
// src/services/recommendationCacheService.ts
export interface CachedRecommendations {
  userId: string;
  recommendations: LearningRecommendation[];
  source: 'ai' | 'rule-based';
  generatedAt: Date;
  generatedDate: string; // YYYY-MM-DD format for daily comparison
  contextHash: string;
  expiresAt: Date; // End of day (23:59:59)
}

export interface DailyCacheStatus {
  hasCacheForToday: boolean;
  cachedRecommendations: LearningRecommendation[] | null;
  source: 'ai' | 'rule-based' | null;
  generatedAt: Date | null;
  generatedDate: string; // YYYY-MM-DD format
}

/**
 * Check if recommendations were generated today for this user
 * Query: SELECT * FROM recommendation_daily_cache WHERE user_id = ?
 * Compares generated_date with CURRENT_DATE
 * Returns cached recommendations if date matches, null if needs generation
 */
export async function getDailyCachedRecommendations(
  userId: string
): Promise<DailyCacheStatus>;

/**
 * Cache recommendations for the day
 * Always UPDATE existing row (or INSERT if first time)
 * Sets generated_date = CURRENT_DATE, generated_type = 'auto' or 'manual'
 */
export async function cacheDailyRecommendations(
  userId: string,
  recommendations: LearningRecommendation[],
  source: 'ai' | 'rule-based',
  generatedType: 'auto' | 'manual'
): Promise<void>;

/**
 * Invalidate today's cache (force regeneration)
 * Used for manual regenerate button
 * Actually just triggers regeneration - no need to delete row
 */
export async function invalidateDailyCache(userId: string): Promise<void>;
```

### Implementation Strategy

**✅ CONFIRMED: Database-Based Daily Cache**
- Store in `recommendation_daily_cache` table
- Query: `WHERE user_id = ? AND generated_date = CURRENT_DATE`
- Simple date comparison: if date matches, use cache; if different, regenerate
- No auto-invalidation during the day
- Manual regenerate button for user-initiated refresh

### Implementation Tasks
- [ ] Create service file
- [ ] Implement daily date comparison logic
  - Use `YYYY-MM-DD` format for date comparison
  - Get current date: `new Date().toISOString().split('T')[0]`
  - Compare cached `generated_date` with current date
- [ ] Implement getDailyCachedRecommendations()
  - Query: `SELECT * FROM recommendation_daily_cache WHERE user_id = ?`
  - If row exists:
    - Compare `generated_date` with `CURRENT_DATE` (YYYY-MM-DD format)
    - If dates match → Return cached recommendations
    - If dates don't match → Return null (needs regeneration)
  - If row doesn't exist → Return null (needs generation - first time)
- [ ] Implement cacheDailyRecommendations()
  - Always UPDATE existing row (or INSERT if first time)
  - Use `INSERT ... ON CONFLICT (user_id) DO UPDATE` (upsert)
  - Update fields:
    - `recommendations` = new recommendations (JSONB)
    - `source` = 'ai' or 'rule-based'
    - `generated_date` = CURRENT_DATE
    - `generated_type` = 'auto' or 'manual'
    - `ai_confidence` = (if AI)
    - `fallback_reason` = (if rule-based)
    - `updated_at` = NOW()
    - `created_by` = userId (on INSERT only)
- [ ] Implement invalidateDailyCache()
  - Actually no deletion needed - just trigger regeneration
  - Or can be a no-op since regeneration will update the row anyway
  - Keep for API consistency
- [ ] Add error handling (fallback to generation if cache fails)
- [ ] Add logging (track cache hits/misses)
- [ ] Write unit tests

### Performance Considerations

**✅ Benefits**:
- **Cost Savings**: ~95% reduction in AI API calls (1 call/day vs multiple)
- **Speed**: Instant load from cache vs 1-3 second generation
- **User Experience**: No loading delays on dashboard refreshes

**✅ Implementation Simplifications**:
1. **No Context Hash Needed**: Since we never auto-invalidate, no need for context hash comparison
2. **Simple Date Comparison**: Just compare `generated_date` with current date
3. **Manual Control**: User can regenerate anytime via button if they want fresh recommendations

**⚠️ Potential Issues & Solutions**:
1. **Stale Recommendations**: If student makes significant progress during the day
   - **Solution**: User can manually regenerate via button if needed
   - **Trade-off**: Acceptable - user has control, saves costs

2. **Database Query Performance**:
   - **Solution**: Index on `(user_id, generated_date)` for fast lookups
   - **Expected**: < 10ms query time with proper index
   - **Implementation**: Already included in migration

3. **Date Comparison Logic**:
   - **Implementation**: Use `CURRENT_DATE` in SQL or compare `YYYY-MM-DD` strings
   - **Timezone**: Use server timezone or UTC consistently
   - **Edge Case**: Handle midnight boundary correctly

### Deliverables
- Daily caching service complete
- Can cache and retrieve daily recommendations
- Cache invalidation logic implemented
- Performance optimized
- Tests passing

**Status**: ✅ Decisions Confirmed - Ready for Implementation

---

## Step 15: Service Layer - Main Recommendation Service (AI-First Orchestrator)

### Files to Modify/Create
- `src/services/recommendationService.ts` (refactor to be orchestrator)

### Service Interface
```typescript
// src/services/recommendationService.ts
export interface RecommendationResult {
  recommendations: LearningRecommendation[];
  source: 'ai' | 'rule-based';
  fallbackReason?: string;
  aiConfidence?: number;
  fromCache?: boolean; // true if served from daily cache
}

export interface RecommendationOptions {
  forceRegenerate?: boolean; // Force regeneration even if cache exists
  invalidateCache?: boolean; // Invalidate cache before generating
}

export async function generateLearningRecommendations(
  userId: string,
  options?: RecommendationOptions
): Promise<RecommendationResult>;

export async function shouldUseAIForRecommendations(
  userId: string,
  studentData: StudentData
): Promise<boolean>;
// Note: Always returns true (AI-first), unless AI unavailable or insufficient data

export function validateAIRecommendations(
  aiRecommendations: LearningRecommendation[],
  studentData: StudentData
): LearningRecommendation[];
```

### Implementation Flow (with Daily Caching)

```typescript
async function generateLearningRecommendations(
  userId: string,
  options?: RecommendationOptions
): Promise<RecommendationResult> {
  
  // STEP 1: Check daily cache first (unless forceRegenerate)
  if (!options?.forceRegenerate) {
    const cacheStatus = await getDailyCachedRecommendations(userId);
    if (cacheStatus.hasCacheForToday && cacheStatus.cachedRecommendations) {
      // Return cached recommendations immediately
      return {
        recommendations: cacheStatus.cachedRecommendations,
        source: cacheStatus.source || 'rule-based',
        fromCache: true
      };
    }
    // If cache doesn't exist or date is different, cacheStatus will be null (needs regeneration)
  }
  
  // STEP 2: Gather student data (for generation)
  const studentData = await gatherStudentData(userId);
  
  // STEP 3: No context hash check needed - we never auto-invalidate
  // Date comparison in getDailyCachedRecommendations handles regeneration
  
  // STEP 5: Check if AI should be used
  const shouldUseAI = await shouldUseAIForRecommendations(userId, studentData);
  
  let recommendations: LearningRecommendation[];
  let source: 'ai' | 'rule-based';
  let aiConfidence: number | undefined;
  let fallbackReason: string | undefined;
  
  if (shouldUseAI) {
    try {
      // STEP 6a: Generate AI recommendations (PRIMARY PATH)
      const aiResponse = await aiRecommendationService.generateRecommendations({
        studentProfile: studentData.profile,
        performanceMetrics: studentData.performance,
        learningPatterns: studentData.patterns,
        contextualData: studentData.context,
        examContext: studentData.exam,
        teachingSchedule: studentData.schedule,
        recentActivity: studentData.activity
      });
      
      // STEP 7: Validate AI recommendations
      recommendations = validateAIRecommendations(
        aiResponse.recommendations,
        studentData
      );
      source = 'ai';
      aiConfidence = aiResponse.confidence;
      
    } catch (aiError) {
      console.error('AI generation failed, falling back to rules:', aiError);
      // Fall through to rule-based
      source = 'rule-based';
      fallbackReason = 'AI service error';
    }
  }
  
  // STEP 6b: Generate rule-based recommendations (FALLBACK PATH)
  if (!recommendations || source === 'rule-based') {
    recommendations = await generateRuleBasedRecommendations(
      userId,
      studentData
    );
    source = 'rule-based';
    if (!fallbackReason) {
      fallbackReason = 'AI not available or insufficient data';
    }
  }
  
  // STEP 4: Cache recommendations for the day
  // Determine generated_type: 'auto' if not forceRegenerate, 'manual' if forceRegenerate
  const generatedType = options?.forceRegenerate ? 'manual' : 'auto';
  await cacheDailyRecommendations(
    userId,
    recommendations,
    source,
    generatedType
  );
  
  // STEP 9: Return result
  return {
    recommendations,
    source,
    fallbackReason,
    aiConfidence,
    fromCache: false
  };
}
```

### Implementation Tasks
- [ ] Refactor recommendationService.ts
- [ ] Implement generateLearningRecommendations() with daily cache check
  - **First**: Check daily cache (return immediately if exists)
  - **Then**: Gather student data
  - **Then**: Generate new recommendations (AI-first with fallback)
  - **Finally**: Cache for the day
- [ ] Implement shouldUseAIForRecommendations()
  - **Always AI-first**: No user preference check (product-level feature)
  - Check feature flag (product-level, not user-level)
  - Check minimum data requirements
  - Check rate limits
  - Check API availability
- [ ] Implement validateAIRecommendations()
  - Validate structure
  - Validate priority (1-5)
  - Validate time estimate
  - Validate subject exists
  - Validate urgency
  - Validate type
- [ ] **REMOVED**: Context hash calculation (not needed - no auto-invalidation)
- [ ] Add error handling (fallback to cache or rules)
- [ ] Add logging (track cache hits, AI calls, fallbacks)
- [ ] Add performance monitoring
- [ ] Update tests

### Performance Optimizations

1. **Cache-First Strategy**: Check cache before any data gathering
   - **Benefit**: Instant response if cache exists
   - **Trade-off**: May serve slightly stale data (acceptable for daily cache)

2. **Parallel Data Fetching**: When generating new recommendations
   - **Benefit**: Reduce total generation time
   - **Implementation**: Use Promise.all() for independent fetches

3. **Lazy Context Hash Calculation**: Only calculate if cache exists
   - **Benefit**: Skip expensive hash calculation if no cache
   - **Implementation**: Calculate hash only when checking invalidation

4. **Database Indexes**: Ensure fast cache lookups
   - **Required**: Index on `(user_id, generated_date)` in recommendation_history

### Deliverables
- Main recommendation service (orchestrator) complete
- Daily cache integration working
- AI-first flow working
- Fallback working
- Performance optimized
- Tests passing

**Status**: ⏳ Awaiting Confirmation

---

## Step 16: Hooks - useLearningRecommendations (Enhanced)

### Files to Modify
- `src/hooks/useLearningRecommendations.ts`

### Hook Interface
```typescript
// src/hooks/useLearningRecommendations.ts
export interface UseLearningRecommendationsResult {
  recommendations: LearningRecommendation[];
  isLoading: boolean;
  error: Error | null;
  source: 'ai' | 'rule-based' | null;
  refetch: () => Promise<void>;
}
```

### Implementation Tasks
- [ ] Update hook to use new recommendationService
- [ ] Handle source tracking (ai vs rule-based)
- [ ] Add refetch capability
- [ ] Add error handling
- [ ] Add loading states
- [ ] Update tests

### Deliverables
- Enhanced hook complete
- Works with AI-first service
- Tests passing

**Status**: ⏳ Awaiting Confirmation

---

## Step 17: Hooks - usePerformanceMetrics

### Files to Create
- `src/hooks/usePerformanceMetrics.ts`

### Hook Interface
```typescript
// src/hooks/usePerformanceMetrics.ts
export function usePerformanceMetrics(userId: string): {
  metrics: PerformanceMetrics | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
};
```

### Implementation Tasks
- [ ] Create hook file
- [ ] Implement usePerformanceMetrics()
- [ ] Add caching
- [ ] Add error handling
- [ ] Add loading states
- [ ] Write tests

### Deliverables
- Performance metrics hook complete
- Tests passing

**Status**: ⏳ Awaiting Confirmation

---

## Step 18: Hooks - useLearningPatterns

### Files to Create
- `src/hooks/useLearningPatterns.ts`

### Hook Interface
```typescript
// src/hooks/useLearningPatterns.ts
export function useLearningPatterns(userId: string): {
  patterns: LearningPatterns | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
};
```

### Implementation Tasks
- [ ] Create hook file
- [ ] Implement useLearningPatterns()
- [ ] Add caching
- [ ] Add error handling
- [ ] Add loading states
- [ ] Write tests

### Deliverables
- Learning patterns hook complete
- Tests passing

**Status**: ⏳ Awaiting Confirmation

---

## Step 19: UI Components - Recommendation Card (Enhanced)

### Files to Modify
- `src/components/dashboard/RecommendationCard.tsx`

### Enhancements
- Show AI indicator badge
- Show personalized reason prominently
- Add feedback buttons
- Show source (AI vs rule-based)

### Implementation Tasks
- [ ] Update RecommendationCard component
- [ ] Add AI indicator badge
- [ ] Enhance reason display
- [ ] Add feedback buttons (helpful/not helpful)
- [ ] Add source indicator
- [ ] Update styling
- [ ] Add accessibility features
- [ ] Update tests

### Deliverables
- Enhanced recommendation card
- AI indicator working
- Feedback collection working
- Tests passing

**Status**: ⏳ Awaiting Confirmation

---

## Step 20: UI Components - Learning Recommendations (Enhanced)

### Files to Modify
- `src/components/dashboard/LearningRecommendations.tsx`

### Enhancements
- Show AI vs rule-based indicator
- Add loading states for AI generation
- Show personalized reasons
- Add filters (optional)
- Add "Show more" option
- **Add "Regenerate Recommendations" button** (for manual refresh)

### Implementation Tasks
- [ ] Update LearningRecommendations component
- [ ] Add AI indicator
- [ ] Enhance loading states
- [ ] Show source information
- [ ] Add filters (type, subject, time)
- [ ] Add "Show more" functionality
- [ ] **Add "Regenerate Recommendations" button**
  - Button text: "Refresh Recommendations" or "Get New Recommendations"
  - Icon: Refresh/Reload icon
  - Position: Near the title or as a floating action button
  - On click: Call `generateLearningRecommendations(userId, { forceRegenerate: true })`
  - Show loading state while regenerating
  - Show success message after regeneration
- [ ] Update styling
- [ ] Add accessibility features
- [ ] Update tests

### Deliverables
- Enhanced learning recommendations component
- Manual regenerate button working
- All features working
- Tests passing

**Status**: ⏳ Awaiting Confirmation

---

## Step 21: UI Components - User Preferences (AI Recommendations Toggle)

### ⚠️ STEP CANCELLED

**Decision**: No user opt-in/preference needed for AI recommendations.
- AI recommendations are **always enabled at product level**
- **Always AI-first** approach (no user choice)
- No UI component needed for user preferences

**Status**: ✅ Cancelled - Not Needed

---

## Step 22: Integration - Update Practice/Exam Services to Track Metrics

### Files to Modify
- `src/services/examPracticeService.ts`
- `src/services/topicPracticeService.ts` (if exists)
- Any service that records practice/exam completion

### Implementation Tasks
- [ ] Update examPracticeService to record metrics
  - Call performanceMetricsService.updateExamPerformance()
  - Track scores and trends
- [ ] Update topic practice services to record metrics
  - Call performanceMetricsService.updateTopicPerformance()
  - Track accuracy and attempts
- [ ] Update topic progress services
  - Update lastReviewedAt when topic revised
- [ ] Add error handling (don't break if metrics fail)
- [ ] Add logging
- [ ] Update tests

### Deliverables
- Practice/exam services updated
- Metrics automatically tracked
- Tests passing

**Status**: ⏳ Awaiting Confirmation

---

## Step 23: Integration - Update Recommendation Tracking

### Files to Modify
- `src/components/dashboard/LearningRecommendations.tsx`
- `src/components/dashboard/RecommendationCard.tsx`

### Implementation Tasks
- [ ] Track recommendation shown
  - Call recommendationHistoryRepository.trackShown()
  - Include context snapshot
- [ ] Track recommendation clicked
  - Call recommendationHistoryRepository.trackClicked()
- [ ] Track recommendation completed
  - Call recommendationHistoryRepository.trackCompleted()
  - Include outcome data
- [ ] Add error handling (don't break if tracking fails)
- [ ] Add logging
- [ ] Update tests

### Deliverables
- Recommendation tracking integrated
- All interactions tracked
- Tests passing

**Status**: ⏳ Awaiting Confirmation

---

## Step 24: Testing & Validation

### Tasks
- [ ] End-to-end testing
  - Test AI-first flow
  - Test fallback flow
  - Test caching
  - Test error scenarios
- [ ] Performance testing
  - Test API response times
  - Test caching effectiveness
  - Test concurrent requests
- [ ] User acceptance testing
  - Test with real student data
  - Validate recommendation quality
  - Test UI/UX
- [ ] Load testing
  - Test under load
  - Test rate limiting
- [ ] Security testing
  - Test input validation
  - Test authorization
- [ ] Documentation
  - Update API documentation
  - Update user documentation
  - Create runbooks

### Deliverables
- All tests passing
- Performance validated
- Documentation complete

**Status**: ⏳ Awaiting Confirmation

---

## Summary

### Total Steps: 24

**Database Layer**: Steps 1-4 (4 steps)
**Repository Layer**: Steps 5-7 (3 steps)
**Service Layer**: Steps 8-15 (8 steps)
**Hooks Layer**: Steps 16-18 (3 steps)
**UI Layer**: Steps 19-21 (3 steps)
**Integration**: Steps 22-23 (2 steps)
**Testing**: Step 24 (1 step)

### Estimated Timeline
- **Database**: 1-2 days
- **Repository**: 2-3 days
- **Service**: 5-7 days
- **Hooks**: 1-2 days
- **UI**: 2-3 days
- **Integration**: 1-2 days
- **Testing**: 2-3 days

**Total**: ~14-20 days (3-4 weeks)

---

## Next Steps

1. **Review this plan** and confirm approach
2. **Start with Step 1** (Database Schema - Performance Metrics Table)
3. **Confirm after each step** before proceeding
4. **Iterate** based on feedback

Ready to proceed with **Step 1**?

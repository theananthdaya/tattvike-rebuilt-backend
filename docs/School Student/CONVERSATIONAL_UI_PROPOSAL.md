# Conversational UI - Phase 1: Login-to-Topic Selection Journey

## Overview
This document proposes **Phase 1** of a conversational UI system that provides a natural, tutor-like interaction experience for students. This is **User Journey 1** - a focused implementation to navigate from login/home to topic selection for revision/practice. The conversational UI will coexist with the traditional UI, allowing students to choose their preferred interaction mode.

**Architecture Decision**: **Overlay Approach** (See `CONVERSATIONAL_UI_APPROACH_COMPARISON.md` for detailed analysis)
- **3/4 screen centered overlay** on current page (not full-screen)
- Semi-transparent backdrop showing underlying page
- Reuses existing data from underlying page (no duplicate fetching)
- Context-aware conversations based on current page
- Quick access via "Converse" button on dashboard
- **Text-only mode** (voice input disabled in Phase 1)

**Scope**: Phase 1 focuses exclusively on conversational navigation from home screen to topic selection. Future phases will add additional conversational journeys (e.g., practice selection, exam prep, progress discussions).

---

## 1. SPECIFICATIONS

### 1.1 Journey Scope: Login-to-Topic Selection (Phase 1)

**User Journey Flow:**
```
1. Student logs in → Dashboard loads
   ↓
2. Dashboard fetches data (recommendations, subjects, etc.)
   ↓
3. Conversational UI Overlay AUTOMATICALLY opens (3/4 screen centered overlay)
   - Text input mode (voice disabled in Phase 1)
   - Uses already-loaded dashboard data (no re-fetching)
   - Greeting & Personalization (LLM-generated)
   - Show Smart Learning Recommendations (top 5, from existing data)
   - Topic/Subject/Lesson Selection (from recommendations OR free text input)
   ↓
4. Student can:
   - Type topic/subject/lesson name in text input
   - Select from recommendations list
   - Close overlay (X button or ESC key)
   - Reopen via "Converse" button on dashboard (resets journey)
   ↓
5. Navigate based on match type:
   - Subject match → Subject page
   - Lesson match → Lesson topics page
   - Topic match → Topic revision page (desktop/mobile aware)
```

### 1.2 Functional Requirements

#### **FR1: Automatic Overlay on Login**
- **Requirement**: Conversational UI overlay automatically opens after login
- **Implementation**: 
  - After successful login and dashboard data loads, overlay opens automatically
  - No user action required - overlay appears immediately
  - **Text input mode** (voice disabled in Phase 1)
  - Overlay opens on first login and subsequent logins (can be made configurable later)
  - Journey resets to beginning each time overlay opens
- **Trigger**: Automatic after login (when dashboard is ready)

#### **FR2: Conversational UI Overlay**
- **Requirement**: 3/4 screen centered overlay component (similar to existing `ChatOverlay`)
- **Layout**:
  - **3/4 screen overlay** centered on page (not full-screen)
  - **Semi-transparent backdrop** showing underlying page (half-transparent)
  - Clean white background with rounded corners
  - **Single text display** - only current AI response visible (replaces previous response)
  - **Sound wave animation** when AI is processing/responding
  - No full chat history visible (keeps focus on current exchange)
  - **Text input mode** (voice disabled in Phase 1)
  - Text input field at bottom with send button
  - Close button (X) in top-left - returns to underlying page
  - ESC key to close
- **Animation**: Fade-in with centered positioning
- **Backdrop**: Semi-transparent (half-transparent), click to close

#### **FR2a: Voice Input (Not Implemented in Phase 1)**
- **Status**: Voice input is **disabled** in Phase 1 implementation
- **Current Implementation**: Text-only mode
- **Future Enhancement**: Voice input will be added in future phases
- **Rationale**: Focus on getting text flow working properly before adding voice complexity

#### **FR3: Greeting & Personalization**
- **Requirement**: AI greets student by first name
- **Implementation**: Use LLM (via `LLMServiceFactory`) for natural, personalized greeting
- **LLM Prompt**: 
  ```
  System: You are a friendly AI tutor greeting a student. Greet them warmly by name and ask how they are today. Keep it brief (1-2 sentences).
  User: [Student's first name: {firstName}]
  ```
- **Fallback Template**: If LLM unavailable, use template: `"Hi [FirstName]! How are you today? 😊"`
- **Data Source**: Student's `first_name` from profile
- **Tone**: Warm, friendly, encouraging
- **LLM Configuration**: Uses `VITE_LLM_PROVIDER` from .env (Gemini or OpenAI)

#### **FR4: Smart Learning Recommendations Integration**
- **Requirement**: Use existing Smart Learning Recommendations service
- **Implementation**: 
  - Call `generateLearningRecommendations(userId)` from `recommendationService.ts`
  - Display **top 5 recommendations** in compact list format
  - Show recommendations as clickable cards with topic title and reason
  - Instruction text: "Choose from my below Recommendations or tell me what you want to learn today."
- **Message Generation**: Use LLM (via `LLMServiceFactory`) to format recommendations conversationally
- **LLM Prompt**:
  ```
  System: You are a friendly AI tutor presenting learning recommendations to a student. Present the recommendations in a warm, encouraging way. Format as a numbered list with brief reasons. Ask which one they'd like to start with or if they want to choose a different topic. Keep it concise (3-4 sentences).
  User: Here are the recommendations: {recommendations JSON}
  ```
- **Fallback Template**: If LLM unavailable, use template:
  ```
  "As per your learning plan, here's what I recommend for today:
  
  1. [Recommendation 1 Title] - [Brief reason]
  2. [Recommendation 2 Title] - [Brief reason]
  3. [Recommendation 3 Title] - [Brief reason]
  
  Which one would you like to start with? Or would you like to choose a different topic?"
  ```
- **Fallback**: If no recommendations available, use LLM:
  ```
  System: The student has no specific recommendations. Ask them what they'd like to learn today in a friendly, encouraging way.
  ```
- **No Custom Logic**: Do NOT create new learning plan logic - reuse existing Smart Learning Recommendations service
- **LLM Configuration**: Uses `VITE_LLM_PROVIDER` from .env (Gemini or OpenAI)
- **Display**: Compact list showing only top 5, scrollable but instruction text remains visible

#### **FR5: Topic/Subject/Lesson Selection**
- **Requirement**: Support multiple selection methods for subjects, lessons, and topics
- **Selection Methods**:
  1. **Click from recommendations**: Student clicks a recommendation from the list
  2. **Text input**: Student types subject/lesson/topic name (e.g., "let's learn mathematics", "let's study metals", "atmosphere")
  3. **Free choice**: Student types any subject/lesson/topic name
- **Search Scope**: System searches across:
  - Subjects (e.g., "Mathematics", "Chemistry")
  - Lessons within subjects (e.g., "The Atmosphere")
  - Topics within lessons (e.g., "Atmospheric Composition")

#### **FR6: Hierarchical Matching & Navigation**
- **Requirement**: Match student input to subjects, lessons, or topics in database with hierarchical path display
- **Matching Logic**:
  - **From Recommendations**: If student selects from recommendation list, extract `topicId` from recommendation
  - **LLM-Assisted Extraction**: Use LLM to extract subject/lesson/topic name from natural language
    - **LLM Prompt**:
      ```
      System: Extract the topic, lesson, or subject name from the student's message. Return ONLY the name, nothing else. If the message is a greeting, response, or doesn't contain a topic/subject name, return "NOT_A_TOPIC".
      User: {studentInput}
      ```
    - Use LLM-extracted name for matching
  - **Hierarchical Fuzzy Matching**: Search across subjects, lessons, and topics
    - **Subject matching**: Match subject titles (e.g., "Mathematics", "Chemistry")
    - **Lesson matching**: Match lesson titles within subjects (e.g., "The Atmosphere")
    - **Topic matching**: Match topic titles within lessons (e.g., "Atmospheric Composition")
    - **Improved fuzzy matching**: Stricter algorithm with 0.6 confidence threshold
      - Minimum 4-character words
      - Stem matching for 6+ character words
      - Subject-scoped search (if subject matches, only search within that subject)
  - **Match Results**: Returns array of `MatchResult` objects with:
    - `type`: 'subject' | 'lesson' | 'topic'
    - `subject`: Subject entity
    - `lesson`: Lesson entity (if type is 'lesson' or 'topic')
    - `topic`: Topic entity (if type is 'topic')
    - `confidence`: Match confidence score (0-1)
    - `path`: Hierarchical path string (e.g., "Chemistry -> The Atmosphere -> Atmospheric Composition")
  - **Result Handling**:
    - **0 matches**: Show error message "I couldn't find anything matching that. Please choose from the recommendations below or try typing another subject, lesson, or topic name."
    - **1 match**: Show confirmation message, then navigate after 2 seconds
    - **2-5 matches**: Display list with hierarchical paths, user selects one
  - **LLM Confirmation**: Use LLM to generate confirmation message for selected item
    - Generic prompt: "Confirm the student's selection enthusiastically. Keep it brief (1 sentence)."
    - Works for subjects, lessons, and topics
- **Navigation**: Based on match type:
  ```
  Subject match → /subjects/{subjectId}
  Lesson match → /subjects/{subjectId}/lessons/{lessonId}/topics
  Topic match → /topic/{topicId} (with state: { initialTab: 'revision' })
  ```
- **Device Awareness**: Topic navigation uses `TopicPage` component which handles mobile/desktop rendering automatically
- **LLM Configuration**: Uses `VITE_LLM_PROVIDER` from .env (Gemini or OpenAI)

#### **FR7: Voice Input Integration (Not Implemented in Phase 1)**
- **Status**: Voice input is **disabled** in Phase 1 implementation
- **Current Implementation**: Text-only mode with text input field
- **Future Enhancement**: Voice input will be added in future phases
- **Rationale**: Focus on getting text flow working properly before adding voice complexity

#### **FR8: Conversation State Management**
- **Requirement**: Maintain conversation context without showing full history
- **State Structure**:
  ```typescript
  interface ConversationState {
    currentExchange: {
      aiMessage: string;
      studentResponse?: string;
      timestamp: Date;
    };
    conversationHistory: Array<Exchange>; // Hidden from UI
    selectedTopicId?: string;
    selectedRecommendationId?: string;
    recommendations: LearningRecommendation[]; // From Smart Learning Recommendations
    conversationStage: 'greeting' | 'recommendations_display' | 'topic_selection' | 'navigating';
  }
  ```
- **Persistence**: Save conversation to database (new table: `conversational_ui_sessions`)

#### **FR9: Error Handling**
- **Requirement**: Handle edge cases gracefully
- **Scenarios**:
  - No topics scheduled: Show encouraging message, allow free choice
  - Topic not found: Ask clarifying questions, show similar topics
  - Voice input fails: Automatically fallback to text input, show error message
  - Microphone permission denied: Show message, automatically switch to text mode
  - Network error: Show retry option, maintain conversation state
  - Voice not supported: Automatically use text mode, show info message

#### **FR10: User Controls**
- **Requirement**: Student can control overlay behavior
- **Controls Available**:
  1. **Text Input**: Text input field with send button (always visible in Phase 1)
  2. **Close Overlay**: X button (top-left) or ESC key to close and return to dashboard
  3. **Reopen Overlay**: "Converse" button on dashboard to reopen overlay
  4. **Backdrop Click**: Click semi-transparent backdrop to close overlay
- **Journey Reset**: Each time overlay opens (auto on login or via "Converse" button), journey resets to beginning:
  - Conversation stage resets to 'greeting'
  - All state cleared (currentText, matchedTopics, etc.)
  - Fresh greeting shown
  - Recommendations reloaded

---

## 2. UI DESIGN APPROACH

### 2.1 Design Principles

1. **Minimalism**: Clean, distraction-free interface
2. **Focus**: Show only current exchange, not full history
3. **Accessibility**: Large touch targets, clear typography
4. **Mobile-First**: Optimized for mobile devices (primary use case)
5. **Conversational**: Feels like chatting with a real tutor

### 2.2 Visual Design

#### **Screen Layout (3/4 Screen Centered Overlay)**
```
┌─────────────────────────────────────────────────────────┐
│  [Semi-transparent backdrop - underlying page visible] │
│                                                         │
│         ┌───────────────────────────────────┐          │
│         │  [X]                              │ ← Close  │
│         │                                   │          │
│         │         [Sound Wave Animation]    │ ← When   │
│         │         (when AI processing)      │   active │
│         │                                   │          │
│         │    "Hi Sathwave! How are you?"    │ ← Single │
│         │    (centered, replaces previous)   │   text    │
│         │                                   │   display │
│         │                                   │          │
│         │  ┌─────────────────────────────┐ │          │
│         │  │ Recommendations List        │ │ ← When   │
│         │  │ (top 5, compact)           │ │   shown  │
│         │  └─────────────────────────────┘ │          │
│         │                                   │          │
│         │  ┌─────────────────────────────┐ │          │
│         │  │ Matched Items List          │ │ ← When   │
│         │  │ (with hierarchical paths)   │ │   shown  │
│         │  └─────────────────────────────┘ │          │
│         │                                   │          │
│         │  ┌─────────────────────────────┐ │          │
│         │  │ Type your message...  [→]    │ │ ← Input  │
│         │  └─────────────────────────────┘ │          │
│         └───────────────────────────────────┘          │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

#### **Color Scheme**
- **Background**: Pure white (`#FFFFFF`)
- **AI Messages**: Light blue background (`#E3F2FD`), left-aligned
- **Student Messages**: Light gray background (`#F5F5F5`), right-aligned
- **Input Field**: Light gray border (`#E0E0E0`), white background
- **Voice Button**: Blue accent (`#2196F3`) when active
- **Text**: Dark gray (`#424242`) for readability

#### **Typography**
- **AI Messages**: 16px, medium weight, readable font (Inter or system default)
- **Student Messages**: 16px, regular weight
- **Input Placeholder**: 14px, light gray (`#9E9E9E`)

#### **Components**

**1. AI Message Bubble**
- Left-aligned
- Rounded corners (12px)
- Padding: 16px
- Subtle shadow for depth
- AI avatar icon (Bot icon from lucide-react)

**2. Student Message Bubble**
- Right-aligned
- Rounded corners (12px)
- Padding: 16px
- Student avatar icon (User icon from lucide-react)

**3. Topic List (when shown)**
- Card-based layout
- Each topic as a clickable card
- Shows: Topic name, Subject name, Status badge
- Hover/press effect for interactivity

**4. Input Area**
- Fixed at bottom of overlay
- **Text mode (Phase 1)**:
  - Text input field with placeholder "Type your message..."
  - Send button (paper airplane icon) on right
  - Rounded input field
- **Sound Wave Animation**:
  - Displayed when AI is processing/responding
  - Shows activity indicator
  - Replaced by text response when ready
- **Recommendations List**:
  - Compact design showing top 5 recommendations
  - Each recommendation as clickable card
  - Shows topic title and reason
  - Instruction text: "Choose from my below Recommendations or tell me what you want to learn today."
- **Matched Items List**:
  - Displayed when multiple matches found (2-5 items)
  - Shows hierarchical path (e.g., "Chemistry -> The Atmosphere -> Atmospheric Composition")
  - Each item shows type (Subject/Lesson/Topic) and path
  - Clickable cards for selection

**5. Header**
- Minimal: Close button (X) on right
- Voice/Text toggle button (can be in header or integrated in input area)
- No title or branding (keeps focus on conversation)

### 2.3 Interaction Design

#### **Conversation Flow**
1. **Overlay Opens (Auto on Login)**: 
   - Overlay fades in centered (3/4 screen) after dashboard loads
   - Text input mode (voice disabled)
   - Sound wave animation shows while AI generates greeting
   - AI greeting appears (replaces sound wave)
2. **Text Input Mode**:
   - Student types in text input field
   - Press Send button or Enter key
   - Sound wave animation shows while processing
3. **Recommendations Display**:
   - After greeting response, recommendations appear
   - Instruction: "Choose from my below Recommendations or tell me what you want to learn today."
   - Top 5 recommendations shown in compact list
   - Student can click recommendation or type their own choice
4. **Topic/Subject/Lesson Matching**:
   - Student types subject/lesson/topic name
   - System searches across subjects, lessons, and topics
   - **0 matches**: Error message shown, recommendations reappear
   - **1 match**: Confirmation message, auto-navigate after 2 seconds
   - **2-5 matches**: List shown with hierarchical paths, student selects
5. **AI Response**: 
   - Single text display (replaces previous response)
   - Sound wave animation during processing
   - Fade-in animation when text appears
6. **Navigation**: 
   - Overlay closes
   - Navigate based on match type:
     - Subject → Subject page
     - Lesson → Lesson topics page
     - Topic → Topic revision page (desktop/mobile aware)

#### **Animations**
- **Overlay Appearance**: Fade-in with centered positioning
- **Sound Wave**: Animated sound wave when AI is processing/responding
- **Message Appearance**: Fade-in animation (replaces sound wave)
- **Text Replacement**: Previous text fades out, new text fades in (single display)
- **Topic/Recommendation Cards**: Subtle hover/press animation
- **Loading States**: Sound wave animation (no spinner)

#### **Responsive Behavior**
- **Mobile (< 768px)**: 3/4 screen overlay, centered, rounded corners, input at bottom
- **Tablet (768px - 1024px)**: 3/4 screen overlay, centered, rounded corners
- **Desktop (> 1024px)**: 3/4 screen overlay, centered, rounded corners
- **All Devices**: Semi-transparent backdrop, underlying page visible

### 2.4 Accessibility

- **Keyboard Navigation**: Tab through input fields, Enter to send
- **Screen Readers**: Proper ARIA labels for all interactive elements
- **Voice Input**: Clear visual feedback when recording
- **Color Contrast**: WCAG AA compliant (4.5:1 ratio minimum)
- **Touch Targets**: Minimum 44px × 44px for all buttons

---

## 3. IMPLEMENTATION APPROACH

### 3.1 Architecture Overview (Overlay Approach)

```
┌─────────────────────────────────────────────────────────┐
│ Current Page (Dashboard/Subject/etc.)                    │
│   - Already loaded data (recommendations, subjects)     │
│   - "Start Learning" button                              │
└───────────────────┬─────────────────────────────────────┘
                    │
                    ▼ (Button click)
┌─────────────────────────────────────────────────────────┐
│ Context Layer: ConversationalUIContext.tsx              │
│   - Manages overlay open/close state                    │
│   - Journey type ('topic_selection', etc.)              │
└───────────────────┬─────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────┐
│ Overlay Layer: ConversationalUIOverlay.tsx              │
│   - Full-screen overlay (similar to ChatOverlay)        │
│   - ConversationDisplay component                        │
│   - MessageInput component                              │
│   - TopicList component (conditional)                    │
└───────────────────┬─────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────┐
│ Hook Layer: useConversationalUI.ts                      │
│   - Manages conversation state                          │
│   - Reuses existing data hooks (no re-fetching!)        │
│   - Handles AI message generation                       │
│   - Topic matching logic                                │
│   - Navigation logic                                    │
└───────────────────┬─────────────────────────────────────┘
                    │
        ┌───────────┴───────────┐
        ▼                       ▼
┌──────────────────┐   ┌──────────────────────┐
│ Data Layer:      │   │ Service Layer:        │
│ (Reuses existing)│   │ conversationalUIService│
│ - useLearning    │   │   - Generate AI msg   │
│   Recommendations│   │   - Save conversation  │
│ - useStudent     │   │ topicService          │
│   Subjects       │   │   - Search topics      │
│ (Already loaded!)│   │   - Match topics       │
└──────────────────┘   └──────────────────────┘
        │                       │
        └───────────┬───────────┘
                    ▼
┌─────────────────────────────────────────────────────────┐
│ Repository Layer:                                        │
│   - TopicRepository (existing)                           │
│   - ConversationalUISessionRepository (new)             │
└─────────────────────────────────────────────────────────┘
```

**Key Difference**: Overlay reuses existing data hooks instead of fetching again!

### 3.2 Database Schema

#### **New Table: `conversational_ui_sessions`**
```sql
CREATE TABLE conversational_ui_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  session_started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  session_ended_at TIMESTAMP WITH TIME ZONE,
  conversation_stage VARCHAR(50), -- 'greeting', 'plan_discussion', 'topic_selection', 'navigating'
  selected_topic_id UUID REFERENCES topics(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE conversational_ui_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL REFERENCES conversational_ui_sessions(id) ON DELETE CASCADE,
  sender VARCHAR(10) NOT NULL CHECK (sender IN ('ai', 'user')),
  content TEXT NOT NULL,
  message_type VARCHAR(50), -- 'greeting', 'topic_list', 'topic_selection', 'navigation'
  metadata JSONB, -- Store topic IDs, subject IDs, etc.
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_conversational_sessions_user ON conversational_ui_sessions(user_id);
CREATE INDEX idx_conversational_messages_session ON conversational_ui_messages(session_id);
```

### 3.3 File Structure (Overlay Approach)

```
src/
├── contexts/
│   └── ConversationalUIContext.tsx      # Context provider (similar to ChatOverlayContext)
├── components/
│   └── conversational-ui/
│       ├── ConversationalUIOverlay.tsx   # Main overlay component (similar to ChatOverlay)
│       ├── ConversationDisplay.tsx      # Shows current exchange
│       ├── MessageBubble.tsx            # Individual message component
│       ├── RecommendationList.tsx       # Recommendation selection list
│       ├── ConversationInput.tsx        # Input area with voice
│       └── ConversationTriggerButton.tsx # Trigger button (context-aware)
├── hooks/
│   └── useConversationalUI.ts           # Hook for using context + conversation logic
├── services/
│   └── conversationalUIService.ts       # Business logic
├── repositories/
│   └── ConversationalUISessionRepository.ts  # DB operations
└── types/
    └── conversationalUI.ts              # TypeScript types
```

**Note**: No separate page component needed - overlay is used on existing pages!

### 3.4 Implementation Steps

#### **Phase 1: Foundation (Week 1)**
1. Create database tables (`conversational_ui_sessions`, `conversational_ui_messages`)
2. Create repository (`ConversationalUISessionRepository`)
3. Create service (`conversationalUIService`)
4. Create types (`conversationalUI.ts`)

#### **Phase 2: Context & Overlay (Week 1-2)**
1. Create `ConversationalUIContext` (similar to `ChatOverlayContext`)
2. Create `ConversationalUIOverlay` component (similar to `ChatOverlay`)
3. Create `useConversationalUI` hook
4. Add overlay to `App.tsx` (similar to `ChatOverlay`)

#### **Phase 3: Core Components (Week 2)**
1. Create `ConversationDisplay` component
2. Create `MessageBubble` component
3. Create `RecommendationList` component
4. Create `ConversationInput` component (integrate voice input)
5. Create `ConversationTriggerButton` component

#### **Phase 4: Logic Implementation (Week 2)**
1. Implement greeting logic
2. Integrate with existing `useLearningRecommendations` hook (reuse data!)
3. Implement topic matching logic
4. Implement navigation logic
5. Handle recommendation selection

#### **Phase 5: Integration (Week 2-3)**
1. **Auto-open overlay on login**: Detect when student lands on dashboard after login
2. **Text input mode**: Text input field always visible (voice disabled in Phase 1)
3. **"Converse" button**: Add button on dashboard to reopen overlay
4. **Journey reset**: Reset all state when overlay opens
5. **Close functionality**: X button (top-left), ESC key, and backdrop click
6. **Navigation**: Integrate with `TopicPage` component (handles mobile/desktop)
7. **Animations**: Fade-in overlay, sound wave animation, single text display
8. **Hierarchical matching**: Implement subject/lesson/topic matching with paths

#### **Phase 6: Polish & Testing (Week 3)**
1. Error handling and edge cases
2. Accessibility improvements (focus management, ARIA)
3. Mobile responsiveness testing
4. Performance testing (ensure no duplicate data fetching)
5. User testing and feedback

### 3.5 Key Implementation Details

#### **3.5.1 Smart Learning Recommendations Integration**
```typescript
// In conversationalUIService.ts
import { generateLearningRecommendations } from '@/services/recommendationService';

async function getLearningRecommendations(userId: string): Promise<LearningRecommendation[]> {
  // Use existing Smart Learning Recommendations service
  // No custom logic needed - reuse existing service
  const recommendations = await generateLearningRecommendations(userId);
  
  // Filter to show only revision/practice recommendations for Phase 1
  // Future phases can handle other types (exam-prep, etc.)
  return recommendations.filter(r => 
    r.type === 'revision' || r.type === 'practice'
  ).slice(0, 5); // Show top 5
}
```

#### **3.5.2 Hierarchical Matching (LLM-Assisted)**
```typescript
// In conversationalUIService.ts
import { LLMServiceFactory } from '@/services/llm/LLMServiceFactory';

export type MatchType = 'subject' | 'lesson' | 'topic';

export interface MatchResult {
  type: MatchType;
  subject: BoardGradeSubjects;
  lesson?: BoardGradeSubjectLessons;
  topic?: UITopic;
  confidence: number;
  path: string; // e.g., "Chemistry" or "Chemistry -> Atmosphere" or "Chemistry -> Atmosphere -> Atmospheric Pressure"
}

async function matchTopicsFromInput(
  input: string,
  userId: string
): Promise<MatchResult[]> {
  // 1. Get student's subjects
  const profile = await getProfile(userId);
  const subjects = await getSubjectsByGradeBySchoolByStatus(
    profile.school_id,
    profile.grade,
    'active'
  );
  
  // 2. Use LLM to extract topic/subject/lesson name from natural language
  const extractedName = await extractTopicName(input);
  if (extractedName.toLowerCase().includes('not_a_topic')) return [];
  
  const searchTerm = extractedName.toLowerCase();
  const matches: MatchResult[] = [];
  
  // 3. Match subjects (threshold: 0.6)
  for (const subject of subjects) {
    const confidence = fuzzyMatch(searchTerm, subject.title);
    if (confidence > 0.6) {
      matches.push({
        type: 'subject',
        subject,
        confidence,
        path: subject.title
      });
    }
  }
  
  // 4. Match lessons and topics (subject-scoped if subject matches)
  const matchingSubjectIds = new Set(
    matches.filter(m => m.type === 'subject').map(m => m.subject.id)
  );
  const subjectsToSearch = matchingSubjectIds.size > 0 
    ? subjects.filter(s => matchingSubjectIds.has(s.id))
    : subjects;
  
  for (const subject of subjectsToSearch) {
    const lessons = await subjectRepository.getLessons(subject.id);
    for (const lesson of lessons) {
      const lessonConfidence = fuzzyMatch(searchTerm, lesson.title);
      if (lessonConfidence > 0.6) {
        matches.push({
          type: 'lesson',
          subject,
          lesson,
          confidence: lessonConfidence,
          path: `${subject.title} -> ${lesson.title}`
        });
      }
      
      const topics = await getTopics(lesson.id);
      for (const topic of topics) {
        const topicConfidence = fuzzyMatch(searchTerm, topic.title);
        if (topicConfidence > 0.6) {
          matches.push({
            type: 'topic',
            subject,
            lesson,
            topic,
            confidence: topicConfidence,
            path: `${subject.title} -> ${lesson.title} -> ${topic.title}`
          });
        }
      }
    }
  }
  
  // 5. Return top 5 unique matches sorted by confidence
  const uniqueMatches = Array.from(
    new Map(matches.map(item => {
      const id = item.type === 'subject' 
        ? item.subject.id 
        : item.type === 'lesson' 
        ? item.lesson?.id 
        : item.topic?.id;
      return [id, item];
    })).values()
  );
  
  return uniqueMatches
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 5);
}

// Improved fuzzy matching with stricter rules
function fuzzyMatch(searchTerm: string, targetText: string): number {
  // Minimum 4-character words, stem matching for 6+ chars
  // Confidence threshold: 0.6
  // Subject-scoped search to prevent false matches
  // ... (see implementation for details)
}
      const titleWords = topic.title.toLowerCase().split(/\s+/);
      const matchCount = keywords.filter(kw => 
        titleWords.some(word => word.includes(kw) || kw.includes(word))
      ).length;
      return {
        topicId: topic.id,
        confidence: matchCount / keywords.length
      };
    })
    .filter(m => m.confidence > 0.3)
    .sort((a, b) => b.confidence - a.confidence);
  
  if (fuzzyMatches.length > 0) {
    return fuzzyMatches[0];
  }
  
  // 5. Subject match
  const subjectMatch = subjects.find(
    s => s.title.toLowerCase().includes(searchTerm.toLowerCase())
  );
  if (subjectMatch) {
    // Return first topic from that subject
    const subjectTopics = await topicRepository.getTopicsBySubjectId(subjectMatch.id);
    if (subjectTopics.length > 0) {
      return { topicId: subjectTopics[0].id, confidence: 0.5 };
    }
  }
  
  return null;
}

async function askClarifyingQuestion(
  studentInput: string,
  availableTopics: Topic[]
): Promise<string> {
  try {
    const llmService = LLMServiceFactory.getService();
    const systemPrompt = `The student mentioned a topic that wasn't found. Ask them to clarify or suggest similar topics. Be friendly and helpful. Keep it brief (2-3 sentences).`;
    const topicsList = availableTopics.slice(0, 10).map(t => t.title).join(', ');
    const userPrompt = `Student said: "${studentInput}". Available topics include: ${topicsList}`;
    const response = await llmService.generateResponse(userPrompt, systemPrompt, {
      maxWords: 50,
    });
    return response.content;
  } catch (error) {
    console.error('LLM clarification failed, using template:', error);
    return `I couldn't find that topic. Could you please specify which topic you'd like to study?`;
  }
}
```

#### **3.5.3 AI Message Generation (Using LLM)**
```typescript
// In conversationalUIService.ts
import { LLMServiceFactory } from '@/services/llm/LLMServiceFactory';

async function generateAIMessage(
  stage: ConversationStage,
  context: ConversationContext
): Promise<string> {
  const { firstName, recommendations, lastUserMessage } = context;
  const llmService = LLMServiceFactory.getService(); // Uses VITE_LLM_PROVIDER from .env
  
  switch (stage) {
    case 'greeting':
      try {
        // Use LLM for natural greeting
        const systemPrompt = `You are a friendly AI tutor greeting a student. Greet them warmly by name and ask how they are today. Keep it brief (1-2 sentences). Be warm and encouraging.`;
        const userPrompt = `Student's name: ${firstName}`;
        const response = await llmService.generateResponse(userPrompt, systemPrompt, {
          maxWords: 30, // Keep greeting short
          gradeLevel: context.gradeLevel,
        });
        return response.content;
      } catch (error) {
        console.error('LLM greeting failed, using template:', error);
        // Fallback to template
        return `Hi ${firstName}! How are you today? 😊`;
      }
    
    case 'recommendations_display':
      if (recommendations && recommendations.length > 0) {
        try {
          // Use LLM to format recommendations conversationally
          const systemPrompt = `You are a friendly AI tutor presenting learning recommendations to a student. Present the recommendations in a warm, encouraging way. Format as a numbered list with brief reasons. Ask which one they'd like to start with or if they want to choose a different topic. Keep it concise (3-4 sentences).`;
          const recommendationsText = recommendations
            .slice(0, 5)
            .map((rec, i) => `${i + 1}. ${rec.title} - ${rec.reason}`)
            .join('\n');
          const userPrompt = `Here are the recommendations:\n${recommendationsText}`;
          const response = await llmService.generateResponse(userPrompt, systemPrompt, {
            maxWords: 100,
            gradeLevel: context.gradeLevel,
          });
          return response.content;
        } catch (error) {
          console.error('LLM recommendations formatting failed, using template:', error);
          // Fallback to template
          const recommendationList = recommendations
            .slice(0, 5)
            .map((rec, i) => `${i + 1}. **${rec.title}** - ${rec.reason}`)
            .join('\n\n');
          return `As per your learning plan, here's what I recommend for today:\n\n${recommendationList}\n\nWhich one would you like to start with? Or would you like to choose a different topic?`;
        }
      } else {
        try {
          // Use LLM for no recommendations case
          const systemPrompt = `The student has no specific recommendations. Ask them what they'd like to learn today in a friendly, encouraging way.`;
          const response = await llmService.generateResponse('', systemPrompt, {
            maxWords: 30,
            gradeLevel: context.gradeLevel,
          });
          return response.content;
        } catch (error) {
          return `What would you like to learn today? You can choose any subject or topic.`;
        }
      }
    
    case 'topic_selection':
      try {
        // Use LLM for confirmation message
        const systemPrompt = `Confirm the student's topic selection enthusiastically. Keep it brief (1 sentence).`;
        const userPrompt = `Student selected topic: ${context.selectedTopicTitle}`;
        const response = await llmService.generateResponse(userPrompt, systemPrompt, {
          maxWords: 20,
          gradeLevel: context.gradeLevel,
        });
        return response.content;
      } catch (error) {
        return `Great choice! Let's start revising "${context.selectedTopicTitle}".`;
      }
    
    default:
      return `How can I help you today?`;
  }
}
```

#### **3.5.4 Navigation Integration**
```typescript
// In useConversationalUI.ts hook
const handleRecommendationSelected = async (recommendation: LearningRecommendation) => {
  // Save selection to session
  await conversationalUIService.updateSession(sessionId, {
    selectedRecommendationId: recommendation.id,
    conversationStage: 'navigating'
  });
  
  // Close overlay before navigation
  closeConversation();
  
  // Handle different recommendation types
  if (recommendation.type === 'revision') {
    // Extract topicId from recommendation (may need to parse targetPath or use topicId field)
    const topicId = extractTopicIdFromRecommendation(recommendation);
    if (topicId) {
      navigate(`/topic/${topicId}/revision/chat`, {
        state: {
          fromConversation: true,
          conversationContext: 'selected from conversational UI'
        }
      });
    }
  } else if (recommendation.type === 'practice') {
    // Future phase: Navigate to practice flow
    // For now, show message or navigate to topic page
    navigate(recommendation.targetPath);
  } else {
    // Navigate to targetPath for other types
    navigate(recommendation.targetPath);
  }
};

const handleTopicSelected = async (topicId: string) => {
  // Save selection to session
  await conversationalUIService.updateSession(sessionId, {
    selectedTopicId: topicId,
    conversationStage: 'navigating'
  });
  
  // Close overlay before navigation
  closeConversation();
  
  // Navigate to AI Revision Chat
  navigate(`/topic/${topicId}/revision/chat`, {
    state: {
      fromConversation: true,
      conversationContext: 'selected from conversational UI'
    }
  });
};
```

### 3.6 Integration Points

#### **3.6.1 Dashboard Integration - Auto-Open on Login**
```typescript
// In StudentDashboard.tsx or MobileDashboard.tsx
import { useConversationalUI } from '@/hooks/useConversationalUI';
import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

const StudentDashboard = () => {
  const { openConversation } = useConversationalUI();
  const { recommendations, isLoading } = useLearningRecommendations(); // Already loaded!
  const location = useLocation();
  const hasOpenedOverlayRef = useRef(false);
  
  // Auto-open overlay when dashboard loads (after login)
  useEffect(() => {
    // Only open once per session, and only when data is loaded
    if (!hasOpenedOverlayRef.current && !isLoading && recommendations) {
      // Check if this is a fresh login (can use sessionStorage or check if coming from login)
      const isFromLogin = sessionStorage.getItem('justLoggedIn') === 'true';
      
      if (isFromLogin) {
        // Open overlay with voice enabled
        openConversation('topic_selection', { voiceEnabled: true });
        hasOpenedOverlayRef.current = true;
        // Clear the flag
        sessionStorage.removeItem('justLoggedIn');
      }
    }
  }, [isLoading, recommendations, openConversation]);
  
  return (
    <div>
      {/* Existing dashboard content */}
      {/* No trigger button needed - overlay opens automatically */}
      
      {/* Overlay is rendered at App level */}
    </div>
  );
};
```

#### **3.6.2 Login Page Integration - Set Flag**
```typescript
// In LoginPage.tsx
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoading(true);
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      toast.error('Login failed', { description: error.message });
    } else {
      // Set flag to indicate fresh login
      sessionStorage.setItem('justLoggedIn', 'true');
      toast.success('Welcome back!');
      // Navigation will happen via RoleBasedRedirect
    }
  } catch (error) {
    toast.error('Login failed', {
      description: (error as Error).message,
    });
  } finally {
    setLoading(false);
  }
};
```

#### **3.6.3 App-Level Overlay Integration**
```typescript
// In App.tsx (similar to ChatOverlay)
import { ConversationalUIOverlay } from '@/components/conversational-ui/ConversationalUIOverlay';
import { ConversationalUIProvider } from '@/contexts/ConversationalUIContext';

const AppContent = () => {
  const { isOpen, closeConversation, voiceEnabled } = useConversationalUI();
  
  return (
    <>
      <BrowserRouter>
        {/* Routes */}
      </BrowserRouter>
      
      {/* Overlay at app level */}
      <ConversationalUIOverlay 
        open={isOpen} 
        onOpenChange={closeConversation}
        voiceEnabled={voiceEnabled} // Voice enabled by default
      />
    </>
  );
};
```

#### **3.6.4 Context Implementation - Voice Default**
```typescript
// In ConversationalUIContext.tsx
interface ConversationalUIContextType {
  isOpen: boolean;
  voiceEnabled: boolean;
  openConversation: (journey?: ConversationJourney, options?: { voiceEnabled?: boolean }) => void;
  closeConversation: () => void;
  toggleVoiceMode: () => void;
}

export const ConversationalUIProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true); // Default: true
  
  const openConversation = (journey?: ConversationJourney, options?: { voiceEnabled?: boolean }) => {
    setIsOpen(true);
    // Voice enabled by default, unless explicitly disabled
    setVoiceEnabled(options?.voiceEnabled ?? true);
  };
  
  const closeConversation = () => {
    setIsOpen(false);
    // Optionally reset voice state on close
    // setVoiceEnabled(true);
  };
  
  const toggleVoiceMode = () => {
    setVoiceEnabled(prev => !prev);
  };
  
  return (
    <ConversationalUIContext.Provider value={{ 
      isOpen, 
      voiceEnabled,
      openConversation, 
      closeConversation,
      toggleVoiceMode
    }}>
      {children}
    </ConversationalUIContext.Provider>
  );
};
```

#### **3.6.2 Existing Component Reuse**
- **Voice Input**: Reuse `useVoiceInput` hook and `VoiceInputButton` component
- **Topic Data**: Reuse `useTopicWithProgress` hook
- **Navigation**: Use existing React Router setup
- **AI Revision Chat**: Navigate to existing `MobileAIRevisionChat` component

### 3.7 Testing Strategy

1. **Unit Tests**: 
   - Topic matching logic
   - Learning plan fetching
   - AI message generation

2. **Integration Tests**:
   - Full conversation flow
   - Navigation to AI Revision Chat
   - Voice input integration

3. **E2E Tests**:
   - Complete login → conversation → topic selection → revision flow
   - Mode switching (conversational ↔ traditional)

### 3.8 LLM Integration & Configuration

#### **3.8.1 LLM Usage Points**
The conversational UI uses LLM (via existing `LLMServiceFactory`) for natural language processing:

1. **Greeting Generation** (Optional - has template fallback)
   - Natural, personalized greeting using student's name
   - Uses LLM for warm, conversational tone
   - Fallback: Template greeting if LLM unavailable

2. **Recommendations Formatting** (Optional - has template fallback)
   - Conversational presentation of Smart Learning Recommendations
   - Formats recommendations in natural, encouraging way
   - Fallback: Template list format if LLM unavailable

3. **Topic Name Extraction** (Recommended - improves matching)
   - Extracts topic/subject names from natural language input
   - Handles variations: "metals in chemistry", "let's do algebra", "I want to study physics"
   - Improves matching accuracy for voice/text input
   - Fallback: Use original input for matching if LLM unavailable

4. **Clarifying Questions** (Optional - has template fallback)
   - When topic not found, asks friendly clarifying questions
   - Suggests similar topics using LLM
   - Fallback: Template clarification message if LLM unavailable

5. **Confirmation Messages** (Optional - has template fallback)
   - Enthusiastic confirmation when topic selected
   - Uses LLM for natural, encouraging tone
   - Fallback: Template confirmation if LLM unavailable

#### **3.8.2 LLM Configuration**
Uses existing LLM infrastructure configured via `.env` file:

```env
# LLM Provider Selection (gemini or openai)
VITE_LLM_PROVIDER=gemini

# Gemini Configuration
VITE_GEMINI_API_KEY=your_gemini_api_key_here
VITE_GEMINI_MODEL=gemini-1.5-flash
VITE_GEMINI_API_VERSION=v1

# OpenAI Configuration
VITE_OPENAI_API_KEY=your_openai_api_key_here
VITE_OPENAI_MODEL=gpt-4o-mini
```

#### **3.8.3 LLM Service Integration Pattern**
```typescript
// Use existing LLMServiceFactory (automatically uses VITE_LLM_PROVIDER)
import { LLMServiceFactory } from '@/services/llm/LLMServiceFactory';

const llmService = LLMServiceFactory.getService(); // Uses configured provider

try {
  const response = await llmService.generateResponse(
    userPrompt,
    systemPrompt,
    {
      maxWords: 100,
      gradeLevel: studentGrade,
      vocabBand: studentVocabBand,
    }
  );
  return response.content;
} catch (error) {
  console.error('LLM call failed, using fallback:', error);
  return fallbackTemplate; // Always have fallback
}
```

#### **3.8.4 Error Handling & Fallbacks**
- **LLM Unavailable**: Gracefully fallback to templates
- **LLM Slow**: Show loading state, use timeout (3-5 seconds)
- **LLM Error**: Log error, use template fallback
- **No API Key**: Detect missing key, use templates only
- **Rate Limiting**: Queue requests or use templates if rate limited

### 3.9 Performance Considerations

- **Lazy Loading**: Load conversation components only when needed
- **Caching**: Cache learning plan data (5-minute TTL)
- **Debouncing**: Debounce voice input processing
- **Optimistic Updates**: Show UI updates immediately, sync with backend async
- **LLM Caching**: Cache LLM responses for common queries (greeting, recommendations)
- **LLM Timeouts**: Set reasonable timeouts (3-5 seconds) for LLM calls
- **Template Fallbacks**: Always have template fallbacks for instant response

---

## 4. PHASE 1 SCOPE & LIMITATIONS

### 4.1 What's Included in Phase 1
- ✅ Conversational greeting (LLM-generated)
- ✅ Display Smart Learning Recommendations (top 5, compact list)
- ✅ Topic/Subject/Lesson selection from recommendations
- ✅ Free text input for topic/subject/lesson search
- ✅ Hierarchical matching (subjects, lessons, topics)
- ✅ Hierarchical path display (e.g., "Chemistry -> Atmosphere -> Atmospheric Pressure")
- ✅ Navigation based on match type (subject/lesson/topic pages)
- ✅ "Converse" button on dashboard to reopen overlay
- ✅ Journey reset on overlay open
- ✅ 3/4 screen centered overlay with semi-transparent backdrop
- ✅ Sound wave animation during AI processing
- ✅ Single text display (replaces previous response)
- ❌ Voice input (disabled in Phase 1)

### 4.2 What's NOT Included in Phase 1 (Future Phases)
- ❌ Practice flow navigation (Phase 2)
- ❌ Exam prep navigation (Phase 2)
- ❌ Progress discussions (Phase 3)
- ❌ Multi-turn conversations before topic selection (Phase 2)
- ❌ Conversation history view (Phase 2)
- ❌ Advanced topic matching with AI (Phase 2)

### 4.3 Key Design Decisions

1. **Recommendations Source**: 
   - ✅ **Decision**: Use existing `generateLearningRecommendations()` service
   - No custom learning plan logic
   - Reuse Smart Learning Recommendations completely

2. **AI Message Generation**: 
   - Use simple template-based messages for Phase 1
   - Future phases can add LLM-generated conversational messages

3. **Conversation Persistence**:
   - Save session summary + key messages (greeting, topic selection)
   - Full conversation history in future phases

4. **Recommendation Display**:
   - Show top 3-5 recommendations conversationally
   - Display as numbered list with titles and reasons

5. **Voice Input Language**:
   - Start with English only
   - Add localization in future phases

6. **Error Recovery**:
   - Show similar topics if exact match fails
   - Ask clarifying questions
   - Allow fallback to free text input

---

## 5. SUCCESS METRICS (Phase 1)

- **User Adoption**: % of students using conversational UI vs traditional UI
- **Completion Rate**: % of students who complete topic selection via conversation
- **Time to Topic**: Average time from login to starting revision
- **Recommendation Click-Through**: % of students selecting from recommendations vs free choice
- **Voice Usage**: % of interactions using voice input
- **Navigation Success**: % of successful navigations to revision chat

---

## 6. FUTURE PHASES (Post Phase 1)

### Phase 2: Enhanced Navigation Journeys
1. **Practice Flow Navigation**: Conversational selection of practice topics
2. **Exam Prep Navigation**: Conversational exam topic selection
3. **Multi-turn Conversations**: Support follow-up questions before selection
4. **Conversation History**: View past conversations

### Phase 3: Advanced Conversational Features
1. **Progress Discussions**: AI discusses student progress conversationally
2. **LLM-Generated Messages**: Use AI for more natural conversation
3. **Proactive Suggestions**: AI suggests topics based on context
4. **Multi-language Support**: Support regional languages
5. **Smart Reminders**: Remind students about overdue topics via conversation

### Phase 4: Personalization & Learning
1. **Learning Style Adaptation**: Adapt to student's preferred learning style
2. **Performance-Based Suggestions**: Use performance data for better recommendations
3. **Habit Building**: Conversational reminders and motivation

---

## 7. APPROVAL CHECKLIST

- [ ] **Phase 1 Scope**: Clear understanding that this is User Journey 1 only
- [ ] **Smart Learning Recommendations**: Confirmed reuse of existing service (no custom logic)
- [ ] Specifications reviewed and approved
- [ ] UI Design approach reviewed and approved
- [ ] Implementation approach reviewed and approved
- [ ] Database schema approved
- [ ] File structure approved
- [ ] Timeline and phases approved
- [ ] Ready to proceed with Phase 1 implementation

---

## 8. IMPLEMENTATION NOTES

### 8.1 Reusing Existing Services
- ✅ Use `generateLearningRecommendations()` from `recommendationService.ts`
- ✅ Use `useLearningRecommendations()` hook for data fetching
- ✅ Use existing `VoiceInputButton` component
- ✅ Use existing `MobileAIRevisionChat` component for navigation target

### 8.2 No Custom Logic Needed
- ❌ Do NOT create custom learning plan logic
- ❌ Do NOT create custom topic recommendation logic
- ❌ Do NOT duplicate Smart Learning Recommendations functionality
- ✅ Simply call existing service and display results conversationally

### 8.3 Phase 1 Focus
- **Primary Goal**: Prove conversational navigation works
- **Success Criteria**: Students can navigate from login to topic revision via conversation
- **Future Phases**: Add more conversational journeys once Phase 1 is validated

---

**Document Version**: 2.0  
**Last Updated**: [Current Date]  
**Status**: Awaiting Review & Approval  
**Phase**: Phase 1 - User Journey 1 (Login to Topic Selection)

# AI Revision Chat - Architecture Flow

## High-Level Architecture with Models

```
┌─────────────────────────────────────────────────────────────┐
│ UI: MobileAIRevisionChat.tsx | AIRevisionChat.tsx          │
│ Model: ChatMessage (from hook)                               │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│ Hook: useRevisionChat.ts                                     │
│ Models: ChatMessage (internal) | UiChatMessage (persist)    │
│         RevisionStartRequest/Response | RevisionWebSocketResponse│
│         WebSocket management (internal)                      │
└───────┬───────────────────────────────┬─────────────────────┘
        │                               │
        ▼                               ▼
┌──────────────────┐         ┌──────────────────────────────┐
│ Service:         │         │ Service: chatService.ts       │
│ revisionApiService│        │ Model: UiChatMessage         │
│ Models:          │         │ Acts as facade:              │
│ RevisionStart*   │         │ - Delegates API calls to     │
│ RevisionWebSocket│         │   revisionApiService         │
│                  │         │ - Delegates persistence to   │
└───────┬──────────┘         │   chatMessageRepository      │
        │                    └──────────┬───────────────────┘
        │                               │
        ▼                               ▼
┌──────────────────┐         ┌──────────────────────────────┐
│ Backend API      │         │ Repository:                   │
│ (Python FastAPI) │         │ ChatMessageRepositoryImpl     │
│ POST /api/revision/start  │ Model: StudentTopicRevision   │
│ WS /api/ws/revision/:id   │        ChatMessages           │
└──────────────────┘         └──────────┬───────────────────┘
                                        │
                                        ▼
                            ┌──────────────────────────────┐
                            │ Database: Supabase           │
                            │ Table: student_topic_         │
                            │        revision_chat_messages │
                            │ Fields: user_id, topic_id,    │
                            │         is_exam_topic, sender, │
                            │         content, is_highlighted│
                            │         suggested_questions   │
                            └──────────────────────────────┘
```

## Model Flow Sequence

### Session Start
```
UI → Hook.startSession()
  → chatService.startRevisionSession(RevisionStartRequest)
    → revisionApiService.startRevisionSession(RevisionStartRequest)
      → Backend API: POST /api/revision/start
      → Returns: RevisionStartResponse
  → Hook normalizes response to: ChatMessage[]
    → Handles string | array | null response formats
    → Uses normalizeContentToString() for robust parsing
  → UI displays messages
```

### User Sends Message
```
UI → Hook.sendMessage(userMessage, buttonAction?)
  ├─> Creates ChatMessage (user) → local state (immediate UI update)
  ├─> Persistence: User message saved immediately
  │   → chatService.saveChatMessage(UiChatMessage)
  │     → mapUiChatMessageToDbChatMessage()
  │     → Repository.saveChatMessage(StudentTopicRevisionChatMessages)
  │     → Supabase INSERT
  │
  ├─> WebSocket: Initialize if not connected
  │   → createRevisionWebSocket(sessionId, callbacks)
  │   → WS connects to: /api/ws/revision/:sessionId
  │   → Wait for connection (5s timeout)
  │
  ├─> WebSocket: sendWebSocketMessage(messageToSend)
  │   → Backend processes → RevisionWebSocketResponse
  │   → Hook receives via WebSocket callback
  │   → Hook transforms to ChatMessage[] (AI)
  │     → Handles multiple_bubbles format (array)
  │     → Handles single message format (string - quiz)
  │   → Updates local state
  │
  └─> Persistence: AI messages saved after WebSocket response
      → For each AI message in response:
        → chatService.saveChatMessage(UiChatMessage)
        → mapUiChatMessageToDbChatMessage()
        → Repository.saveChatMessage(StudentTopicRevisionChatMessages)
        → Supabase INSERT
```

### Load History (Optional - via React Query)
```
Hook.useQuery(['chat-history', userId, topicId, examId])
  → chatService.getChatHistory(userId, topicId)
    → Repository.getTopicChatHistory(userId, topicId)
      → Supabase SELECT (ordered by created_at ASC)
    → mapDbChatMessageToUiChatMessage() for each message
  → Returns UiChatMessage[]
  → Stored in historicalMessages (separate from active messages)
```

## Models by Layer

| Layer | Model | Key Fields | Notes |
|-------|-------|------------|-------|
| **UI** | `ChatMessage` | content, sender, timestamp, messageType?, buttons?, section?, suggestedQuestions? | Internal hook state model |
| **Hook** | `ChatMessage` | Same as UI (internal state) | Used for real-time display |
| **Hook** | `UiChatMessage` | id?, sender, content, timestamp, isHighlighted?, suggestedQuestions? | Used for persistence |
| **Hook** | `RevisionStartRequest` | topic, student_id, session_id, conversation_count | API request model |
| **Hook** | `RevisionStartResponse` | response (string \| RevisionResponseMessage[]), session_id, conversation_count, message_format, current_stage, timestamp, etc. | API response model |
| **Hook** | `RevisionWebSocketResponse` | type, content (string \| RevisionResponseMessage[]), message_format, conversation_count, current_stage | WebSocket response model |
| **Service** | `UiChatMessage` | Standardized UI model | Service layer uses UI models |
| **Service** | `RevisionStartRequest/Response` | API models | Delegated to revisionApiService |
| **Repository** | `StudentTopicRevisionChatMessages` | user_id, topic_id, is_exam_topic, sender, content, is_highlighted, suggested_questions, created_at | Database model |
| **Database** | `student_topic_revision_chat_messages` | Table schema matching DB model | Supabase table |

## Key Transformations

1. **API → UI**: `RevisionStartResponse/RevisionWebSocketResponse` → `ChatMessage[]` 
   - Normalization in hook using `normalizeContentToString()`
   - Handles multiple response formats (string, array, null)
   - Extracts message_type, section, buttons from structured responses

2. **UI → DB**: `ChatMessage` → `UiChatMessage` → `StudentTopicRevisionChatMessages` 
   - Via `mapUiChatMessageToDbChatMessage()` in dataMappers.ts
   - Includes `is_exam_topic` flag (from hook's examId parameter)

3. **DB → UI**: `StudentTopicRevisionChatMessages` → `UiChatMessage` 
   - Via `mapDbChatMessageToUiChatMessage()` in dataMappers.ts
   - Converts created_at timestamp to Date object

## Implementation Changes from Original Architecture

### ✅ Changes Implemented

1. **Hook Name**: Changed from `useNewRevisionChat.ts` → `useRevisionChat.ts`
   - Single unified hook for all revision chat functionality

2. **Service Layer Pattern**: `chatService.ts` acts as a facade
   - Delegates API calls to `revisionApiService.ts`
   - Delegates persistence to `chatMessageRepository`
   - Follows project pattern: Service → Repository for DB operations

3. **WebSocket Management**: WebSocket connection managed internally in hook
   - Connection created lazily on first message send
   - Connection reused for subsequent messages
   - Cleanup on component unmount

4. **Exam Topic Support**: Added `examId` parameter throughout
   - Hook accepts `examId?: string`
   - Repository methods accept `isExamTopic: boolean`
   - Database stores `is_exam_topic` flag

5. **Message Persistence Timing**:
   - User messages: Saved immediately after user sends
   - AI messages: Saved after WebSocket response received
   - Both use same `chatService.saveChatMessage()` method

6. **Response Format Handling**: Robust normalization
   - Handles string, array, and null responses
   - `normalizeContentToString()` extracts content from various structures
   - Supports both `multiple_bubbles` and `single` message formats

7. **React Query Integration**: Chat history via React Query
   - Uses `useQuery` for historical messages
   - Separate from active messages state
   - Automatic caching and invalidation

### ✅ Project Pattern Compliance Review

#### Repository-Service-Hook Pattern ✅
- **Repository**: `ChatMessageRepositoryImpl` handles DB operations only
- **Service**: `chatService.ts` provides business logic facade
- **Hook**: `useRevisionChat.ts` manages React state and Query integration
- **UI**: Components consume hook, never call services/repositories directly

#### UI Model Pattern ✅
- Uses `UiChatMessage` for persistence (UI model)
- Uses `ChatMessage` for internal state (different from UI model)
- Mappers in `dataMappers.ts` handle transformations
- Service layer returns UI models, not data models

#### Data Mapper Pattern ✅
- `mapDbChatMessageToUiChatMessage()`: DB → UI
- `mapUiChatMessageToDbChatMessage()`: UI → DB
- Mappers handle field name conversions (snake_case ↔ camelCase)
- Mappers handle type conversions (string → Date)

#### Type Safety ✅
- All models properly typed in TypeScript
- API types in `src/types/revisionApi.ts`
- UI models in `src/lib/types/uiModels.ts`
- Data models in `src/lib/types/dataModels.ts`

#### Error Handling ✅
- Try-catch blocks in repository and service layers
- Error logging with context
- React Query error handling in hook
- User-friendly error messages via toast notifications

#### Loading States ✅
- `isLoadingConcepts` and `isLoadingMessages` from React Query
- `isThinking` for WebSocket operations
- Mutation states (`isMarkingConcept`, `isSavingMessage`)

### ⚠️ Potential Improvements

1. **Repository Interface**: `ChatMessageRepository` has duplicate method signature
   - Line 13 and 28 both define `getTopicChatHistory` with different signatures
   - Should consolidate to single method with optional `examId` parameter

2. **Service Method Naming**: Could be more explicit
   - `chatService.startRevisionSession()` delegates to `revisionApiService`
   - Consider: `chatService.startRevisionSessionViaApi()` or keep as facade pattern

3. **WebSocket Error Recovery**: Could add reconnection logic
   - Currently fails on connection timeout
   - Could implement exponential backoff retry

4. **Message Persistence**: AI messages saved individually in loop
   - Could batch save multiple AI messages
   - Currently saves each message separately (lines 359-371 in hook)

5. **Historical Messages**: Not merged with active messages
   - `historicalMessages` loaded but not displayed in UI
   - Could merge on session start for continuity

## Architecture Diagram Comparison

### Original Architecture (from doc)
```
UI → useNewRevisionChat.ts → revisionApiService + chatService → Repository → DB
```### Current Implementation
```
UI → useRevisionChat.ts → chatService (facade) → revisionApiService (API) + chatMessageRepository (DB)
                         └─> WebSocket management (internal)
```### Key Difference
- **Original**: Hook directly calls both API service and chat service
- **Current**: Hook calls chat service, which delegates to API service and repository
- **Current**: WebSocket management is internal to hook (not shown in original)
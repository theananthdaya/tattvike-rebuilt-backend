# ChatMessage vs UiChatMessage - Why Two Models?

## Overview

The codebase uses **two different message models** for different purposes:

1. **`ChatMessage`** - Internal hook state model (UI rendering)
2. **`UiChatMessage`** - Persistence model (database operations)

## Model Definitions

### ChatMessage (Hook Internal State)
```typescript
// Defined in: src/hooks/revision/useRevisionChat.ts
export interface ChatMessage {
  content: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  messageType?: 'response' | 'buttons' | 'followup' | 'concept_section' | 
               'transition' | 'mastery_feedback' | 'mastery_buttons';
  section?: string;              // For concept_section messages
  buttons?: RevisionButton[];     // Interactive buttons for UI
  suggestedQuestions?: string[];  // Extracted from buttons
}
```

**Purpose**: Used for **real-time UI rendering** with rich formatting and interactivity.

**Key Features**:
- ✅ Has `messageType` for conditional rendering (buttons, sections, etc.)
- ✅ Has `buttons` array for interactive UI elements
- ✅ Has `section` for structured content display
- ✅ Used in hook's `messages` state array
- ✅ Created directly from API responses (WebSocket/HTTP)

### UiChatMessage (Persistence Model)
```typescript
// Defined in: src/lib/types/uiModels.ts
export interface UiChatMessage {
  id?: string;
  sender: "user" | "ai";
  content: string;
  timestamp: Date;
  isHighlighted?: boolean;
  suggestedQuestions?: string[];
}
```

**Purpose**: Used for **database persistence** - simpler, database-friendly structure.

**Key Features**:
- ✅ Has `id` for database primary key
- ✅ Simpler structure (no UI-specific fields)
- ✅ Used when saving to/loading from database
- ✅ Compatible with database schema
- ✅ Part of UI model hierarchy (follows project patterns)

## Usage Flow

### Visual Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│ REAL-TIME MESSAGES (ChatMessage)                            │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  API/WebSocket Response                                     │
│         │                                                    │
│         ▼                                                    │
│  ChatMessage (Rich UI Model)                                │
│  - messageType: 'buttons'                                   │
│  - buttons: [{text, action}]                                │
│  - section: 'Concept Name'                                  │
│  - content: "..."                                           │
│         │                                                    │
│         ▼                                                    │
│  React State (messages: ChatMessage[])                      │
│         │                                                    │
│         ▼                                                    │
│  UI Display (with buttons, sections, formatting)           │
│                                                              │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ PERSISTENCE (UiChatMessage)                                 │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ChatMessage (from state)                                   │
│         │                                                    │
│         ▼                                                    │
│  Extract simple fields                                       │
│  - content ✅                                               │
│  - sender ✅                                                │
│  - timestamp ✅                                             │
│  - suggestedQuestions ✅                                    │
│  - messageType ❌ (lost)                                    │
│  - buttons ❌ (lost)                                        │
│  - section ❌ (lost)                                        │
│         │                                                    │
│         ▼                                                    │
│  UiChatMessage (Simple Persistence Model)                  │
│         │                                                    │
│         ▼                                                    │
│  Database (student_topic_revision_chat_messages)           │
│                                                              │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ LOADING HISTORY (Currently Broken)                           │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Database                                                    │
│         │                                                    │
│         ▼                                                    │
│  UiChatMessage[]                                            │
│         │                                                    │
│         ▼                                                    │
│  ❌ NOT CONVERTED TO ChatMessage                            │
│         │                                                    │
│         ▼                                                    │
│  ❌ NOT DISPLAYED IN UI                                     │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### 1. Real-Time Messages (ChatMessage)
```
API Response → ChatMessage → UI Display
```

**Example**: When user sends a message or receives WebSocket response:
```typescript
// Hook creates ChatMessage for immediate UI display
const userMsg: ChatMessage = {
  content: userMessage,
  sender: 'user',
  timestamp: new Date(),
};
setMessages((prev) => [...prev, userMsg]); // ✅ Immediate UI update

// AI response from WebSocket
const aiMessages: ChatMessage[] = data.content.map((msg) => ({
  content: msg.assistant_message,
  sender: 'ai',
  timestamp: new Date(),
  messageType: msg.message_type,  // ✅ UI rendering info
  section: msg.section,           // ✅ UI rendering info
  buttons: msg.buttons,           // ✅ UI rendering info
  suggestedQuestions: msg.buttons?.map(b => b.text),
}));
setMessages((prev) => [...prev, ...aiMessages]); // ✅ Immediate UI update
```

### 2. Persistence (UiChatMessage)
```
ChatMessage → UiChatMessage → Database
```

**Example**: When saving messages to database:
```typescript
// Convert ChatMessage to UiChatMessage for persistence
await saveChatMessage(userId, topicId, false, {
  sender: 'ai',
  content: msg.content,              // ✅ Extract simple fields
  timestamp: msg.timestamp,
  isHighlighted: false,
  suggestedQuestions: msg.suggestedQuestions, // ✅ Preserve suggestions
  // ❌ messageType, buttons, section NOT saved (UI-only)
});
```

### 3. Loading History (UiChatMessage → ChatMessage?)
```
Database → UiChatMessage → (Currently NOT converted back to ChatMessage)
```

**Current Implementation**: Historical messages are loaded as `UiChatMessage[]` but stored separately in `historicalMessages` and **not displayed** in the active chat.

## Why Two Models?

### ✅ Separation of Concerns

1. **UI State vs Persistence**
   - `ChatMessage`: Optimized for React state and UI rendering
   - `UiChatMessage`: Optimized for database storage

2. **Different Lifecycles**
   - `ChatMessage`: Lives in React state, ephemeral, can be lost on refresh
   - `UiChatMessage`: Persisted in database, survives refreshes

3. **Different Data Requirements**
   - `ChatMessage`: Needs UI-specific fields (`messageType`, `buttons`, `section`)
   - `UiChatMessage`: Only needs essential data for persistence

### ✅ Database Schema Constraints

The database table `student_topic_revision_chat_messages` doesn't store UI-specific fields:
```sql
-- Database schema (simplified)
CREATE TABLE student_topic_revision_chat_messages (
  id UUID PRIMARY KEY,
  user_id UUID,
  topic_id UUID,
  sender TEXT,              -- ✅ Stored
  content TEXT,             -- ✅ Stored
  is_highlighted BOOLEAN,   -- ✅ Stored
  suggested_questions TEXT[], -- ✅ Stored
  -- ❌ messageType NOT stored (UI-only)
  -- ❌ buttons NOT stored (UI-only, can be regenerated)
  -- ❌ section NOT stored (UI-only)
);
```

### ✅ Project Pattern Compliance

Following the project's **UI Model Pattern**:
- UI models (`UiChatMessage`) are used for service layer
- Internal state models (`ChatMessage`) are used for component state
- Mappers handle transformations between layers

## Current Implementation Issues

### ⚠️ Issue 1: Historical Messages Not Used

**Problem**: Historical messages are loaded as `UiChatMessage[]` but never converted back to `ChatMessage` for display.

```typescript
// Hook loads history
const { data: historicalMessages = [] } = useQuery<UiChatMessage[]>({
  queryKey: chatQueryKey,
  queryFn: () => getChatHistory(userId, topicId),
});

// But historicalMessages is never used in UI!
// Only active messages (ChatMessage[]) are displayed
```

**Impact**: Chat history is loaded but not shown to users.

**Solution**: Convert `UiChatMessage[]` → `ChatMessage[]` on session start:
```typescript
// Convert historical messages to ChatMessage format
const historicalChatMessages: ChatMessage[] = historicalMessages.map(msg => ({
  content: msg.content,
  sender: msg.sender,
  timestamp: msg.timestamp,
  messageType: 'response', // Default, could infer from content
  suggestedQuestions: msg.suggestedQuestions,
}));

// Merge with active messages
setMessages([...historicalChatMessages, ...activeMessages]);
```

### ⚠️ Issue 2: Loss of UI Context on Persistence

**Problem**: When saving `ChatMessage` → `UiChatMessage`, UI-specific fields are lost:
- `messageType` - Lost
- `buttons` - Lost (only `suggestedQuestions` preserved)
- `section` - Lost

**Impact**: When loading history, messages lose their original formatting/buttons.

**Potential Solutions**:

1. **Store UI metadata in database** (add columns):
   ```sql
   ALTER TABLE student_topic_revision_chat_messages 
   ADD COLUMN message_type TEXT,
   ADD COLUMN section TEXT,
   ADD COLUMN buttons_json JSONB;
   ```

2. **Infer UI context from content** (current approach):
   - Parse content to determine `messageType`
   - Regenerate buttons from `suggestedQuestions`
   - Infer section from content structure

3. **Don't persist UI state** (current approach):
   - Accept that UI formatting is ephemeral
   - Only persist essential message data

## Recommended Approach

### Option A: Keep Current Separation (Recommended)

**Pros**:
- ✅ Clean separation of concerns
- ✅ Database schema stays simple
- ✅ UI state is ephemeral (as it should be)

**Cons**:
- ❌ Historical messages lose formatting
- ❌ Need to regenerate UI context on load

**Implementation**: Convert `UiChatMessage` → `ChatMessage` when loading history, inferring UI context from content.

### Option B: Store UI Metadata

**Pros**:
- ✅ Preserves exact UI state
- ✅ Historical messages display correctly

**Cons**:
- ❌ More complex database schema
- ❌ Tighter coupling between UI and persistence
- ❌ UI changes require migrations

**Implementation**: Add UI fields to database schema and `UiChatMessage` model.

## Conclusion

**The two models exist for good reasons**:
1. **Separation of concerns**: UI state vs persistence
2. **Different requirements**: Rich UI rendering vs simple storage
3. **Project patterns**: Follows UI model hierarchy

**Current gap**: Historical messages aren't being used. Consider converting `UiChatMessage[]` → `ChatMessage[]` when loading history to merge with active messages.


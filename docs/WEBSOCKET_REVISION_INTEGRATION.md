# WebSocket Revision Chat Integration

## Overview
The AI Revision chat system now uses a hybrid approach:
1. **Initial session**: REST API call to `/api/revision/start`
2. **Follow-up messages**: WebSocket connection at `ws://localhost:8000/api/ws/revision/{sessionId}`

## Flow

### 1. User Clicks "AI Revision" Button
- `TopicRevision` component renders `AIRevisionChatNew`
- `AIRevisionChatNew` mounts and automatically calls `startSession()`
- Topic title is formatted as `"Chapter X - Topic Title"` using `lessonOrderNumber`

### 2. Initial Session Start (REST API)
**Endpoint**: `POST /api/revision/start`

**Payload**:
```json
{
  "topic": "Chapter 5 - Forces: Pushes and Pulls!",
  "student_id": "user-uuid",
  "session_id": "user-uuid-topic-uuid-timestamp",
  "conversation_count": 0
}
```

**Response**: Array of messages with concept sections, buttons, etc.

### 3. Follow-up Messages (WebSocket)
**WebSocket URL**: `ws://localhost:8000/api/ws/revision/{sessionId}`

**Message Format**: Plain text string (button action or user question)
- Button actions: `"re_explain"`, `"more_examples"`, `"check_understanding"`
- User questions: Any free-form text like `"Can you explain gravity?"`, `"I don't understand friction"`

**Response Format**:
All WebSocket responses follow this structure, but with **two different content formats**:

#### Format 1: Multiple Bubbles (Array)
Used for: re_explain, more_examples, and most responses
```json
{
  "type": "message",
  "content": [
    {
      "assistant_message": "The AI's response text here...",
      "message_type": "response"
    },
    {
      "assistant_message": "What would you like to do next?",
      "message_type": "buttons",
      "buttons": [
        { "text": "I need more examples", "action": "more_examples" },
        { "text": "Can you re-explain?", "action": "re_explain" },
        { "text": "Let me check my understanding with some Q&A", "action": "check_understanding" }
      ]
    }
  ],
  "message_format": "multiple_bubbles",
  "conversation_count": 57,
  "is_session_complete": false,
  "current_stage": "button_response",
  "sources": []
}
```

#### Format 2: Single Message (String)
Used for: check_understanding (quiz questions)
```json
{
  "type": "message",
  "content": "Great! Let's test your understanding. You need to answer 2 questions correctly to master this concept.\n\n**Progress: 0/2 correct answers**\n\n**Question 1:**\nA toy car is rolling across the floor and slowly comes to a stop. What force is causing it to slow down?",
  "message_format": "single",
  "conversation_count": 86,
  "is_session_complete": false,
  "current_stage": "quiz_question",
  "sources": []
}
```

**Response Types Handled**:
- `type: "message"` - Normal conversation flow (handled ✅)
- `type: "error"` - Backend error occurred (handled ✅)
- `type: "complete"` - Session completed (handled ✅)

**Content Message Types**:
- `"response"` - AI teaching content, explanations, feedback (white bubble)
- `"buttons"` - Action buttons for user to choose next step (transparent, buttons only)
- `"concept_section"` - Structured sections with section metadata (purple gradient bubble)
  - Sections: "Concept Name" 📚, "Explanation" 💡, "Examples" ✨
- `"transition"` - Progress/status updates between concepts (green gradient bubble, centered)
- `"followup"` - Follow-up prompts or questions (white bubble)

## Message Formats

The backend uses two different message formats indicated by `message_format` field:

### 1. `"multiple_bubbles"` (Array Content)
- **Content type**: `Array<RevisionResponseMessage>`
- **Used for**: Most interactions (re_explain, more_examples, feedback)
- **Rendering**: Each item in array displayed as separate chat bubble
- **Typical structure**: 
  - First message: Main content (explanation, examples, feedback)
  - Second message: Action buttons

### 2. `"single"` (String Content)
- **Content type**: `string`
- **Used for**: Quiz questions during check_understanding flow
- **Rendering**: Single chat bubble with the entire string
- **Current stage**: Usually `"quiz_question"`
- **Special markers**: Progress tracker embedded in content (e.g., "**Progress: 0/2 correct answers**")

### Current Stage Values
- `"button_response"` - Waiting for user to click action button or ask question
- `"quiz_question"` - Quiz mode, waiting for user's answer to question
- `"quiz_complete"` - Quiz finished, showing final feedback
- Other stages may exist for different interaction patterns

## Files Modified

### 1. Service Layer
- **`src/services/revisionApiService.ts`**
  - Added `createRevisionWebSocket()` - Creates WebSocket connection
  - Added `sendWebSocketMessage()` - Sends messages through WebSocket

### 2. Types
- **`src/types/revisionApi.ts`**
  - Added `RevisionWebSocketResponse` interface

### 3. Hook
- **`src/hooks/revision/useNewRevisionChat.ts`**
  - Updated `sendMessage()` to use WebSocket instead of Supabase
  - Added WebSocket connection management with cleanup
  - Maintains WebSocket connection across multiple messages

### 4. Data Layer
- **`src/repositories/implementations/TopicRepositoryImpl.ts`**
  - Updated `getTopicById()` to fetch lesson information
  
- **`src/services/topicService.ts`**
  - Updated `getTopicWithProgress()` to include `lessonOrderNumber`
  
- **`src/lib/types/uiModels.ts`**
  - Added `lessonOrderNumber` field to `TopicWithProgress`

### 5. Component
- **`src/components/topic/TopicRevision.tsx`**
  - Formats topic title with chapter number before passing to chat

## Message Types

The system supports multiple message types from the backend:

- **`response`**: General AI response text
- **`buttons`**: Action buttons for user interaction
- **`followup`**: Follow-up questions or prompts
- **`concept_section`**: Structured concept teaching with section metadata
  - Sections: "Concept Name", "Explanation", "Examples", etc.

## WebSocket Lifecycle

1. **Connection**: Created on first `sendMessage()` call after initial session
2. **Reuse**: Same WebSocket connection is reused for all follow-up messages
3. **Cleanup**: Closed when component unmounts
4. **Error Handling**: Automatic reconnection logic (creates new connection if closed)

## Interaction Flows

### Flow 1: Re-explain Request
1. User clicks "Can you re-explain?" button
2. Frontend sends: `"re_explain"` via WebSocket
3. Backend responds with:
   - One `response` message with fresh explanation
   - One `buttons` message with action options
4. Both messages displayed as separate chat bubbles

### Flow 2: More Examples Request
1. User clicks "I need more examples" button
2. Frontend sends: `"more_examples"` via WebSocket
3. Backend responds with:
   - One `response` message with additional examples
   - One `buttons` message with action options

### Flow 3: Q&A Check Understanding (Quiz Mode)
1. User clicks "Let me check my understanding with some Q&A" button
2. Frontend sends: `"check_understanding"` via WebSocket
3. Backend responds with:
   - **Format**: Single string message (not array)
   - **`message_format`**: `"single"`
   - **`current_stage`**: `"quiz_question"`
   - Content includes: Progress tracker (e.g., "0/2 correct answers") and the question
4. Question displayed as single chat bubble
5. User types their answer in the input field
6. Frontend sends user's answer via WebSocket
7. Backend responds with:
   - **Format**: Can be single or multiple_bubbles
   - Feedback on correctness
   - Either next question or completion message
   - **`current_stage`**: May update to `"quiz_complete"` or remain `"quiz_question"`

**Example Quiz Question Response**:
```json
{
  "content": "Great! Let's test your understanding. You need to answer 2 questions correctly.\n\n**Progress: 0/2 correct answers**\n\n**Question 1:**\nA toy car is rolling across the floor and slowly comes to a stop. What force is causing it to slow down?",
  "message_format": "single",
  "current_stage": "quiz_question"
}
```

### Flow 4: Free-form Questions
1. User types custom question in input field
2. Frontend sends user's question via WebSocket
3. Backend responds with:
   - One or more `response` messages with answers
   - One `buttons` message with action options

### Flow 5: Next Concept (Progress)
**Note**: This flow is triggered **automatically by the backend**, typically after successfully completing a quiz or demonstrating mastery of the current concept. It cannot be manually triggered.

1. User completes current concept (e.g., answers quiz correctly, demonstrates understanding)
2. Backend automatically sends `next_concept` response **without** user action
3. Frontend receives `multiple_bubbles` format with:
   - One `transition` message (e.g., "Perfect! Moving to the next concept...")
   - Multiple `concept_section` messages:
     - Section: "Concept Name" (the new concept title)
     - Section: "Explanation" (teaching content)
     - Section: "Examples" (examples of the concept)
   - One `buttons` message with action options
4. All messages display as separate styled bubbles

**Important**: Simply asking "Can you move to the next concept?" will NOT trigger this flow. The backend must decide when to progress based on learning analytics and completion criteria.

**Example Next Concept Response**:
```json
{
  "content": [
    {
      "assistant_message": "Perfect! Moving to the next concept...",
      "message_type": "transition"
    },
    {
      "assistant_message": "💡 **Wind and Friction**",
      "message_type": "concept_section",
      "section": "Concept Name"
    },
    {
      "assistant_message": "📖 **What are Wind and Friction?**\n\n...",
      "message_type": "concept_section",
      "section": "Explanation"
    },
    {
      "assistant_message": "🌟 **Examples of Wind and Friction**\n\n...",
      "message_type": "concept_section",
      "section": "Examples"
    }
  ],
  "message_format": "multiple_bubbles",
  "current_stage": "explain"
}
```

## Data Persistence

- **User messages**: Saved to Supabase immediately when sent
- **AI responses**: Saved to Supabase after receiving from WebSocket
- **Purpose**: Chat history, analytics, review later

## Environment Variable

```env
VITE_REVISION_API_URL=http://localhost:8000
```

The WebSocket URL is automatically derived by replacing `http://` with `ws://`.

## Debugging

Enable console logs by checking browser console for:
- `[WebSocket] 📤 Sending message:` - Outgoing messages
- `[WebSocket] 📨 Raw message received:` - Incoming raw data
- `[WebSocket] 📦 Parsed data:` - Parsed JSON structure
- `[useNewRevisionChat] WebSocket response:` - Full response object
- `[useNewRevisionChat] Processing multiple_bubbles format` - Array content detected
- `[useNewRevisionChat] Processing single message format (quiz)` - String content detected

## Testing Checklist

### ✅ Initial Session
- [ ] Click "AI Revision" button
- [ ] REST API call to `/api/revision/start` appears in Network tab
- [ ] Topic title includes chapter number: "Chapter X - Topic Title"
- [ ] Initial teaching content displays with concept sections
- [ ] Action buttons appear below content

### ✅ Re-explain Flow
- [ ] Click "Can you re-explain?" button
- [ ] WebSocket sends: `"re_explain"`
- [ ] Receives `multiple_bubbles` format
- [ ] Multiple chat bubbles appear (explanation + buttons)

### ✅ More Examples Flow
- [ ] Click "I need more examples" button
- [ ] WebSocket sends: `"more_examples"`
- [ ] Receives `multiple_bubbles` format
- [ ] Examples appear with action buttons

### ✅ Check Understanding Flow (Quiz)
- [ ] Click "Let me check my understanding with some Q&A" button
- [ ] WebSocket sends: `"check_understanding"`
- [ ] Receives `single` format (string content)
- [ ] Progress tracker appears (e.g., "0/2 correct answers")
- [ ] Question appears as single bubble
- [ ] Type answer and send
- [ ] Feedback appears (correct/incorrect)
- [ ] Next question or completion message appears

### ✅ Free-form Questions
- [ ] Type custom question
- [ ] WebSocket sends user's question
- [ ] AI response appears
- [ ] Action buttons appear

### ✅ Next Concept Flow
- [ ] Complete current concept (e.g., finish quiz)
- [ ] Transition message appears (green bubble, centered)
- [ ] Message says something like "Perfect! Moving to the next concept..."
- [ ] New concept name appears (purple gradient bubble with 📚)
- [ ] Explanation appears (purple gradient bubble with 💡)
- [ ] Examples appear (purple gradient bubble with ✨)
- [ ] Action buttons appear
- [ ] All bubbles styled correctly

### ✅ Message Type Styling
- [ ] `response` messages → White bubble
- [ ] `concept_section` messages → Purple gradient bubble with left border
- [ ] `transition` messages → Green gradient bubble, centered with 🎯
- [ ] `buttons` messages → Transparent, shows buttons only
- [ ] All emojis display correctly (📚 💡 ✨ 🎯)

### ✅ WebSocket Connection
- [ ] Single connection created on first message
- [ ] Same connection reused for all follow-ups
- [ ] Connection closes when leaving chat
- [ ] Console shows all WebSocket lifecycle events

### ✅ Error Handling
- [ ] Backend offline → User-friendly error message
- [ ] Network error → Toast notification
- [ ] Invalid response → Logged to console, doesn't crash app


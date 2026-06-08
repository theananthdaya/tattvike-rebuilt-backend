# Chat Message Type Unification

## What Was Done

I've successfully unified the `UiChatMessage` and `ChatMessage` types into a single type by adding the fields from `ChatMessage` to `UiChatMessage`.

### Changes Made:

**1. Updated `src/lib/types/uiModels.ts`** (Line 126-136):
   - Added `messageType`, `section`, and `buttons` fields to `UiChatMessage`
   - These fields were previously only in the `ChatMessage` interface

```typescript
export interface UiChatMessage {
  id?: string;
  sender: "user" | "ai";
  content: string;
  timestamp: Date;
  isHighlighted?: boolean;
  suggestedQuestions?: string[];
  messageType?: 'response' | 'buttons' | 'followup' | 'concept_section' | 'transition' | 'mastery_feedback' | 'mastery_buttons';
  section?: string;
  buttons?: Array<{ text: string; action: string }>;
}
```

### What You Need to Do Next:

**2. Update `src/hooks/revision/useRevisionChat.ts`**:
   - Remove the `ChatMessage` interface (lines 29-37)
   - Replace all uses of `ChatMessage` with `UiChatMessage`
   - This includes:
     - Line 69: `useState<ChatMessage[]>` → `useState<UiChatMessage[]>`
     - Line 209: `ChatMessage[]` → `UiChatMessage[]`
     - Line 280: `ChatMessage` → `UiChatMessage`
     - Line 302: `ChatMessage[]` → `UiChatMessage[]`

The change is simple: you are consolidating two almost identical types into one. The `UiChatMessage` now has all the fields that both types needed.

## Why This Change?

Having both `UIChatMessage` and `ChatMessage` as separate types was redundant and confusing. Now there's a single unified type (`UiChatMessage`) that can be used throughout the application for all chat message representations.

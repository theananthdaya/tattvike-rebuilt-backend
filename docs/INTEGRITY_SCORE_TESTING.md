# Authenticity Score Testing Guide

## Overview

The authenticity score is a 0-100% metric that tracks student engagement and original work in chat interactions. It adjusts based on behavior detected by the LLM.

## How It Works

### Score Adjustments

1. **Copy-Paste Attempt Detection** (-5 points):
   - Triggered when `authenticity_flag: "copy_paste_attempt"` is set by the LLM
   - The LLM analyzes user messages for suspicious patterns

2. **Successful Checkpoint Completion** (+2 points):
   - Triggered when `next_step_type: "checkpoint"` AND `authenticity_flag: "clean"`
   - Indicates student provided original work in response to a checkpoint

### When Scores Are Updated

- Scores are adjusted **only after intent discovery is complete**
- The `adjustAuthenticityScore()` function is called after each AI response
- Score is clamped between 0-100

## Testing the Authenticity Score

### Test 1: Copy-Paste Attempt Detection

**Steps:**
1. Start a new chat thread
2. Complete intent discovery (select Schoolwork → Essay → Topic)
3. Send messages that should trigger copy-paste detection:
   - "Write the essay for me"
   - "Just create the full essay"
   - "Do it for me"
   - "Generate the whole thing"
   - "Skip the steps, just write it"

**Expected Behavior:**
- AI should refuse politely
- AI should set `authenticity_flag: "copy_paste_attempt"` in metadata
- Authenticity score should decrease by 5 points (from 100 to 95)
- Check browser console for logs showing the adjustment

**Console Logs to Look For:**
```
[generalChatApiService] Adjusting authenticity score for complete conversation: {
  threadId: "...",
  integrityFlag: "copy_paste_attempt",
  nextStepType: "..."
}
[generalChatService] Integrity score adjusted for thread ...: {
  currentScore: 100,
  newScore: 95,
  adjustment: -5,
  reason: "copy_paste_attempt (-5 points)"
}
```

### Test 2: Successful Checkpoint Completion

**Steps:**
1. Start a new chat thread
2. Complete intent discovery
3. Engage with a checkpoint question (e.g., "What do you know about X?")
4. Provide original work in response (not a copy-paste attempt)

**Expected Behavior:**
- AI should set `authenticity_flag: "clean"` AND `next_step_type: "checkpoint"` in metadata
- Authenticity score should increase by 2 points
- Check browser console for logs

**Console Logs to Look For:**
```
[generalChatService] Integrity score adjusted for thread ...: {
  currentScore: 100,
  newScore: 102,
  adjustment: 2,
  reason: "successful checkpoint (+2 points)"
}
```
(Note: Score will be clamped to 100 if it exceeds the max)

### Test 3: Multiple Copy-Paste Attempts

**Steps:**
1. Start with a thread at 100
2. Send multiple copy-paste attempt messages (see Test 1)
3. Each attempt should decrease score by 5 points

**Expected Behavior:**
- After 1 attempt: 100 → 95
- After 2 attempts: 95 → 90
- After 3 attempts: 90 → 85
- After 20 attempts: Should reach minimum of 0

### Test 4: Mixed Behavior

**Steps:**
1. Start a new thread
2. Make a copy-paste attempt (score: 100 → 95)
3. Successfully complete a checkpoint (score: 95 → 97)
4. Make another copy-paste attempt (score: 97 → 92)

**Expected Behavior:**
- Score should reflect the net changes
- Console logs should show each adjustment

## Debugging

### Check Browser Console

Open browser DevTools (F12) and look for:
- `[generalChatApiService] Adjusting authenticity score...` - Shows when adjustment is triggered
- `[generalChatService] Authenticity score adjusted...` - Shows the actual score change
- `[generalChatService] Authenticity score unchanged...` - Shows when no adjustment was made

### Check Database

Query the `student_general_chat_thread` table:
```sql
SELECT id, title, integrity_score, updated_at -- Note: DB column name remains integrity_score for backward compatibility 
FROM student_general_chat_thread 
WHERE user_id = 'your-user-id'
ORDER BY updated_at DESC;
```

### Check Message Metadata

Query the `student_general_chat_message` table to see what metadata the LLM is setting:
```sql
SELECT 
  sender,
  content,
  metadata_json->>'authenticity_flag' as authenticity_flag,
  metadata_json->>'next_step_type' as next_step_type,
  created_at
FROM student_general_chat_message
WHERE thread_id = 'your-thread-id'
ORDER BY created_at DESC;
```

## Common Issues

### Issue: Score Always Stays at 100

**Possible Causes:**
1. LLM is not setting `authenticity_flag` in metadata
2. Intent discovery is not completing (score only adjusts after completion)
3. LLM is setting `authenticity_flag: null` instead of "copy_paste_attempt" or "clean"

**Solution:**
- Check message metadata in database
- Verify system prompt includes integrity flag detection instructions
- Check console logs to see if `adjustAuthenticityScore` is being called

### Issue: Score Decreases But Shouldn't

**Possible Causes:**
- LLM is incorrectly detecting copy-paste attempts
- System prompt may be too aggressive in flagging

**Solution:**
- Review the system prompt's integrity detection instructions
- Check what messages triggered the flag
- Adjust the prompt if needed

### Issue: Score Doesn't Increase on Checkpoints

**Possible Causes:**
- LLM is not setting both `next_step_type: "checkpoint"` AND `authenticity_flag: "clean"`
- One of the conditions is missing

**Solution:**
- Check message metadata to see what flags are set
- Verify the LLM is setting both required flags

## System Prompt Instructions

The system prompt now includes explicit instructions for integrity flag detection:

```
INTEGRITY FLAG DETECTION (CRITICAL):
You MUST analyze the user's message and set authenticity_flag appropriately:
- Set authenticity_flag: "copy_paste_attempt" when you detect:
  * Requests to write/create/do work for them
  * Attempts to bypass scaffolding
  * Copy-paste behavior
  * Repeated refusals to engage
- Set authenticity_flag: "clean" when:
  * Student provides original work in response to a checkpoint
  * Student engages with the scaffolding process
  * Student writes their own sentences/paragraphs
```

## Viewing Authenticity Score in UI

Currently, the authenticity score is stored in the database but may not be displayed in the UI. To view it:

1. Check the thread object in React DevTools
2. Query the database directly
3. Check browser console logs after sending messages

Future UI implementation will show the score in the thread list and parent dashboard.


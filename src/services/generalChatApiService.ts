import { LLMServiceFactory } from './llm/LLMServiceFactory';
import { getMaturityProfile, initializeMaturityProfileFromGrade } from './maturityProfileService';
import { parentStrictModeRepository } from '@/repositories/implementations/ParentStrictModeRepositoryImpl';
import { parentStudentLinkRepository } from '@/repositories/implementations/ParentStudentLinkRepositoryImpl';
import { profileRepository } from '@/repositories/implementations/ProfileRepositoryImpl';
import { 
  UIGeneralChatMessage,
  ChatMetadata,
  UIGeneralChatMessageCreateRequest
} from '@/lib/types/uiModels';
import { getLastMessages, saveMessage, adjustAuthenticityScore } from './generalChatService';
import {
  RESPONSE_LIMITS,
  CHECKPOINT_CONFIG,
  STUDENT_LEVEL_CONFIG,
  THREAD_TITLE_CONFIG,
  CONVERSATION_HISTORY_CONFIG,
  SYSTEM_INSTRUCTIONS,
  GENERAL_CHAT_PROVIDER_CONFIG,
} from '@/config/generalChatConfig';

/**
 * Extract discovered context from conversation history
 * Looks through messages to find intent discovery metadata
 */
function extractDiscoveredContext(messages: UIGeneralChatMessage[]): {
  currentPhase: 'initial' | 'category_selected' | 'topic_asked' | 'type_asked' | 'source_asked' | 'work_details_asked' | 'complete';
  context: {
    primaryIntent?: 'explore' | 'research' | 'schoolwork';
    schoolSubject?: string;
    workType?: 'qa' | 'essay' | 'analysis';
    analysisSourceType?: 'text' | 'image' | 'url' | 'document' | 'audio' | 'video';
    topicOrSubject?: string;
  };
} {
  // Find the most recent metadata with intent discovery info
  let latestMetadata: ChatMetadata | null = null;
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].metadata) {
      latestMetadata = messages[i].metadata;
      break;
    }
  }

  if (!latestMetadata || latestMetadata.intent_discovery_phase === 'complete' || !latestMetadata.intent_discovery_phase) {
    // Check if we have any discovered context
    if (latestMetadata?.primary_intent) {
      return {
        currentPhase: 'complete',
        context: {
          primaryIntent: latestMetadata.primary_intent,
          schoolSubject: latestMetadata.school_subject || undefined,
          workType: latestMetadata.work_type || undefined,
          analysisSourceType: latestMetadata.analysis_source_type || undefined,
          topicOrSubject: latestMetadata.topic_or_subject || undefined,
        },
      };
    }
    return { currentPhase: 'initial', context: {} };
  }

  return {
    currentPhase: latestMetadata.intent_discovery_phase,
    context: {
      primaryIntent: latestMetadata.primary_intent || undefined,
      schoolSubject: latestMetadata.school_subject || undefined,
      workType: latestMetadata.work_type || undefined,
      analysisSourceType: latestMetadata.analysis_source_type || undefined,
      topicOrSubject: latestMetadata.topic_or_subject || undefined,
    },
  };
}

/**
 * Parse user response to extract intent information
 * Attempts to extract structured data from user's natural language response
 */
function parseUserResponseForIntent(
  userMessage: string,
  currentPhase: 'initial' | 'category_selected' | 'topic_asked' | 'type_asked' | 'source_asked' | 'work_details_asked' | 'complete',
  previousContext: {
    primaryIntent?: 'explore' | 'research' | 'schoolwork';
    schoolSubject?: string;
    workType?: 'qa' | 'essay' | 'analysis';
    analysisSourceType?: 'text' | 'image' | 'url' | 'document' | 'audio' | 'video';
    topicOrSubject?: string;
  }
): ChatMetadata {
  const message = userMessage.toLowerCase().trim();
  const metadata: ChatMetadata = {
    primary_intent: previousContext.primaryIntent || null,
    school_subject: previousContext.schoolSubject || null,
    work_type: previousContext.workType || null,
    analysis_source_type: previousContext.analysisSourceType || null,
    topic_or_subject: previousContext.topicOrSubject || null,
    intent_discovery_phase: null,
    intent: null,
    next_step_type: null,
    scaffolding_stage: null,
    authenticity_flag: null,
    mode: null,
    current_section: null,
    checkpoint_active: null,
  };

  // If intent discovery is already complete, preserve the context and don't restart
  if (currentPhase === 'complete') {
    // Keep all existing context - this is a continuation of an existing conversation
    metadata.intent_discovery_phase = 'complete';
    // Don't try to re-parse intent - just preserve what we have
    return metadata;
  }

  if (currentPhase === 'initial') {
    // Check for primary intent
    if (message.includes('explore') || message.includes('curious') || message.includes('learn about')) {
      metadata.primary_intent = 'explore';
      metadata.intent_discovery_phase = 'category_selected';
    } else if (message.includes('research') || message.includes('find') || message.includes('information')) {
      metadata.primary_intent = 'research';
      metadata.intent_discovery_phase = 'category_selected';
    } else if (message.includes('schoolwork') || message.includes('homework') || message.includes('assignment') || message.includes('essay') || message.includes('analyze')) {
      metadata.primary_intent = 'schoolwork';
      metadata.intent_discovery_phase = 'category_selected';
      
      // Smart extraction: If message contains work type keywords, extract them immediately
      // This handles cases like "essay on french revolution" where both work type and topic are present
      if (message.includes('essay') || message.includes('write')) {
        metadata.work_type = 'essay';
      } else if (message.includes('qa') || message.includes('question') || message.includes('answer')) {
        metadata.work_type = 'qa';
      } else if (message.includes('analysis') || message.includes('analyze')) {
        metadata.work_type = 'analysis';
      }
      
      // If work type is detected, try to extract topic/subject from the message
      if (metadata.work_type) {
        // Try to extract topic after common patterns like "essay on", "essay about", "on", "about"
        const topicPatterns = [
          /(?:essay|write|analysis|qa|question)\s+(?:on|about|for)\s+(.+)/i,
          /(?:on|about|for)\s+(.+)/i,
        ];
        
        for (const pattern of topicPatterns) {
          const match = userMessage.match(pattern);
          if (match && match[1]) {
            const extractedTopic = match[1].trim();
            // Try to identify if it's a school subject first
            const subjects = ['history', 'science', 'english', 'math', 'mathematics', 'biology', 'chemistry', 'physics', 'geography', 'social studies', 'literature'];
            let foundSubject = false;
            for (const subject of subjects) {
              if (extractedTopic.toLowerCase().includes(subject)) {
                metadata.school_subject = subject;
                // Extract remaining as topic (e.g., "french revolution" from "history: french revolution")
                const topicPart = extractedTopic.replace(new RegExp(subject, 'i'), '').replace(/^[\s:,-]+/, '').trim();
                if (topicPart) {
                  metadata.topic_or_subject = topicPart;
                } else {
                  metadata.topic_or_subject = extractedTopic;
                }
                foundSubject = true;
                break;
              }
            }
            if (!foundSubject) {
              // Not a known subject, treat as topic
              metadata.topic_or_subject = extractedTopic;
            }
            // If we have work_type and topic, move to work_details_asked (or source_asked if analysis)
            if (metadata.work_type === 'analysis') {
              metadata.intent_discovery_phase = 'type_asked';
            } else {
              metadata.intent_discovery_phase = 'work_details_asked';
            }
            break;
          }
        }
        
        // If no pattern matched but we have work_type, check if the message itself is the topic
        if (!metadata.topic_or_subject && !metadata.school_subject) {
          // Remove work type keywords to get potential topic
          const cleanedMessage = userMessage
            .replace(/\b(essay|write|analysis|qa|question|answer|on|about|for)\b/gi, '')
            .trim();
          if (cleanedMessage && cleanedMessage.length > 2) {
            metadata.topic_or_subject = cleanedMessage;
            if (metadata.work_type === 'analysis') {
              metadata.intent_discovery_phase = 'type_asked';
            } else {
              metadata.intent_discovery_phase = 'work_details_asked';
            }
          }
        }
      }
    }
  } else if (currentPhase === 'category_selected') {
    // Extract topic or school subject
    if (previousContext.primaryIntent === 'schoolwork') {
      // Try to identify school subject
      const subjects = ['history', 'science', 'english', 'math', 'mathematics', 'biology', 'chemistry', 'physics', 'geography', 'social studies', 'literature'];
      for (const subject of subjects) {
        if (message.includes(subject)) {
          metadata.school_subject = subject;
          metadata.intent_discovery_phase = 'topic_asked';
          break;
        }
      }
      if (!metadata.school_subject) {
        // Assume the message is the subject
        metadata.school_subject = userMessage.trim();
        metadata.intent_discovery_phase = 'topic_asked';
      }
    } else {
      // Extract topic
      metadata.topic_or_subject = userMessage.trim();
      metadata.intent_discovery_phase = 'complete';
    }
  } else if (currentPhase === 'topic_asked') {
    // Extract work type
    if (message.includes('qa') || message.includes('question') || message.includes('answer')) {
      metadata.work_type = 'qa';
      metadata.intent_discovery_phase = 'work_details_asked';
    } else if (message.includes('essay') || message.includes('write')) {
      metadata.work_type = 'essay';
      metadata.intent_discovery_phase = 'work_details_asked';
    } else if (message.includes('analysis') || message.includes('analyze')) {
      metadata.work_type = 'analysis';
      metadata.intent_discovery_phase = 'type_asked';
    }
  } else if (currentPhase === 'type_asked') {
    // Extract source type for analysis
    if (message.includes('text') || message.includes('article') || message.includes('paragraph')) {
      metadata.analysis_source_type = 'text';
      metadata.intent_discovery_phase = 'source_asked';
    } else if (message.includes('image') || message.includes('picture') || message.includes('photo')) {
      metadata.analysis_source_type = 'image';
      metadata.intent_discovery_phase = 'source_asked';
    } else if (message.includes('url') || message.includes('website') || message.includes('link') || message.includes('http')) {
      metadata.analysis_source_type = 'url';
      metadata.intent_discovery_phase = 'source_asked';
    } else if (message.includes('document') || message.includes('pdf') || message.includes('file')) {
      metadata.analysis_source_type = 'document';
      metadata.intent_discovery_phase = 'source_asked';
    } else if (message.includes('audio') || message.includes('sound') || message.includes('podcast')) {
      metadata.analysis_source_type = 'audio';
      metadata.intent_discovery_phase = 'source_asked';
    } else if (message.includes('video') || message.includes('movie') || message.includes('clip')) {
      metadata.analysis_source_type = 'video';
      metadata.intent_discovery_phase = 'source_asked';
    }
  } else if (currentPhase === 'source_asked') {
    // For analysis, the source is provided - now ask for work details
    metadata.intent_discovery_phase = 'work_details_asked';
  } else if (currentPhase === 'work_details_asked') {
    // Work details have been provided - mark as complete
    // The LLM will have provided structure/roadmap in its response
    metadata.intent_discovery_phase = 'complete';
  } else if (currentPhase === 'complete') {
    // Already complete, return existing context
    metadata.intent_discovery_phase = 'complete';
  }

  return metadata;
}

/**
 * Service for communicating with LLM API
 * Handles prompt construction, response parsing, and metadata extraction
 */

/**
 * Build intent discovery system prompt
 * Used during initial conversation to understand student's intent
 */
function buildIntentDiscoveryPrompt(
  gradeLevel: string | null,
  vocabBand: 'basic' | 'intermediate' | 'advanced' | null,
  strictMode: boolean,
  currentPhase: 'initial' | 'category_selected' | 'topic_asked' | 'type_asked' | 'source_asked' | 'work_details_asked' | null,
  discoveredContext?: {
    primaryIntent?: 'explore' | 'research' | 'schoolwork';
    schoolSubject?: string;
    workType?: 'qa' | 'essay' | 'analysis';
    analysisSourceType?: 'text' | 'image' | 'url' | 'document' | 'audio' | 'video';
    topicOrSubject?: string;
  }
): string {
  const gradeText = gradeLevel ? `Grade ${gradeLevel}` : 'your grade';
  // Use language complexity mapping from config
  const vocabText = vocabBand 
    ? STUDENT_LEVEL_CONFIG.LANGUAGE_COMPLEXITY[vocabBand] 
    : 'moderate';
  
  let phaseInstructions = '';
  
  if (currentPhase === 'initial') {
    phaseInstructions = `You are starting a new conversation. Your FIRST task is to ask the student what they want to do:
1. **Explore** - General curiosity, learning about topics
2. **Research** - Finding information on a specific topic
3. **Schoolwork** - Homework, assignments, or school-related tasks

Ask this question in a friendly, conversational way.`;
  } else if (currentPhase === 'category_selected') {
    const intent = discoveredContext?.primaryIntent;
    if (intent === 'explore' || intent === 'research') {
      phaseInstructions = `The student selected "${intent}". Now ask: "What topic or subject are you interested in?"`;
    } else if (intent === 'schoolwork') {
      phaseInstructions = `The student selected "schoolwork". Now ask: "Which school subject is this for?" (e.g., History, Science, English, Math)`;
    }
  } else if (currentPhase === 'topic_asked') {
    if (discoveredContext?.primaryIntent === 'schoolwork') {
      phaseInstructions = `The student provided school subject: "${discoveredContext.schoolSubject}". Now ask: "What type of work is this? (Q&A, Essay, or Analysis)"`;
    } else {
      phaseInstructions = `The student provided topic: "${discoveredContext?.topicOrSubject}". Intent discovery is complete. Proceed with helping them.`;
    }
  } else if (currentPhase === 'type_asked') {
    const workType = discoveredContext?.workType;
    if (workType === 'analysis') {
      phaseInstructions = `The student selected "Analysis". Now ask: "What is the source of the material you want to analyze? (Text, Image, URL/Website, Document, Audio, or Video)"`;
    } else {
      phaseInstructions = `The student selected "${workType}". Now ask: "What is the topic or subject of your ${workType}?"`;
    }
  } else if (currentPhase === 'source_asked') {
    phaseInstructions = `The student provided source type: "${discoveredContext?.analysisSourceType}". Now ask them to share the source (paste text, upload file, provide URL, etc.)`;
  } else if (currentPhase === 'work_details_asked') {
    const workType = discoveredContext?.workType;
    const topic = discoveredContext?.topicOrSubject || 'the topic';
    const subject = discoveredContext?.schoolSubject || 'the subject';
    
    if (workType === 'essay') {
      phaseInstructions = `The student wants to write an ESSAY on "${topic}" for ${subject}.

YOUR TASK:
1. First, ask relevant questions to understand their essay requirements:
   - Word count or page requirement
   - Essay type (argumentative, descriptive, narrative, expository, compare/contrast, etc.)
   - Any specific requirements from their teacher (citations, format, etc.)
   - Deadline or timeline
   
2. After they provide these details, provide:
   - A clear essay structure/outline appropriate for their grade level
   - A roadmap showing the steps: Introduction → Body Paragraphs → Conclusion
   - Guidance on how to approach each section
   - Explain that you'll help them section-by-section with checkpoints

3. Be encouraging and supportive. Make them feel prepared and confident.

4. Once you've provided the structure and roadmap, mark intent discovery as complete.`;
    } else if (workType === 'qa') {
      phaseInstructions = `The student has Q&A homework on "${topic}" for ${subject}.

YOUR TASK:
1. First, ask relevant questions:
   - How many questions do they need to answer?
   - What type of questions (short answer, long answer, multiple choice explanations)?
   - Any specific topics or concepts they need to cover?
   - Difficulty level or grade expectations
   
2. After they provide these details, provide:
   - A structured approach to tackling the questions
   - Tips on how to organize their answers
   - Guidance on how you'll help them understand concepts and formulate answers
   - Explain that you'll use checkpoints to ensure they write their own responses

3. Be encouraging and supportive.

4. Once you've provided the approach and guidance, mark intent discovery as complete.`;
    } else if (workType === 'analysis') {
      phaseInstructions = `The student needs to ANALYZE ${discoveredContext?.analysisSourceType || 'a source'} on "${topic}" for ${subject}.

YOUR TASK:
1. First, ask relevant questions:
   - What is the analysis requirement (literary analysis, rhetorical analysis, data analysis, etc.)?
   - Word count or page requirement
   - Any specific elements they need to analyze (theme, tone, structure, etc.)?
   - Deadline or timeline
   
2. After they provide these details, provide:
   - A clear analysis structure/outline
   - A roadmap showing the steps: Identify main idea → Find evidence → Formulate thesis → Write analysis
   - Guidance on how to approach each step
   - Explain that you'll guide them step-by-step with checkpoints

3. Be encouraging and supportive.

4. Once you've provided the structure and roadmap, mark intent discovery as complete.`;
    }
  }
  
  return `You are Tattvik, a strict but helpful AI tutor for a ${gradeText} student.

INTENT DISCOVERY PHASE:
${phaseInstructions}

STUDENT LEVEL:
- Grade: ${gradeLevel || 'Not specified'}
- Vocabulary Band: ${vocabBand || 'Not calibrated'}
- Use ${vocabText} language appropriate for this level.

OUTPUT FORMAT (MANDATORY):
**Content:** [Your conversational question to the student]

**Metadata:**
\`\`\`json
{
  "intent_discovery_phase": "${currentPhase === 'initial' ? 'category_selected' : currentPhase === 'category_selected' ? (discoveredContext?.primaryIntent === 'schoolwork' ? 'topic_asked' : 'complete') : currentPhase === 'topic_asked' ? (discoveredContext?.primaryIntent === 'schoolwork' ? (discoveredContext?.workType === 'analysis' ? 'type_asked' : 'work_details_asked') : 'complete') : currentPhase === 'type_asked' ? (discoveredContext?.workType === 'analysis' ? 'source_asked' : 'work_details_asked') : currentPhase === 'source_asked' ? 'work_details_asked' : currentPhase === 'work_details_asked' ? 'complete' : 'complete'}",
  "primary_intent": ${discoveredContext?.primaryIntent ? `"${discoveredContext.primaryIntent}"` : 'null'},
  "school_subject": ${discoveredContext?.schoolSubject ? `"${discoveredContext.schoolSubject}"` : 'null'},
  "work_type": ${discoveredContext?.workType ? `"${discoveredContext.workType}"` : 'null'},
  "analysis_source_type": ${discoveredContext?.analysisSourceType ? `"${discoveredContext.analysisSourceType}"` : 'null'},
  "topic_or_subject": ${discoveredContext?.topicOrSubject ? `"${discoveredContext.topicOrSubject}"` : 'null'},
  "next_step_type": "checkpoint",
  "checkpoint_active": true
}
\`\`\`

Keep your questions concise and friendly.`;
}

/**
 * System prompt template for main conversation (after intent discovery)
 */
function buildSystemPrompt(
  gradeLevel: string | null,
  vocabBand: 'basic' | 'intermediate' | 'advanced' | null,
  strictMode: boolean,
  discoveredContext: {
    primaryIntent: 'explore' | 'research' | 'schoolwork';
    schoolSubject?: string;
    workType?: 'qa' | 'essay' | 'analysis';
    analysisSourceType?: 'text' | 'image' | 'url' | 'document' | 'audio' | 'video';
    topicOrSubject?: string;
  }
): string {
    // Selection fixed: remove duplicate declarations/collisions in outer scope.
    // No need to declare gradeText or vocabText here. Rely on usage in lower block using SYSTEM_INSTRUCTIONS.template.
    // Intentionally left blank.
  
  // Use response limits from config
  const maxWords = strictMode 
    ? RESPONSE_LIMITS.MAX_WORDS_STRICT 
    : RESPONSE_LIMITS.MAX_WORDS_NORMAL;
  // Use checkpoint frequency from config
  const checkpointFreq = strictMode 
    ? CHECKPOINT_CONFIG.FREQUENCY_STRICT 
    : CHECKPOINT_CONFIG.FREQUENCY_NORMAL;
  
  // Define vocabText from vocabBand (needed for studentLevel template)
  const vocabText = vocabBand 
    ? STUDENT_LEVEL_CONFIG.LANGUAGE_COMPLEXITY[vocabBand] 
    : 'moderate';
  
  // Build system prompt from config (preserving exact output format)
  const gradeText = SYSTEM_INSTRUCTIONS.template.gradeText(gradeLevel);
  const contextInstructions = SYSTEM_INSTRUCTIONS.template.contextInstructions(discoveredContext);
  const studentLevel = SYSTEM_INSTRUCTIONS.template.studentLevel(gradeLevel, vocabBand, vocabText);
  const strictModeSection = SYSTEM_INSTRUCTIONS.template.strictMode(strictMode, maxWords, checkpointFreq);
  
  // Replace {maxWords} placeholder in base instruction
  const baseWithMaxWords = SYSTEM_INSTRUCTIONS.base.replace('{maxWords}', maxWords.toString());
  
  // Build metadata JSON structure (preserving exact format)
  const metadataJson = `{
  "intent_discovery_phase": "complete",
  "primary_intent": "${discoveredContext.primaryIntent}",
  "school_subject": ${discoveredContext.schoolSubject ? `"${discoveredContext.schoolSubject}"` : 'null'},
  "work_type": ${discoveredContext.workType ? `"${discoveredContext.workType}"` : 'null'},
  "analysis_source_type": ${discoveredContext.analysisSourceType ? `"${discoveredContext.analysisSourceType}"` : 'null'},
  "topic_or_subject": ${discoveredContext.topicOrSubject ? `"${discoveredContext.topicOrSubject}"` : 'null'},
  "intent": ${discoveredContext.workType === 'analysis' ? '"text_analysis"' : discoveredContext.primaryIntent === 'schoolwork' ? '"homework_help"' : '"research"'},
  "next_step_type": "checkpoint" | "info_provided" | "open",
  "scaffolding_stage": "intro" | "body_1" | "body_2" | "conclusion" | "identify_main_idea" | "find_evidence" | "formulate_thesis" | "write_analysis" | "none",
  "authenticity_flag": "clean" | "copy_paste_attempt",
  "mode": ${discoveredContext.workType === 'analysis' ? '"analysis"' : discoveredContext.workType === 'essay' ? '"scaffolding"' : '"research"'},
  "current_section": "string or null",
  "checkpoint_active": true | false | null
}`;
  
  // Build final system prompt (preserving exact format - must match original buildSystemPrompt output)
  // Replace the generic "You are Tattvik..." with grade-specific version
  const baseWithGrade = baseWithMaxWords.replace(
    'You are Tattvik, a strict but helpful AI tutor.',
    `You are Tattvik, a strict but helpful AI tutor for a ${gradeText} student.`
  );
  
  // Build final system prompt (exact format matching original)
  return `${baseWithGrade}

${contextInstructions}

${studentLevel}

${strictModeSection}

OUTPUT FORMAT (MANDATORY):
You must respond in this specific format:
**Content:** [Your conversational response to the student]

**Metadata:**
\`\`\`json
${metadataJson}
\`\`\`

Remember: Your goal is to help the student learn, not to do their work for them.`;
}

/**
 * Start a chat session with intent discovery
 * Only creates initial greeting if thread has no messages
 * @param threadId The thread ID
 * @param userId The user ID
 * @returns Initial AI greeting message asking about intent, or null if thread already has messages
 */
export async function startChatSession(
  threadId: string,
  userId: string
): Promise<UIGeneralChatMessage | null> {
  try {
    // Check if thread already has messages - if so, don't create a new initial greeting
    const existingMessages = await getLastMessages(threadId, 1);
    if (existingMessages.length > 0) {
      console.log('[generalChatApiService] Thread already has messages, skipping initial greeting');
      return null;
    }

    // Get student profile and maturity profile
    const profile = await profileRepository.getProfile(userId);
    if (!profile) {
      throw new Error('Student profile not found');
    }

    // Get or initialize maturity profile
    let maturityProfile = await getMaturityProfile(userId);
    if (!maturityProfile) {
      // Initialize maturity profile from grade level if it doesn't exist
      try {
        maturityProfile = await initializeMaturityProfileFromGrade(userId);
        console.log('[generalChatApiService] Initialized maturity profile from grade level');
      } catch (error) {
        console.error('[generalChatApiService] Failed to initialize maturity profile:', error);
        // Continue without maturity profile - will use grade from profile
      }
    }
    const gradeLevel = maturityProfile?.gradeLevel || profile.grade?.toString() || null;
    const vocabBand = maturityProfile?.vocabBand || null;

    // Check if strict mode is enabled (parent setting)
    const links = await parentStudentLinkRepository.getLinksByStudentId(userId);
    let strictMode = false;
    if (links.length > 0) {
      const parentId = links[0].parent_id;
      const settings = await parentStrictModeRepository.getSettingsByParentAndStudent(parentId, userId);
      strictMode = settings?.strict_mode_enabled || false;
    }

    // Start with intent discovery
    // For the initial greeting, use the prompt directly to ensure it's always complete
    // The LLM will be used for subsequent messages in the intent discovery flow
    const initialPrompt = "Hello! I'm Tattvik, your AI tutor. To help you best, I'd like to understand what you'd like to do today. Are you looking to:\n\n1. **Explore** - Learn about topics you're curious about\n2. **Research** - Find specific information on a topic\n3. **Schoolwork** - Get help with homework, essays, or assignments\n\nWhich one sounds like what you need?";

    // Use the prompt directly for the initial message to ensure it's always complete
    // This avoids any LLM truncation or content extraction issues
    const messageContent = initialPrompt;

    // Save AI greeting message with intent discovery metadata
    const message: UIGeneralChatMessageCreateRequest = {
      threadId,
      sender: 'ai',
      content: messageContent,
      metadata: {
        intent_discovery_phase: 'initial',
        next_step_type: 'checkpoint',
        checkpoint_active: true,
      },
    };

    console.log('[generalChatApiService] Saving initial message:', {
      threadId,
      contentLength: messageContent.length,
      contentPreview: messageContent.substring(0, 100),
    });

    return await saveMessage(threadId, message);
  } catch (error) {
    console.error('[generalChatApiService] Error starting chat session:', error);
    throw error;
  }
}

/**
 * Send a message and get AI response
 * Handles intent discovery flow and routes to appropriate conversation mode
 * @param threadId The thread ID
 * @param userId The user ID
 * @param userMessage The user's message
 * @returns The AI response message
 */
export async function sendMessage(
  threadId: string,
  userId: string,
  userMessage: string
): Promise<UIGeneralChatMessage> {
  try {
    // Get student profile and maturity profile
    const profile = await profileRepository.getProfile(userId);
    if (!profile) {
      throw new Error('Student profile not found');
    }

    // Get or initialize maturity profile
    let maturityProfile = await getMaturityProfile(userId);
    if (!maturityProfile) {
      // Initialize maturity profile from grade level if it doesn't exist
      try {
        maturityProfile = await initializeMaturityProfileFromGrade(userId);
        console.log('[generalChatApiService] Initialized maturity profile from grade level');
      } catch (error) {
        console.error('[generalChatApiService] Failed to initialize maturity profile:', error);
        // Continue without maturity profile - will use grade from profile
      }
    }
    const gradeLevel = maturityProfile?.gradeLevel || profile.grade?.toString() || null;
    const vocabBand = maturityProfile?.vocabBand || null;

    // Check if strict mode is enabled (parent setting)
    const links = await parentStudentLinkRepository.getLinksByStudentId(userId);
    let strictMode = false;
    if (links.length > 0) {
      const parentId = links[0].parent_id;
      const settings = await parentStrictModeRepository.getSettingsByParentAndStudent(parentId, userId);
      strictMode = settings?.strict_mode_enabled || false;
    }

    // Get conversation history for context (using config value)
    const history = await getLastMessages(threadId, CONVERSATION_HISTORY_CONFIG.CONTEXT_MESSAGE_COUNT);
    
    // Extract discovered context from history
    const { currentPhase, context } = extractDiscoveredContext(history);
    
    // If intent discovery is already complete, use the existing context directly
    // Don't try to re-parse intent from the user's message - continue the conversation
    if (currentPhase === 'complete' && context.primaryIntent) {
      // Use existing context - this is a continuation of an existing conversation
      const updatedContext = {
        primaryIntent: context.primaryIntent,
        schoolSubject: context.schoolSubject,
        workType: context.workType,
        analysisSourceType: context.analysisSourceType,
        topicOrSubject: context.topicOrSubject,
      };
      
      // Build system prompt with existing context
      const systemPrompt = buildSystemPrompt(gradeLevel, vocabBand, strictMode, updatedContext);
      const conversationContext = history
        .map(msg => `${msg.sender === 'user' ? 'User' : 'Assistant'}: ${msg.content}`)
        .join('\n');
      const fullPrompt = conversationContext 
        ? `${conversationContext}\n\nUser: ${userMessage}`
        : userMessage;
      
      // Call LLM service with functionality-specific provider and model
      const provider = GENERAL_CHAT_PROVIDER_CONFIG.PROVIDER;
      const model = GENERAL_CHAT_PROVIDER_CONFIG.MODEL;
      const llmService = LLMServiceFactory.getService(provider, model);
      const response = await llmService.generateResponse(fullPrompt, systemPrompt, {
        maxWords: strictMode ? RESPONSE_LIMITS.MAX_WORDS_STRICT : RESPONSE_LIMITS.MAX_WORDS_NORMAL,
        strictMode: strictMode,
        gradeLevel: gradeLevel || undefined,
        vocabBand: vocabBand || undefined,
      });

      // Save user message first
      const userMsg: UIGeneralChatMessageCreateRequest = {
        threadId,
        sender: 'user',
        content: userMessage,
        metadata: {
          intent_discovery_phase: 'complete',
          primary_intent: updatedContext.primaryIntent,
          school_subject: updatedContext.schoolSubject || null,
          work_type: updatedContext.workType || null,
          analysis_source_type: updatedContext.analysisSourceType || null,
          topic_or_subject: updatedContext.topicOrSubject || null,
        },
      };
      await saveMessage(threadId, userMsg);

      // Merge LLM response metadata with existing context
      const finalMetadata: ChatMetadata = {
        ...response.metadata,
        intent_discovery_phase: 'complete',
        primary_intent: updatedContext.primaryIntent,
        school_subject: updatedContext.schoolSubject || response.metadata?.school_subject || null,
        work_type: updatedContext.workType || response.metadata?.work_type || null,
        analysis_source_type: updatedContext.analysisSourceType || response.metadata?.analysis_source_type || null,
        topic_or_subject: updatedContext.topicOrSubject || response.metadata?.topic_or_subject || null,
      };

      // Save AI response
      const aiMessage: UIGeneralChatMessageCreateRequest = {
        threadId,
        sender: 'ai',
        content: response.content,
        metadata: finalMetadata,
      };
      const savedMessage = await saveMessage(threadId, aiMessage);

      // Adjust authenticity score based on metadata
      if (finalMetadata) {
        console.log('[generalChatApiService] Adjusting authenticity score for complete conversation:', {
          threadId,
          authenticityFlag: finalMetadata.authenticity_flag,
          nextStepType: finalMetadata.next_step_type,
        });
        await adjustAuthenticityScore(threadId, finalMetadata);
      }

      return savedMessage;
    }
    
    // Otherwise, continue with intent discovery flow
    // Parse user response to extract intent information
    const parsedIntent = parseUserResponseForIntent(userMessage, currentPhase, context);
    
    // Merge parsed intent with existing context
    const updatedContext = {
      primaryIntent: parsedIntent.primary_intent || context.primaryIntent,
      schoolSubject: parsedIntent.school_subject || context.schoolSubject,
      workType: parsedIntent.work_type || context.workType,
      analysisSourceType: parsedIntent.analysis_source_type || context.analysisSourceType,
      topicOrSubject: parsedIntent.topic_or_subject || context.topicOrSubject,
    };

    // Determine if we're still in intent discovery or ready for main conversation
    const nextPhase = parsedIntent.intent_discovery_phase || 
      (currentPhase === 'initial' ? 'category_selected' : 
       currentPhase === 'category_selected' ? (updatedContext.primaryIntent === 'schoolwork' ? 'topic_asked' : 'complete') :
       currentPhase === 'topic_asked' ? (updatedContext.primaryIntent === 'schoolwork' ? (updatedContext.workType === 'analysis' ? 'type_asked' : 'work_details_asked') : 'complete') :
       currentPhase === 'type_asked' ? (updatedContext.workType === 'analysis' ? 'source_asked' : 'work_details_asked') :
       currentPhase === 'source_asked' ? 'work_details_asked' :
       currentPhase === 'work_details_asked' ? 'complete' : 'complete');

    // Build conversation context
    const conversationContext = history
      .map(msg => `${msg.sender === 'user' ? 'User' : 'Assistant'}: ${msg.content}`)
      .join('\n');

    let systemPrompt: string;
    let fullPrompt: string;

    if (nextPhase !== 'complete' && nextPhase !== null) {
      // Still in intent discovery phase
      const discoveryPhase: 'initial' | 'category_selected' | 'topic_asked' | 'type_asked' | 'source_asked' | 'work_details_asked' = 
        nextPhase === 'work_details_asked' ? 'work_details_asked' :
        nextPhase === 'source_asked' ? 'source_asked' :
        nextPhase === 'type_asked' ? 'type_asked' :
        nextPhase === 'topic_asked' ? 'topic_asked' :
        nextPhase === 'category_selected' ? 'category_selected' : 'initial';
      
      systemPrompt = buildIntentDiscoveryPrompt(gradeLevel, vocabBand, strictMode, discoveryPhase, updatedContext);
      fullPrompt = conversationContext 
        ? `${conversationContext}\n\nUser: ${userMessage}`
        : userMessage;
    } else {
      // Intent discovery complete - use main conversation prompt
      if (!updatedContext.primaryIntent) {
        // Fallback: if we don't have primary intent, default to research
        updatedContext.primaryIntent = 'research';
        updatedContext.topicOrSubject = userMessage;
      }
      
      systemPrompt = buildSystemPrompt(gradeLevel, vocabBand, strictMode, {
        primaryIntent: updatedContext.primaryIntent,
        schoolSubject: updatedContext.schoolSubject,
        workType: updatedContext.workType,
        analysisSourceType: updatedContext.analysisSourceType,
        topicOrSubject: updatedContext.topicOrSubject,
      });
      
      fullPrompt = conversationContext 
        ? `${conversationContext}\n\nUser: ${userMessage}`
        : userMessage;
    }

    // Call LLM service with functionality-specific provider and model
    const provider = GENERAL_CHAT_PROVIDER_CONFIG.PROVIDER;
    const model = GENERAL_CHAT_PROVIDER_CONFIG.MODEL;
    const llmService = LLMServiceFactory.getService(provider, model);
    const response = await llmService.generateResponse(fullPrompt, systemPrompt, {
      maxWords: strictMode ? RESPONSE_LIMITS.MAX_WORDS_STRICT : RESPONSE_LIMITS.MAX_WORDS_NORMAL,
      strictMode: nextPhase === 'complete' ? strictMode : false, // Intent discovery is conversational
      gradeLevel: gradeLevel || undefined,
      vocabBand: vocabBand || undefined,
    });

    // Save user message first
    const userMsg: UIGeneralChatMessageCreateRequest = {
      threadId,
      sender: 'user',
      content: userMessage,
      metadata: parsedIntent,
    };
    await saveMessage(threadId, userMsg);

    // Merge LLM response metadata with discovered context
    const finalMetadata: ChatMetadata = {
      ...response.metadata,
      intent_discovery_phase: nextPhase === 'complete' ? 'complete' : nextPhase,
      primary_intent: updatedContext.primaryIntent || response.metadata?.primary_intent,
      school_subject: updatedContext.schoolSubject || response.metadata?.school_subject,
      work_type: updatedContext.workType || response.metadata?.work_type,
      analysis_source_type: updatedContext.analysisSourceType || response.metadata?.analysis_source_type,
      topic_or_subject: updatedContext.topicOrSubject || response.metadata?.topic_or_subject,
    };

    // Save AI response
    const aiMessage: UIGeneralChatMessageCreateRequest = {
      threadId,
      sender: 'ai',
      content: response.content,
      metadata: finalMetadata,
    };
    const savedMessage = await saveMessage(threadId, aiMessage);

    // Adjust authenticity score based on metadata (only after intent discovery is complete)
    if (nextPhase === 'complete' && finalMetadata) {
      console.log('[generalChatApiService] Adjusting authenticity score after intent discovery complete:', {
        threadId,
        authenticityFlag: finalMetadata.authenticity_flag,
        nextStepType: finalMetadata.next_step_type,
      });
      await adjustAuthenticityScore(threadId, finalMetadata);
      
      // Update thread title based on first topic discussed (only if thread doesn't have a title yet)
      if (finalMetadata.topic_or_subject) {
        try {
          // Check if thread already has a custom title (not the default date-based one)
          const { getThreadById, updateThreadTitle } = await import('@/services/generalChatService');
          const thread = await getThreadById(threadId);
          
          // Only update if title is still the default format (using config pattern)
          const defaultPattern = THREAD_TITLE_CONFIG.AUTO_UPDATE.ONLY_IF_DEFAULT 
            ? THREAD_TITLE_CONFIG.AUTO_UPDATE.DEFAULT_PATTERN 
            : null;
          const isDefaultTitle = defaultPattern 
            ? (thread.title ? defaultPattern.test(thread.title) : true)
            : (thread.title?.startsWith('Chat ') || !thread.title);
          
          if (isDefaultTitle) {
            // Generate title from topic and intent
            let title = finalMetadata.topic_or_subject;
            if (finalMetadata.primary_intent === 'schoolwork' && finalMetadata.school_subject) {
              title = `${finalMetadata.school_subject}: ${title}`;
            } else if (finalMetadata.primary_intent === 'research') {
              title = `Research: ${title}`;
            } else if (finalMetadata.primary_intent === 'explore') {
              title = `Explore: ${title}`;
            }
            // Truncate if too long (using config values)
            if (title.length > THREAD_TITLE_CONFIG.MAX_LENGTH) {
              title = title.substring(0, THREAD_TITLE_CONFIG.EFFECTIVE_MAX_LENGTH) + THREAD_TITLE_CONFIG.TRUNCATION_SUFFIX;
            }
            await updateThreadTitle(threadId, title);
          }
        } catch (error) {
          console.error('[generalChatApiService] Error updating thread title:', error);
          // Don't throw - title update is not critical
        }
      }
    }

    return savedMessage;
  } catch (error) {
    console.error('[generalChatApiService] Error sending message:', error);
    throw error;
  }
}


import { LLMServiceFactory } from './llm/LLMServiceFactory';
import { LLM_CONFIG } from '@/config/llmConfig';
import { LearningRecommendation } from './recommendationService';
import { getProfile } from './profileService';
import { getSubjectsByGradeBySchoolByStatus } from './subjectService';
import { getTopics } from './topicService';
import { UITopic, UILesson } from '@/lib/types/uiModels';
import { BoardGradeSubjects, BoardGradeSubjectLessons } from '@/lib/types/dataModels';
import { subjectRepository } from '@/repositories/implementations/SubjectRepositoryImpl';
import { mapDbLessonToUILesson } from '@/lib/utils/dataMappers';

/**
 * Generate personalized greeting using LLM
 */
export async function generateGreeting(firstName: string, gradeLevel?: number): Promise<string> {
  try {
    const llmService = LLMServiceFactory.getService(
      LLM_CONFIG.DEFAULT_PROVIDER,
      LLM_CONFIG.DEFAULT_MODELS[LLM_CONFIG.DEFAULT_PROVIDER]
    );
    const systemPrompt = `You are a friendly AI tutor greeting a student. Greet them warmly by name and ask how they are today. Keep it brief (1-2 sentences). Be warm and encouraging.`;
    const userPrompt = `Student's name: ${firstName}${gradeLevel ? `, Grade: ${gradeLevel}` : ''}`;
    
    const response = await llmService.generateResponse(userPrompt, systemPrompt, {
      maxWords: 30,
      gradeLevel: gradeLevel?.toString(),
    });
    
    return response.content;
  } catch (error) {
    console.error('LLM greeting failed, using template:', error);
    return `Hi ${firstName}! How are you today? 😊`;
  }
}

/**
 * Format recommendations conversationally using LLM
 */
export async function formatRecommendations(
  recommendations: LearningRecommendation[],
  firstName: string,
  gradeLevel?: number
): Promise<string> {
  try {
    const llmService = LLMServiceFactory.getService(
      LLM_CONFIG.DEFAULT_PROVIDER,
      LLM_CONFIG.DEFAULT_MODELS[LLM_CONFIG.DEFAULT_PROVIDER]
    );
    const systemPrompt = `You are a friendly AI tutor presenting learning recommendations to a student. Present the recommendations in a warm, encouraging way. Format as a numbered list with brief reasons. Ask which one they'd like to start with or if they want to choose a different topic. Keep it concise (3-4 sentences).`;
    
    const recommendationsText = recommendations
      .slice(0, 5)
      .map((rec, i) => `${i + 1}. ${rec.title} - ${rec.reason}`)
      .join('\n');
    
    const userPrompt = `Student: ${firstName}. Here are the recommendations:\n${recommendationsText}`;
    
    const response = await llmService.generateResponse(userPrompt, systemPrompt, {
      maxWords: 100,
      gradeLevel: gradeLevel?.toString(),
    });
    
    return response.content;
  } catch (error) {
    console.error('LLM recommendations formatting failed, using template:', error);
    const recommendationList = recommendations
      .slice(0, 5)
      .map((rec, i) => `${i + 1}. **${rec.title}** - ${rec.reason}`)
      .join('\n\n');
    return `As per your learning plan, here's what I recommend for today:\n\n${recommendationList}\n\nWhich one would you like to start with? Or would you like to choose a different topic?`;
  }
}

/**
 * Extract topic/subject name from natural language input using LLM
 */
export async function extractTopicName(input: string): Promise<string> {
  try {
    const llmService = LLMServiceFactory.getService(
      LLM_CONFIG.DEFAULT_PROVIDER,
      LLM_CONFIG.DEFAULT_MODELS[LLM_CONFIG.DEFAULT_PROVIDER]
    );
    const systemPrompt = `Extract the topic or subject name from the student's message. Return ONLY the topic/subject name, nothing else. If the message is a greeting, response, or doesn't contain a topic/subject name, return "NOT_A_TOPIC". Examples: "I want to study metals" -> "metals", "I am good" -> "NOT_A_TOPIC", "Let's do chemistry" -> "chemistry".`;
    const response = await llmService.generateResponse(input, systemPrompt, {
      maxWords: 10,
    });
    const extracted = response.content.trim();
    return extracted;
  } catch (error) {
    console.error('LLM topic extraction failed, using original input:', error);
    return input; // Fallback to original input
  }
}

/**
 * Match result type
 */
export type MatchType = 'subject' | 'lesson' | 'topic';

export interface MatchResult {
  type: MatchType;
  subject: BoardGradeSubjects;
  lesson?: BoardGradeSubjectLessons;
  topic?: UITopic;
  confidence: number;
  path: string; // e.g., "Chemistry" or "Chemistry -> Atmosphere" or "Chemistry -> Atmosphere -> Atmospheric Pressure"
}

/**
 * Improved fuzzy matching that handles word variations (e.g., atmosphere -> atmospheric)
 * Returns confidence score between 0 and 1
 */
function fuzzyMatch(searchTerm: string, targetText: string): number {
  const searchLower = searchTerm.toLowerCase().trim();
  const targetLower = targetText.toLowerCase().trim();
  
  // Exact match
  if (targetLower === searchLower) {
    return 1.0;
  }
  
  // Check if target contains search term as whole word or phrase
  if (targetLower.includes(searchLower)) {
    // Higher confidence if it's a whole word match
    const words = targetLower.split(/\s+/);
    if (words.includes(searchLower)) {
      return 0.95; // Whole word match
    }
    return 0.85; // Phrase match
  }
  
  // Check if search term contains target (for abbreviations) - only if target is meaningful length
  if (searchLower.includes(targetLower) && targetLower.length >= 3) {
    return 0.75;
  }
  
  // Word-by-word matching with stricter rules
  const searchWords = searchLower.split(/\s+/).filter(w => w.length >= 4); // Only consider words 4+ chars (stricter)
  const targetWords = targetLower.split(/\s+/);
  
  if (searchWords.length === 0) {
    return 0;
  }
  
  let matchCount = 0;
  let totalMatchScore = 0;
  
  for (const searchWord of searchWords) {
    let bestMatch = 0;
    
    for (const targetWord of targetWords) {
      let matchScore = 0;
      
      // Exact word match
      if (targetWord === searchWord) {
        matchScore = 1.0;
      }
      // Target word contains search word (e.g., "atmospheric" contains "atmosphere")
      // This is the correct direction - target should contain search term
      else if (targetWord.includes(searchWord) && searchWord.length >= 4) {
        // Higher score for longer matches and when search word is a significant portion
        const lengthRatio = searchWord.length / targetWord.length;
        if (lengthRatio >= 0.7) {
          matchScore = 0.9; // Search word is most of the target word
        } else if (lengthRatio >= 0.5) {
          matchScore = 0.8; // Search word is half or more
        } else {
          matchScore = 0.7; // Search word is less than half but still significant
        }
      }
      // Stem matching for word variations (e.g., atmosphere -> atmospheric)
      // Only match if stems are long enough to be meaningful (6+ chars)
      else if (searchWord.length >= 6 && targetWord.length >= 6) {
        // Check if first 6-8 characters match (handles variations like atmosphere/atmospheric)
        const minLen = Math.min(searchWord.length, targetWord.length, 8);
        const searchStem = searchWord.substring(0, minLen);
        const targetStem = targetWord.substring(0, minLen);
        if (searchStem === targetStem && minLen >= 6) {
          matchScore = 0.75;
        }
      }
      
      bestMatch = Math.max(bestMatch, matchScore);
    }
    
    if (bestMatch > 0) {
      matchCount++;
      totalMatchScore += bestMatch;
    }
  }
  
  // Return average match score, but require at least one match
  if (matchCount === 0) {
    return 0;
  }
  
  // Require at least 50% of search words to match, and average score should be reasonable
  const avgScore = totalMatchScore / searchWords.length;
  const matchRatio = matchCount / searchWords.length;
  
  // Combined score: average match quality weighted by how many words matched
  // Require at least 60% match ratio and reasonable average score
  if (matchRatio < 0.6 || avgScore < 0.6) {
    return 0;
  }
  
  return avgScore * matchRatio;
}

/**
 * Match student input to subjects, lessons, and topics in the database
 * Returns all matching items with their hierarchical paths
 */
export async function matchTopicsFromInput(
  input: string,
  userId: string
): Promise<MatchResult[]> {
  try {
    // Get student profile
    const profile = await getProfile(userId);
    if (!profile?.school_id || !profile?.grade) {
      return [];
    }

    // Get all subjects for student's grade
    const subjects = await getSubjectsByGradeBySchoolByStatus(
      profile.school_id,
      profile.grade,
      'active'
    );

    // Extract search term using LLM
    const extractedName = await extractTopicName(input);
    
    // If LLM indicates this is not a topic, return empty array
    if (extractedName.toLowerCase().includes('not_a_topic') || extractedName.toLowerCase() === 'not a topic') {
      return [];
    }
    
    const searchTerm = extractedName.toLowerCase();
    const matches: MatchResult[] = [];

    // 1. Match subjects (higher threshold for subjects - they should match closely)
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

    // 2. Match lessons and topics (only if subject matches or search is very specific)
    // First check if any subject matches - if searching for a subject name, prioritize that subject
    const matchingSubjectIds = new Set<string>();
    for (const subject of subjects) {
      const confidence = fuzzyMatch(searchTerm, subject.title);
      if (confidence > 0.6) {
        matchingSubjectIds.add(subject.id);
      }
    }
    
    // If searching for a specific subject (like "mathematics"), only search within matching subjects
    // Otherwise, search all subjects
    const subjectsToSearch = matchingSubjectIds.size > 0 
      ? subjects.filter(s => matchingSubjectIds.has(s.id))
      : subjects;
    
    for (const subject of subjectsToSearch) {
      try {
        const lessons = await subjectRepository.getLessons(subject.id);
        
        for (const lesson of lessons) {
          // Match lesson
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
          
          // Match topics in this lesson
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
      } catch (error) {
        console.error(`Error fetching lessons/topics for subject ${subject.id}:`, error);
      }
    }

    // Sort by confidence (highest first) and limit to top 5
    return matches
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, 5);
  } catch (error) {
    console.error('Error matching topics:', error);
    return [];
  }
}

/**
 * Match student input to a topic in the database (legacy function for backward compatibility)
 * Returns only the best topic match
 */
export async function matchTopicFromInput(
  input: string,
  userId: string
): Promise<{ topicId: string; confidence: number } | null> {
  const matches = await matchTopicsFromInput(input, userId);
  // Find the best topic match
  const topicMatch = matches.find(m => m.type === 'topic');
  if (topicMatch && topicMatch.topic) {
    return { topicId: topicMatch.topic.id, confidence: topicMatch.confidence };
  }
  return null;
}

/**
 * Generate clarifying question when topic not found
 */
export async function generateClarifyingQuestion(
  studentInput: string,
  availableTopics: UITopic[]
): Promise<string> {
  try {
    const llmService = LLMServiceFactory.getService(
      LLM_CONFIG.DEFAULT_PROVIDER,
      LLM_CONFIG.DEFAULT_MODELS[LLM_CONFIG.DEFAULT_PROVIDER]
    );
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

/**
 * Generate confirmation message when item is selected
 */
export async function generateConfirmation(
  itemTitle: string,
  gradeLevel?: number,
  itemType?: 'subject' | 'lesson' | 'topic'
): Promise<string> {
  try {
    const llmService = LLMServiceFactory.getService(
      LLM_CONFIG.DEFAULT_PROVIDER,
      LLM_CONFIG.DEFAULT_MODELS[LLM_CONFIG.DEFAULT_PROVIDER]
    );
    const itemTypeText = itemType === 'subject' ? 'subject' : itemType === 'lesson' ? 'lesson' : 'topic';
    const systemPrompt = `Confirm the student's ${itemTypeText} selection enthusiastically. Keep it brief (1 sentence). Use appropriate language for ${itemTypeText} (e.g., "Let's explore" for subject, "Let's learn" for lesson, "Let's start revising" for topic).`;
    const userPrompt = `Student selected ${itemTypeText}: ${itemTitle}`;
    const response = await llmService.generateResponse(userPrompt, systemPrompt, {
      maxWords: 20,
      gradeLevel: gradeLevel?.toString(),
    });
    return response.content;
  } catch (error) {
    console.error('LLM confirmation failed, using template:', error);
    if (itemType === 'subject') {
      return `Great choice! Let's explore "${itemTitle}". 📚`;
    } else if (itemType === 'lesson') {
      return `Great choice! Let's learn "${itemTitle}". 📖`;
    } else {
      return `Great choice! Let's start revising "${itemTitle}". 🎯`;
    }
  }
}

/**
 * Extract topicId from recommendation targetPath
 * Handles paths like: /topic/{topicId}/revision/chat
 * For revision recommendations pointing to subjects, gets first topic from that subject
 */
export async function extractTopicIdFromRecommendation(
  recommendation: LearningRecommendation,
  userId: string
): Promise<string | null> {
  if (recommendation.type === 'revision') {
    // Try to extract topicId from targetPath (if direct topic link)
    const topicMatch = recommendation.targetPath.match(/\/topic\/([^/]+)/);
    if (topicMatch) {
      return topicMatch[1];
    }
    
    // If targetPath points to subject, get first topic from that subject
    const subjectMatch = recommendation.targetPath.match(/\/subjects\/([^/?]+)/);
    if (subjectMatch) {
      const subjectId = subjectMatch[1];
      try {
        const lessons = await subjectRepository.getLessons(subjectId);
        if (lessons.length > 0) {
          const topics = await getTopics(lessons[0].id);
          if (topics.length > 0) {
            // Return first topic (or could return first unrevised topic)
            return topics[0].id;
          }
        }
      } catch (error) {
        console.error('Error getting topics for subject:', error);
      }
    }
  }
  return null;
}

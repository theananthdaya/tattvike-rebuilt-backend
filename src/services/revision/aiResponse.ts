
import { Message } from '@/components/revision/AIRevisionChat';

/**
 * Generate an AI response for a topic query
 * @param topicId The topic ID being queried
 * @param messageContent The user's message content
 * @param examId Optional exam ID for exam context
 * @returns A formatted AI response message
 */
export async function generateAIResponse(
  topicId: string, 
  messageContent: string,
  examId?: string
): Promise<Message> {
  console.log(`[aiResponse] Generating response for topic ${topicId}, message: ${messageContent}`);
  
  // In a real implementation, this would call an AI API
  // For now, return a mock response
  return {
    sender: 'ai',
    content: `I'm here to help you understand this topic. Your question was about "${messageContent}". Let me explain this concept in a clear way...`,
    timestamp: new Date(),
    suggestedQuestions: [
      "Can you explain this with an example?",
      "How does this connect to other topics?",
      "What are the practical applications?"
    ]
  };
}

// --- MOCK DATA FOR CONCEPT EXPLANATIONS ---

const customConceptMocks: Record<string, { userPrompt: string; aiResponse: string; suggestedPrompts: string[] }> = {
  "Properties of Metals": {
    userPrompt: "What are the main properties of metals?",
    aiResponse: "Metals are typically shiny, good conductors of heat and electricity, malleable, ductile, and have high melting points. Examples include iron, copper, and gold.",
    suggestedPrompts: [
      "Can you give examples of metals and their uses?",
      "Why do metals conduct electricity?",
      "How do the properties of metals differ from non-metals?"
    ]
  },
  "Properties of Non-metals": {
    userPrompt: "What are the main properties of non-metals?",
    aiResponse: "Non-metals are usually dull, poor conductors of heat and electricity, brittle in solid form, and have lower melting points compared to metals. Examples include sulfur, carbon, and oxygen.",
    suggestedPrompts: [
      "Can you list some common non-metals?",
      "Why are non-metals poor conductors?",
      "How are non-metals used in daily life?"
    ]
  },
  "Reactivity Series": {
    userPrompt: "What is the reactivity series in chemistry?",
    aiResponse: "The reactivity series is a list of metals arranged in order of decreasing reactivity. It helps predict how metals will react with acids, water, and other substances.",
    suggestedPrompts: [
      "Can you show the full reactivity series?",
      "Why is the reactivity series important?",
      "How does the reactivity series affect metal extraction?"
    ]
  },
  "Uses of Metals and Non-metals": {
    userPrompt: "What are the uses of metals and non-metals?",
    aiResponse: "Metals are used in construction, transportation, and electronics due to their strength and conductivity. Non-metals are used in medicine, agriculture, and as insulators.",
    suggestedPrompts: [
      "Can you give examples of metals used in daily life?",
      "What are some important non-metals and their uses?",
      "How do the uses of metals and non-metals differ?"
    ]
  },
  "Properties of Transition Metals": {
    userPrompt: "What are the properties of transition metals?",
    aiResponse: "Transition metals are elements found in the center of the periodic table. They are known for their variable oxidation states, colored compounds, and ability to act as catalysts.",
    suggestedPrompts: [
      "Why do transition metals form colored compounds?",
      "What are common uses of transition metals?",
      "How do transition metals act as catalysts?"
    ]
  },
  "Electron Configuration": {
    userPrompt: "What is electron configuration?",
    aiResponse: "Electron configuration describes the arrangement of electrons in an atom's shells and subshells. It determines chemical properties and reactivity.",
    suggestedPrompts: [
      "How do you write the electron configuration for sodium?",
      "Why is electron configuration important?",
      "How does electron configuration affect chemical bonding?"
    ]
  },
  "Catalytic Properties": {
    userPrompt: "What are catalytic properties in chemistry?",
    aiResponse: "Catalytic properties refer to the ability of a substance (catalyst) to speed up a chemical reaction without being consumed. Many transition metals have catalytic properties.",
    suggestedPrompts: [
      "Can you give examples of catalysts in industry?",
      "How do catalysts work at the molecular level?",
      "Why are transition metals good catalysts?"
    ]
  },
  "Complex Ions": {
    userPrompt: "What are complex ions?",
    aiResponse: "Complex ions are ions composed of a central metal atom or ion bonded to surrounding molecules or ions (ligands). They often form colored solutions and have interesting properties.",
    suggestedPrompts: [
      "Can you give examples of complex ions?",
      "How are complex ions named?",
      "What are the uses of complex ions?"
    ]
  },
  "Structure of Alkanes": {
    userPrompt: "What is the structure of alkanes?",
    aiResponse: "Alkanes are hydrocarbons with only single bonds between carbon atoms. They have a general formula CnH2n+2 and are saturated compounds.",
    suggestedPrompts: [
      "Can you draw the structure of butane?",
      "How do alkanes differ from alkenes?",
      "What are the physical properties of alkanes?"
    ]
  },
  "Naming Alkanes": {
    userPrompt: "How are alkanes named?",
    aiResponse: "Alkanes are named based on the number of carbon atoms and the suffix '-ane'. The IUPAC system is used for systematic naming.",
    suggestedPrompts: [
      "Can you give examples of alkane names?",
      "What are the rules for naming branched alkanes?",
      "How does the IUPAC system work for alkanes?"
    ]
  },
  "Physical Properties": {
    userPrompt: "What are the physical properties of alkanes?",
    aiResponse: "Alkanes are generally non-polar, have low reactivity, and their boiling points increase with molecular size. They are insoluble in water but soluble in organic solvents.",
    suggestedPrompts: [
      "How does chain length affect boiling point?",
      "Are alkanes soluble in water?",
      "What are the melting points of alkanes?"
    ]
  },
  "Chemical Reactions": {
    userPrompt: "What are the chemical reactions of alkanes?",
    aiResponse: "Alkanes mainly undergo combustion and substitution reactions. They burn in oxygen to produce carbon dioxide and water, and can react with halogens under certain conditions.",
    suggestedPrompts: [
      "What is the combustion reaction of methane?",
      "How do alkanes react with halogens?",
      "Why are alkanes less reactive than alkenes?"
    ]
  }
};

function getConceptMock(conceptTitle: string) {
  if (customConceptMocks[conceptTitle]) {
    return customConceptMocks[conceptTitle];
  }
  // Standard template for all other concepts
  return {
    userPrompt: `Tell me about the concept '${conceptTitle}'.`,
    aiResponse: `This is a summary of the concept '${conceptTitle}'. [Add more details here as needed.]`,
    suggestedPrompts: [
      `Can you give an example of ${conceptTitle}?`,
      `Why is ${conceptTitle} important?`,
      `How is ${conceptTitle} used in real life?`
    ]
  };
}

/**
 * Generate a concept explanation
 * @param topicId The topic ID
 * @param conceptTitle The concept title to explain
 * @param examId Optional exam ID for exam context
 * @returns AI explanation as a message
 */
export async function generateConceptExplanation(
  topicId: string,
  conceptTitle: string,
  examId?: string
): Promise<Message[]> {
  console.log(`[aiResponse] Generating concept explanation for ${conceptTitle} in topic ${topicId}`);

  const mock = getConceptMock(conceptTitle);
  const now = new Date();
  const userMessageTime = new Date(now.getTime() - 60000); // 1 minute ago for user message
  
  return [
    {
      sender: 'user',
      content: mock.userPrompt,
      timestamp: userMessageTime,
      isHighlighted: false
    },
    {
      sender: 'ai',
      content: mock.aiResponse,
      timestamp: now,
      isHighlighted: true,
      suggestedQuestions: mock.suggestedPrompts
    }
  ];
}

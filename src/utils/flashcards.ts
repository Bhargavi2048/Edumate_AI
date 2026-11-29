import { ConceptStep, LanguageMode } from '../types';

export interface FlashcardItem {
  id: string;
  topicId?: string;
  topicTitle: string;
  conceptId: string;
  conceptTitle: string;
  question: string;
  answer: string;
  analogy: string;
  formulaOrRule: string;
  explanation: string;
  language: LanguageMode;
  completedAt: number; // timestamp
  nextReviewDue: number; // timestamp (default: completedAt + 24 hours)
  intervalDays: number; // Leitner interval (1, 3, 7, etc.)
  repetitions: number;
  lastReviewedAt: number | null;
}

const STORAGE_KEY_FLASHCARDS = 'edumate_spaced_repetition_cards';

export const getStoredFlashcards = (): FlashcardItem[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_FLASHCARDS);
    if (!raw) return seedInitialFlashcards();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : seedInitialFlashcards();
  } catch (e) {
    return seedInitialFlashcards();
  }
};

export const saveStoredFlashcards = (cards: FlashcardItem[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY_FLASHCARDS, JSON.stringify(cards));
  } catch (e) {
    console.error('Failed to save flashcards to localStorage:', e);
  }
};

export const saveFlashcardFromConcept = (
  concept: ConceptStep,
  topicTitle: string,
  language: LanguageMode = 'en'
): FlashcardItem => {
  const cards = getStoredFlashcards();
  const cardId = `fc_${concept.id}_${language}`;

  const questionText = concept.logicTest.question[language] || concept.logicTest.question.en;
  const correctIdx = concept.logicTest.correctIndex;
  const options = concept.logicTest.options[language] || concept.logicTest.options.en;
  const answerText = options[correctIdx] || options[0] || 'Correct answer';
  const explanationText = concept.logicTest.explanation[language] || concept.logicTest.explanation.en;
  const analogyText = concept.analogy[language] || concept.analogy.en;
  const coreIdeaText = concept.coreIdea[language] || concept.coreIdea.en;
  const titleText = concept.title[language] || concept.title.en;

  const now = Date.now();
  // 24 hours from completion
  const nextReviewDue = now + 24 * 60 * 60 * 1000;

  const existingIdx = cards.findIndex(c => c.id === cardId);

  const newCard: FlashcardItem = {
    id: cardId,
    conceptId: concept.id,
    conceptTitle: titleText,
    topicTitle: topicTitle,
    question: questionText,
    answer: answerText,
    analogy: analogyText,
    formulaOrRule: coreIdeaText,
    explanation: explanationText,
    language: language,
    completedAt: now,
    nextReviewDue: nextReviewDue,
    intervalDays: 1,
    repetitions: existingIdx >= 0 ? cards[existingIdx].repetitions : 0,
    lastReviewedAt: existingIdx >= 0 ? cards[existingIdx].lastReviewedAt : null
  };

  if (existingIdx >= 0) {
    cards[existingIdx] = {
      ...cards[existingIdx],
      ...newCard,
      nextReviewDue: cards[existingIdx].nextReviewDue // Preserve schedule if already scheduled
    };
  } else {
    cards.unshift(newCard);
  }

  saveStoredFlashcards(cards);
  return newCard;
};

export const getDueFlashcards = (): FlashcardItem[] => {
  const cards = getStoredFlashcards();
  const now = Date.now();
  return cards.filter(card => card.nextReviewDue <= now);
};

export type ReviewRating = 'again' | 'hard' | 'good' | 'easy';

export const reviewFlashcard = (cardId: string, rating: ReviewRating): FlashcardItem[] => {
  const cards = getStoredFlashcards();
  const idx = cards.findIndex(c => c.id === cardId);
  if (idx === -1) return cards;

  const card = cards[idx];
  const now = Date.now();
  let nextIntervalDays = card.intervalDays;

  switch (rating) {
    case 'again':
      nextIntervalDays = 0.5; // Repeat in 12 hours
      break;
    case 'hard':
      nextIntervalDays = Math.max(1, card.intervalDays * 1.2);
      break;
    case 'good':
      nextIntervalDays = Math.max(2, card.intervalDays * 2.0);
      break;
    case 'easy':
      nextIntervalDays = Math.max(4, card.intervalDays * 3.5);
      break;
  }

  cards[idx] = {
    ...card,
    intervalDays: Math.round(nextIntervalDays * 10) / 10,
    repetitions: card.repetitions + 1,
    lastReviewedAt: now,
    nextReviewDue: now + Math.round(nextIntervalDays * 24 * 60 * 60 * 1000)
  };

  saveStoredFlashcards(cards);
  return cards;
};

// Seed authentic pre-loaded flashcards so students have cards to review immediately
function seedInitialFlashcards(): FlashcardItem[] {
  const now = Date.now();
  const sampleCards: FlashcardItem[] = [
    {
      id: 'fc_discrete_logic_1',
      conceptId: 'unit-discrete-1',
      conceptTitle: 'Propositional Logic & Truth Tables',
      topicTitle: 'Discrete Mathematics',
      question: 'Under what specific condition is the logical conditional proposition P → Q FALSE?',
      answer: 'Only when P is TRUE and Q is FALSE (T → F = F). In all other cases, P → Q is True!',
      analogy: 'A signed warranty: The company is only guilty of a broken contract if you bought the product (P=True) and they refused to fix it (Q=False). If you never bought it (P=False), the warranty was never violated!',
      formulaOrRule: 'P → Q ≡ ¬P ∨ Q. Truth value is 0 if and only if P=1 and Q=0.',
      explanation: 'In formal mathematical logic, an implication only breaks when a true premise yields a false conclusion. If the hypothesis is false, the implication is vacuously true.',
      language: 'en',
      completedAt: now - 25 * 60 * 60 * 1000, // Completed 25 hours ago -> DUE NOW
      nextReviewDue: now - 60 * 60 * 1000,
      intervalDays: 1,
      repetitions: 1,
      lastReviewedAt: now - 25 * 60 * 60 * 1000
    },
    {
      id: 'fc_discrete_graph_2',
      conceptId: 'unit-discrete-4',
      conceptTitle: 'Graph Theory & Handshaking Lemma',
      topicTitle: 'Discrete Mathematics',
      question: 'What is Euler\'s Handshaking Lemma relating vertices, edges, and degree sums in any undirected graph?',
      answer: 'The sum of all vertex degrees equals exactly twice the number of edges: Σ deg(v) = 2|E|.',
      analogy: 'Every handshake between two people involves exactly two hands. If you count the total handshakes in a room and double it, you get the total hands shaken!',
      formulaOrRule: 'Σ_{v ∈ V} deg(v) = 2|E|. Consequently, every graph has an even number of odd-degree vertices.',
      explanation: 'Each edge contributes exactly +1 degree to its two endpoints. Therefore, summing degrees counts every edge twice.',
      language: 'en',
      completedAt: now - 26 * 60 * 60 * 1000, // Completed 26 hours ago -> DUE NOW
      nextReviewDue: now - 2 * 60 * 60 * 1000,
      intervalDays: 1,
      repetitions: 1,
      lastReviewedAt: now - 26 * 60 * 60 * 1000
    },
    {
      id: 'fc_biology_photosynthesis_3',
      conceptId: 'unit-bio-1',
      conceptTitle: 'Photosynthesis & Solar Plant Energy',
      topicTitle: 'Biology & Life Sciences',
      question: 'What is the balanced stoichiometric chemical equation for oxygenic photosynthesis?',
      answer: '6CO₂ + 6H₂O + Sunlight (Photons) ➔ C₆H₁₂O₆ (Glucose) + 6O₂ (Oxygen).',
      analogy: 'A microscopic solar bakery: 6 air particles (CO₂) and 6 water drops (H₂O) are baked by solar photons into 1 sweet loaf of fuel (glucose), venting 6 oxygen bubbles for us to breathe!',
      formulaOrRule: 'Photolysis: 2H₂O + light ➔ 4H⁺ + 4e⁻ + O₂. Calvin cycle fixes CO₂ into C₆H₁₂O₆.',
      explanation: 'Solar photons split water molecules in thylakoid membranes to generate ATP and NADPH, which power the synthesis of sugar in the stroma.',
      language: 'en',
      completedAt: now,
      nextReviewDue: now + 24 * 60 * 60 * 1000, // Due in 24 hours
      intervalDays: 1,
      repetitions: 0,
      lastReviewedAt: null
    }
  ];

  try {
    localStorage.setItem(STORAGE_KEY_FLASHCARDS, JSON.stringify(sampleCards));
  } catch (e) {}

  return sampleCards;
}

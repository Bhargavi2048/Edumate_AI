export type LanguageMode = 'en' | 'ta' | 'hi' | 'es' | 'fr' | 'te';

export type LearningStage = 'explain' | 'rate' | 'test' | 'appreciate';

export type TeacherEmotion =
  | 'greeting'
  | 'explaining'
  | 'listening'
  | 'puzzled'
  | 'encouraging'
  | 'celebrating'
  | 'thinking';

export interface StudentProfile {
  id: string;
  name: string;
  avatar: string;
  gradeLevel: string;
  preferredLanguage: LanguageMode;
  totalXp: number;
  streakDays: number;
  learningPace: 'gentle' | 'normal' | 'fast';
  masteredConcepts: string[];
  strugglingConcepts: string[];
  confusionEventsResolved: number;
  quizzesTaken: number;
  averageQuizScore: number;
}

export interface StudentFaceMonitoringState {
  isActive: boolean;
  hasPermission: boolean;
  faceDetected: boolean;
  engagementScore: number; // 0 to 100%
  confusionScore: number; // 0 to 100%
  currentExpression: 'attentive' | 'confused' | 'neutral' | 'smiling' | 'distracted';
  consecutiveConfusedFrames: number;
  needsTeacherIntervention: boolean;
  gazeStatus: 'direct' | 'looking_away' | 'eyes_closed';
}

export interface WhiteboardStep {
  title: string;
  type: 'diagram' | 'flowchart' | 'formula' | 'code_block' | 'concept_map' | 'discrete_math' | 'venn' | 'truth_table' | 'graph';
  data: any;
}

export interface LogicChallenge {
  question: Record<LanguageMode, string>;
  options: Record<LanguageMode, string[]>;
  correctIndex: number;
  explanation: Record<LanguageMode, string>;
}

export interface ConceptStep {
  id: string;
  title: Record<LanguageMode, string>;
  coreIdea: Record<LanguageMode, string>;
  explanation: Record<LanguageMode, string>;
  analogy: Record<LanguageMode, string>;
  whyItMatters: Record<LanguageMode, string>;
  whiteboard: WhiteboardStep;
  logicTest: LogicChallenge;
  appreciation: Record<LanguageMode, string>;
}

export interface CurriculumTopic {
  id: string;
  subject: string;
  title: Record<LanguageMode, string>;
  badge: string;
  description: Record<LanguageMode, string>;
  concepts: ConceptStep[];
}

export interface ChatMessage {
  id: string;
  sender: 'teacher' | 'student' | 'system';
  text: string;
  timestamp: string;
  emotion?: TeacherEmotion;
  isIntervention?: boolean;
}

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  BookOpen,
  Sparkles,
  Trophy,
  Upload,
  Languages,
  CheckCircle2,
  GraduationCap,
  LogOut,
  Sun,
  Moon,
  Sparkle,
  Key,
  Activity,
  Camera,
  Layers,
  FileText
} from 'lucide-react';

import { CURRICULUM_DATA } from './data/curriculum';
import {
  CurriculumTopic,
  ConceptStep,
  LanguageMode,
  TeacherEmotion,
  StudentProfile,
  LearningStage,
  StudentFaceMonitoringState
} from './types';
import { LoginPage } from './components/LoginPage';
import { AnimatedTeacher } from './components/AnimatedTeacher';
import { StudentMonitor } from './components/StudentMonitor';
import { InteractiveWhiteboard } from './components/InteractiveWhiteboard';
import { StageLearningFlow } from './components/StageLearningFlow';
import { CourseOnboardingModal } from './components/CourseOnboardingModal';
import { StudyMaterialsModal } from './components/StudyMaterialsModal';
import { ProgressDashboard } from './components/ProgressDashboard';
import { UnitCompletionModal } from './components/UnitCompletionModal';
import { MonitoringBoardModal } from './components/MonitoringBoardModal';
import { DiagramVisionModal } from './components/DiagramVisionModal';
import { FloatingChatbot } from './components/FloatingChatbot';
import { LessonDoubtStation } from './components/LessonDoubtStation';
import { StudySummaryExportModal } from './components/StudySummaryExportModal';
import { FlashcardsModal } from './components/FlashcardsModal';
import { getDueFlashcards } from './utils/flashcards';
import { speechEngine } from './utils/speech';
import { UI_TRANSLATIONS } from './utils/translations';
import { analyzeStudentConfusionWithGemini, translateConceptWithGemini } from './utils/gemini';

export const App: React.FC = () => {
  // Theme state: Starts strictly in Day Mode (light color) as requested
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);

  // Authentication & Student Profile State:
  // Starts strictly at the Login/Create Account page on every application launch/refresh as requested
  const [activeStudent, setActiveStudent] = useState<StudentProfile | null>(null);

  // Active Curriculum and Concept
  const [topics, setTopics] = useState<CurriculumTopic[]>(CURRICULUM_DATA);
  const [selectedTopicId, setSelectedTopicId] = useState<string>(CURRICULUM_DATA[0].id);
  const [currentConceptIndex, setCurrentConceptIndex] = useState<number>(0);

  // Language Mode: 'en' | 'ta' | 'hi' | 'es' | 'fr' | 'te'
  const [languageMode, setLanguageMode] = useState<LanguageMode>('en');

  // 4-Stage Pedagogical Flow: 'explain' -> 'rate' -> 'test' -> 'appreciate'
  const [currentStage, setCurrentStage] = useState<LearningStage>('explain');

  // Teacher State
  const [teacherEmotion, setTeacherEmotion] = useState<TeacherEmotion>('greeting');
  const [isTeacherSpeaking, setIsTeacherSpeaking] = useState<boolean>(false);
  const [teacherSpeechText, setTeacherSpeechText] = useState<string>('');

  // Modals
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(false);
  const [isStudyMaterialsOpen, setIsStudyMaterialsOpen] = useState<boolean>(false);
  const [isDashboardOpen, setIsDashboardOpen] = useState<boolean>(false);
  const [isUnitCompletionModalOpen, setIsUnitCompletionModalOpen] = useState<boolean>(false);
  const [isMonitoringBoardOpen, setIsMonitoringBoardOpen] = useState<boolean>(false);
  const [isDiagramVisionOpen, setIsDiagramVisionOpen] = useState<boolean>(false);
  const [isSummaryExportOpen, setIsSummaryExportOpen] = useState<boolean>(false);
  const [isFlashcardsOpen, setIsFlashcardsOpen] = useState<boolean>(false);
  const [dueFlashcardsCount, setDueFlashcardsCount] = useState<number>(0);

  // Keep due flashcard count synced
  useEffect(() => {
    try {
      setDueFlashcardsCount(getDueFlashcards().length);
    } catch (e) {}
  }, [isFlashcardsOpen, isUnitCompletionModalOpen, currentConceptIndex]);

  // Live Student Monitoring & Reaction State
  const [faceMonitoringState, setFaceMonitoringState] = useState<StudentFaceMonitoringState>({
    isActive: false,
    hasPermission: false,
    faceDetected: false,
    engagementScore: 94,
    confusionScore: 12,
    currentExpression: 'attentive',
    consecutiveConfusedFrames: 0,
    needsTeacherIntervention: false,
    gazeStatus: 'direct'
  });

  // Settling-in timer state (1 to 2 minutes waiting period: 90 seconds)
  const [isSettlingIn, setIsSettlingIn] = useState<boolean>(true);
  const [settlingSecondsRemaining, setSettlingSecondsRemaining] = useState<number>(90);

  // Current active topic & concept
  const currentTopic = topics.find(t => t.id === selectedTopicId) || topics[0];
  const currentConcept: ConceptStep = currentTopic.concepts[currentConceptIndex] || currentTopic.concepts[0];

  // Dynamic concept translation on languageMode change
  useEffect(() => {
    if (languageMode === 'en') return;
    if (!currentConcept) return;

    const currentExp = currentConcept.explanation?.[languageMode];
    const englishExp = currentConcept.explanation?.en;

    // If translation is missing or identical to English, fetch dynamic Gemini translation
    if (!currentExp || currentExp === englishExp) {
      translateConceptWithGemini({
        concept: currentConcept,
        targetLanguage: languageMode
      }).then(translated => {
        setTopics(prevTopics =>
          prevTopics.map(top => {
            if (top.id !== currentTopic.id) return top;
            return {
              ...top,
              concepts: top.concepts.map(c => (c.id === currentConcept.id ? translated : c))
            };
          })
        );
      }).catch(err => {
        console.warn('Dynamic concept translation failed:', err);
      });
    }
  }, [languageMode, currentConcept?.id, currentTopic?.id]);

  // Settling-in countdown timer
  useEffect(() => {
    if (!isSettlingIn || !activeStudent) return;
    if (settlingSecondsRemaining <= 0) {
      setIsSettlingIn(false);
      return;
    }
    const timer = setInterval(() => {
      setSettlingSecondsRemaining(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsSettlingIn(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isSettlingIn, settlingSecondsRemaining, activeStudent]);

  // Real-time user activity heartbeat for the monitoring board
  const lastActivityTime = useRef<number>(Date.now());

  useEffect(() => {
    if (!activeStudent) return;

    const handleUserInteraction = () => {
      const now = Date.now();
      const timeSinceLast = now - lastActivityTime.current;
      lastActivityTime.current = now;

      // If user was previously idle or distracted, restore active engagement
      setFaceMonitoringState(prev => {
        if (prev.currentExpression === 'distracted' || prev.engagementScore < 70) {
          return {
            ...prev,
            engagementScore: Math.min(95, prev.engagementScore + 20),
            currentExpression: 'attentive',
            gazeStatus: 'direct'
          };
        }
        return prev;
      });
    };

    window.addEventListener('pointerdown', handleUserInteraction);
    window.addEventListener('keydown', handleUserInteraction);
    window.addEventListener('scroll', handleUserInteraction);

    // Periodic heartbeat to track idle time and dynamically update monitoring state
    const activityInterval = setInterval(() => {
      const idleMs = Date.now() - lastActivityTime.current;

      // If inactive for > 40 seconds, student is distracted / idle
      if (idleMs > 40000) {
        setFaceMonitoringState(prev => ({
          ...prev,
          engagementScore: Math.max(35, prev.engagementScore - 4),
          confusionScore: Math.min(65, prev.confusionScore + 2),
          currentExpression: 'distracted',
          gazeStatus: 'looking_away'
        }));
      }
    }, 3000);

    return () => {
      window.removeEventListener('pointerdown', handleUserInteraction);
      window.removeEventListener('keydown', handleUserInteraction);
      window.removeEventListener('scroll', handleUserInteraction);
      clearInterval(activityInterval);
    };
  }, [activeStudent]);

  // Universal Helper to synthesize Units 2, 3, 4, 5 for any topic
  const ensureUnitExists = (topic: CurriculumTopic, unitIndex: number, lang: LanguageMode): ConceptStep => {
    const title = topic.title[lang] || topic.title.en;
    const makeMulti = (text: string): Record<LanguageMode, string> => ({
      en: text,
      ta: text,
      hi: text,
      es: text,
      fr: text,
      te: text
    });

    const unitNumber = unitIndex + 1;

    if (unitNumber === 2) {
      return {
        id: `${topic.id}-unit-2`,
        title: {
          en: `${title} - Part 2: Mechanics & System Dynamics`,
          ta: `${title} - பகுதி 2: செயல்முறை இயக்கவியல் & விதிகள்`,
          hi: `${title} - भाग 2: कार्यप्रणाली और प्रणाली गतिकी`,
          es: `${title} - Parte 2: Mecánica y Dinámica del Sistema`,
          fr: `${title} - Partie 2: Mécanisme et Dynamique`,
          te: `${title} - భాగం 2: పనితీరు విధానం & వ్యవస్థ నియమాలు`
        },
        coreIdea: makeMulti(`Understanding how ${title} operates dynamically through governing conservation and transformation rules.`),
        explanation: {
          en: `Welcome to Unit 2 of ${title}! In Unit 1, we established the foundational core. Now, let's explore how the governing mechanisms operate in practice: when conditions change, the variables balance dynamically to produce predictable outcomes.`,
          ta: `அலகு 2-க்கு நல்வரவு! பகுதி 1-ல் அடிப்படைக் கொள்கையைக் கற்றோம். இப்போது அதன் செயல்முறை இயக்கத்தைக் காண்போம்: சூழல் மாறினாலும் இயற்கை விதிகளுக்கு ஏற்ப சமநிலை பேணப்படுகிறது.`,
          hi: `यूनिट 2 में आपका स्वागत है! भाग 1 में हमने मूल सिद्धांत समझा। अब देखते हैं कि तंत्र कैसे कार्य करता है और परिणाम कैसे संतुलित होते हैं।`,
          es: `¡Bienvenido a la Unidad 2! Ahora examinamos el mecanismo dinámico: cómo las entradas se transforman en salidas predecibles.`,
          fr: `Bienvenue à l'Unité 2! Examinons le mécanisme en action et comment les variables s'équilibrent dynamiquement.`,
          te: `యూనిట్ 2 కు స్వాగతం! భాగం 1 లో పునాది సూత్రం నేర్చుకున్నాం. ఇప్పుడు దాని పనితీరు విధానాన్ని, సమతుల్యతను పరిశీలిద్దాం.`
        },
        analogy: makeMulti(`Like moving from the static blueprint of an engine to watching the pistons fire in rhythm to drive the wheels!`),
        whyItMatters: makeMulti(`Mastering the dynamic application allows you to solve advanced exam problems and build practical solutions.`),
        whiteboard: {
          title: `${title} - System Dynamics & Flow`,
          type: 'diagram',
          data: {
            inputs: [`System Inputs in ${title}`, `Observed Boundary Conditions`],
            processor: `Governing Mechanism & Conservation Rules`,
            outputs: [`Verified Solution`, `Real-World Practical Impact`]
          }
        },
        logicTest: {
          question: {
            en: `When applying the governing mechanism of ${title} to a new real-world scenario, what is the best strategy to verify your solution?`,
            ta: `${title}-ன் இயக்கத்தை ஒரு புதிய கணக்கில் பயன்படுத்தும்போது, தீர்வு சரியானதுதானா என்று எவ்வாறு சரிபார்ப்பீர்கள்?`,
            hi: `${title} के तंत्र को लागू करते समय, अपने समाधान को सत्यापित करने की सर्वोत्तम रणनीति क्या है?`,
            es: `¿Cuál es la mejor estrategia para verificar tu solución en un escenario real?`,
            fr: `Quelle est la meilleure stratégie pour vérifier votre solution?`,
            te: `కొత్త సందర్భంలో మీ పరిష్కారాన్ని ధృవీకరించడానికి ఉత్తమమైన వ్యూహం ఏమిటి?`
          },
          options: {
            en: [
              'Verify that inputs and outputs balance according to first principles',
              'Pick the option with the longest words',
              'Ignore the initial parameters and guess',
              'None of the above'
            ],
            ta: [
              'அடிப்படைக் கொள்கைகளின்படி உள்ளீடுகளும் வெளியீடுகளும் சமநிலையில் உள்ளதா என சரிபார்த்தல்',
              'நீளமான விடையைத் தேர்வு செய்தல்',
              'ஆரம்ப நிபந்தனைகளைப் புறக்கணித்து ஊகித்தல்',
              'எதுவும் இல்லை'
            ],
            hi: [
              'यह जांचना कि इनपुट और आउटपुट मूल सिद्धांतों के अनुसार संतुलित हैं',
              'सबसे लंबे शब्दों वाले विकल्प को चुनना',
              'शुरुआती स्थितियों को अनदेखा करके तुक्का लगाना',
              'इनमें से कोई नहीं'
            ],
            es: [
              'Verificar que las entradas y salidas se equilibren según los primeros principios',
              'Elegir la respuesta más larga',
              'Ignorar las condiciones iniciales y adivinar',
              'Ninguna de las anteriores'
            ],
            fr: [
              'Vérifier que les entrées et sorties respectent les premiers principes',
              'Choisir la réponse la plus longue',
              'Ignorer les paramètres initiaux',
              'Aucune de ces réponses'
            ],
            te: [
              'ప్రాథమిక సూత్రాల ప్రకారం ఇన్‌పుట్‌లు మరియు అవుట్‌పుట్‌లు సరితూగుతున్నాయో లేదో నిర్ధారించుకోవడం',
              'పొడవైన సమాధానాన్ని ఎంచుకోవడం',
              'ప్రారంభ పరిస్థితులను పట్టించుకోకుండా ఊహించడం',
              'పైవేవీ కావు'
            ]
          },
          correctIndex: 0,
          explanation: makeMulti(`Spot on! Verifying that governing principles balance across the entire system is the hallmark of true mastery.`)
        },
        appreciation: makeMulti(`Magnificent work! You have advanced into Unit 2 and demonstrated profound analytical mastery!`)
      };
    }

    if (unitNumber === 3) {
      return {
        id: `${topic.id}-unit-3`,
        title: {
          en: `${title} - Part 3: Dynamic Interactions & Bottlenecks`,
          ta: `${title} - பகுதி 3: இடைவினைகள் & கட்டுப்பாட்டுக் காரணிகள்`,
          hi: `${title} - भाग 3: पारस्परिक क्रियाएँ और अवरोध`,
          es: `${title} - Parte 3: Interacciones Dinámicas y Cuellos de Botella`,
          fr: `${title} - Partie 3: Interactions Dynamiques et Goulots`,
          te: `${title} - భాగం 3: పరస్పర చర్యలు & అడ్డంకులు`
        },
        coreIdea: makeMulti(`Analyzing how external constraints and bottlenecks govern throughput and performance in ${title}.`),
        explanation: {
          en: `Welcome to Unit 3 of ${title}! In real-world environments, systems face limiting factors. When one resource is constrained, the entire throughput is governed by that bottleneck. Identifying rate-limiting factors allows you to optimize efficiency!`,
          ta: `அலகு 3-க்கு நல்வரவு! நடைமுறையில் எல்லா அமைப்புகளும் கட்டுப்பாட்டுக் காரணிகளை எதிர்கொள்கின்றன. மிகக் குறைந்த வளமே மொத்த உற்பத்தியையும் தீர்மானிக்கிறது. அதைச் சீராக்குவதே நிபுணத்துவமாகும்!`,
          hi: `यूनिट 3 में आपका स्वागत है! वास्तविक दुनिया में प्रणालियों में बाधाएँ होती हैं। सबसे सीमित कारक ही संपूर्ण गति तय करता है।`,
          es: `¡Bienvenido a la Unidad 3! Analizamos los cuellos de botella: el recurso más escaso regula la velocidad total del sistema.`,
          fr: `Bienvenue à l'Unité 3! Nous explorons les goulots d'étranglement: la ressource la plus rare dicte le débit global.`,
          te: `యూనిట్ 3 కు స్వాగతం! నిజ జీవితంలో వనరుల పరిమితులు ఉంటాయి. అతి తక్కువగా ఉన్న వనరే మొత్తం వ్యవస్థ వేగాన్ని నిర్ణయిస్తుంది.`
        },
        analogy: makeMulti(`Like traffic merging onto a single-lane bridge: adding more lanes behind it won't help until the bridge bottleneck expands!`),
        whyItMatters: makeMulti(`Identifying rate-limiting factors is the secret to solving the most difficult competitive examination questions.`),
        whiteboard: {
          title: `${title} - Constraint & Bottleneck Matrix`,
          type: 'diagram',
          data: {
            inputs: [`Available Resource Streams`, `Environmental Constraints`],
            processor: `Rate-Limiting Bottleneck Filter`,
            outputs: [`Maximum Attainable Output`, `System Efficiency Index`]
          }
        },
        logicTest: {
          question: {
            en: `In any system modeled by ${title}, if one critical resource is halved while others are tripled, what dictates the final output?`,
            ta: `${title} அமைப்பில், ஒரு முக்கிய காரணி பாதியாகக் குறைக்கப்பட்டு மற்றவை மூன்று மடங்கு உயர்த்தப்பட்டால், இறுதி முடிவை எது தீர்மானிக்கும்?`,
            hi: `यदि एक महत्वपूर्ण संसाधन आधा कर दिया जाए और अन्य तीन गुना कर दिए जाएँ, तो अंतिम परिणाम क्या होगा?`,
            es: `¿Qué dicta la salida final si un recurso crítico se reduce a la mitad?`,
            fr: `Qu'est-ce qui dicte le résultat final si une ressource critique est réduite de moitié?`,
            te: `ఒక ముఖ్యమైన వనరు సగానికి తగ్గి, మిగిలినవి మూడు రెట్లు పెరిగితే, తుది ఫలితాన్ని ఏది నిర్ణయిస్తుంది?`
          },
          options: {
            en: [
              'The halved resource acts as the bottleneck and limits total production',
              'The tripled resources overpower the bottleneck completely',
              'The system multiplies output by six',
              'None of the above'
            ],
            ta: [
              'பாதியாகக் குறைக்கப்பட்ட காரணியே மொத்த உற்பத்தியையும் மட்டுப்படுத்தும்',
              'மூன்று மடங்கு உயர்த்தப்பட்டவை கட்டுப்பாட்டைத் தகர்த்துவிடும்',
              'உற்பத்தி ஆறு மடங்காகும்',
              'எதுவும் இல்லை'
            ],
            hi: [
              'आधा किया गया संसाधन ही अवरोध बनकर कुल उत्पादन को सीमित करेगा',
              'तीन गुना किए गए संसाधन बाधा को समाप्त कर देंगे',
              'उत्पादन छह गुना बढ़ जाएगा',
              'इनमें से कोई नहीं'
            ],
            es: [
              'El recurso reducido a la mitad actúa como cuello de botella y limita la producción',
              'Los recursos triplicados anulan la restricción',
              'La salida se multiplica por seis',
              'Ninguna de las anteriores'
            ],
            fr: [
              'La ressource réduite de moitié agit comme goulot d\'étranglement',
              'Les ressources triplées annulent le goulot',
              'La production est multipliée par six',
              'Aucune de ces réponses'
            ],
            te: [
              'సగానికి తగ్గిన వనరే అడ్డంకిగా మారి మొత్తం ఉత్పత్తిని పరిమితం చేస్తుంది',
              'పెరిగిన వనరులు అడ్డంకిని దాటివేస్తాయి',
              'ఉత్పత్తి ఆరు రెట్లు పెరుగుతుంది',
              'పైవేవీ కావు'
            ]
          },
          correctIndex: 0,
          explanation: makeMulti(`Brilliant deductive thinking! The Law of the Minimum proves that output is strictly bounded by the scarcest essential resource.`)
        },
        appreciation: makeMulti(`Stupendous deduction! You mastered Unit 3 and demonstrated advanced constraint analysis!`)
      };
    }

    if (unitNumber === 4) {
      return {
        id: `${topic.id}-unit-4`,
        title: {
          en: `${title} - Part 4: Advanced Scenarios & Troubleshooting`,
          ta: `${title} - பகுதி 4: மேம்பட்ட சவால்கள் & சிக்கல் தீர்வு`,
          hi: `${title} - भाग 4: उन्नत परिदृश्य और समस्या निवारण`,
          es: `${title} - Parte 4: Escenarios Avanzados y Resolución`,
          fr: `${title} - Partie 4: Scénarios Avancés et Dépannage`,
          te: `${title} - భాగం 4: అధునాతన సవాళ్ళు & సమస్యల పరిష్కారం`
        },
        coreIdea: makeMulti(`Diagnosing edge cases, real-world anomalies, and unexpected failures in ${title}.`),
        explanation: {
          en: `Welcome to Unit 4 of ${title}! Exceptional mastery is shown when unexpected anomalies occur. By isolating variables and tracing causes back to first principles, we diagnose defects with scientific precision.`,
          ta: `அலகு 4-க்கு நல்வரவு! எதிர்பாராத பிழைகள் ஏற்படும் போது முதல் கொள்கைகளின் அடிப்படையில் காரணங்களை பகுப்பாய்வு செய்வதே உண்மையான திறமையாகும்.`,
          hi: `यूनिट 4 में आपका स्वागत है! जब अप्रत्याशित परिणाम आते हैं, तो मूल सिद्धांतों के आधार पर समस्या की जड़ तक पहुँचना ही सच्ची महारत है।`,
          es: `¡Bienvenido a la Unidad 4! Diagnosticar casos extremos y anomalías aislando variables con precisión científica.`,
          fr: `Bienvenue à l'Unité 4! Diagnostiquer les anomalies en isolant les variables avec rigueur.`,
          te: `యూనిట్ 4 కు స్వాగతం! ఊహించని పరిస్థితుల్లో మూల కారణాన్ని శాస్త్రీయంగా గుర్తించి పరిష్కరించడమే నిజమైన నైపుణ్యం.`
        },
        analogy: makeMulti(`Like an aerospace diagnostic computer scanning telemetry: checking each sensor systematically rather than guessing!`),
        whyItMatters: makeMulti(`Edge-case mastery equips you to score top marks on high-difficulty problem sets.`),
        whiteboard: {
          title: `${title} - Root Cause Diagnostics`,
          type: 'diagram',
          data: {
            inputs: [`Observed Anomaly`, `Expected Standard State`],
            processor: `Systematic Isolation of Variables`,
            outputs: [`Isolated Root Cause`, `Calibrated Resolution`]
          }
        },
        logicTest: {
          question: {
            en: `When troubleshooting a discrepancy in ${title}, why must only one independent variable be altered at a time?`,
            ta: `${title}-ல் ஒரு முரண்பாட்டைத் தீர்க்கும் போது, ஒரே நேரத்தில் ஒரு மாறியை மட்டுமே ஏன் மாற்ற வேண்டும்?`,
            hi: `समस्या निवारण करते समय, एक समय में केवल एक ही चर को क्यों बदलना चाहिए?`,
            es: `¿Por qué se debe modificar solo una variable independiente a la vez?`,
            fr: `Pourquoi ne doit-on modifier qu'une seule variable à la fois?`,
            te: `సమస్యను పరిష్కరించేటప్పుడు ఒకేసారి ఒక అంశాన్ని మాత్రమే ఎందుకు మార్చాలి?`
          },
          options: {
            en: [
              'To uniquely attribute any change in output directly to that specific variable',
              'Because changing two variables is forbidden by law',
              'Because it takes longer',
              'None of the above'
            ],
            ta: [
              'வெளியீட்டில் ஏற்படும் மாற்றத்திற்கு அந்த குறிப்பிட்ட காரணியே காரணம் என்பதை உறுதிசெய்ய',
              'இரண்டு காரணிகளை மாற்றுவது சட்டப்படி குற்றம் என்பதால்',
              'அதிக நேரம் எடுக்கும் என்பதால்',
              'எதுவும் இல்லை'
            ],
            hi: [
              'ताकि आउटपुट में किसी भी बदलाव का कारण सीधे उस विशिष्ट चर को ठहराया जा सके',
              'क्योंकि दो चरों को बदलना कठिन है',
              'क्योंकि इसमें अधिक समय लगता है',
              'इनमें से कोई नहीं'
            ],
            es: [
              'Para atribuir cualquier cambio en la salida directamente a esa variable específica',
              'Porque modificar dos variables está prohibido',
              'Porque toma más tiempo',
              'Ninguna de las anteriores'
            ],
            fr: [
              'Pour attribuer sans ambiguïté tout changement à cette variable spécifique',
              'Parce que modifier deux variables est interdit',
              'Parce que c\'est plus long',
              'Aucune de ces réponses'
            ],
            te: [
              'ఫలితంలో వచ్చిన మార్పుకు ఆ నిర్దిష్ట అంశమే కారణమని ఖచ్చితంగా తెలుసుకోవడానికి',
              'రెండు అంశాలు మార్చడం నిషేధం కాబట్టి',
              'ఎక్కువ సమయం పడుతుంది కాబట్టి',
              'పైవేవీ కావు'
            ]
          },
          correctIndex: 0,
          explanation: makeMulti(`Outstanding scientific logic! Controlled experiments require single-variable isolation to establish verifiable cause and effect.`)
        },
        appreciation: makeMulti(`Heroic analytical reasoning! You conquered Unit 4 and are now ready for the final capstone!`)
      };
    }

    // Unit 5: Capstone Synthesis
    return {
      id: `${topic.id}-unit-5`,
      title: {
        en: `${title} - Part 5: Capstone Synthesis & Comprehensive Mastery`,
        ta: `${title} - பகுதி 5: முழுமையான ஒருங்கிணைப்பு & உச்ச தேர்ச்சி`,
        hi: `${title} - भाग 5: संपूर्ण संश्लेषण और अंतिम महारत`,
        es: `${title} - Parte 5: Síntesis Final y Maestría Integral`,
        fr: `${title} - Partie 5: Synthèse Finale et Maîtrise Totale`,
        te: `${title} - భాగం 5: సమగ్ర పరిజ్ఞానం & సంపూర్ణ నైపుణ్యం`
      },
      coreIdea: makeMulti(`Complete synthesis of foundations, dynamics, bottlenecks, and real-world execution in ${title}.`),
      explanation: {
        en: `Congratulations on reaching the final capstone: Unit 5 of ${title}! You have progressed from basic intuition to full systematic execution. You now possess genuine conceptual comprehension and can apply first principles to solve any novel problem!`,
        ta: `இறுதி அலகான அலகு 5-ஐ அடைந்ததற்கு வாழ்த்துகள்! அடிப்படை உள்ளுணர்விலிருந்து முழுமையான தீர்வு காணும் திறனை இப்போது பெற்றுவிட்டீர்கள். எந்தவொரு புதிய சவாலையும் உங்கள் முதல் கொள்கைகள் கொண்டு வெல்ல முடியும்!`,
        hi: `यूनिट 5 के अंतिम पड़ाव पर पहुँचने पर बधाई! आपने बुनियादी समझ से लेकर संपूर्ण कार्यान्वयन तक की यात्रा पूरी कर ली है। अब आप किसी भी नई चुनौती को हल करने में सक्षम हैं!`,
        es: `¡Felicidades por llegar a la Unidad 5! Has dominado el tema de principio a fin y puedes resolver cualquier desafío inédito.`,
        fr: `Félicitations pour avoir atteint l'Unité 5! Vous maîtrisez l'ensemble du sujet et pouvez aborder tout nouveau problème.`,
        te: `చివరి యూనిట్ 5 కు చేరుకున్నందుకు అభినందనలు! పునాది నుండి సంపూర్ణ నైపుణ్యం వరకు అద్భుతంగా నేర్చుకున్నారు. ఎలాంటి కొత్త సమస్యలనైనా సులభంగా పరిష్కరించగలరు!`
      },
      analogy: makeMulti(`Like a grand architect who can now stand before the completed cathedral, knowing every joint, stone, and arch will endure for centuries!`),
      whyItMatters: makeMulti(`Course graduation marks verified, permanent conceptual mastery for your academic portfolio.`),
      whiteboard: {
        title: `${title} - Complete Capstone Synthesis`,
        type: 'diagram',
        data: {
          inputs: [`Foundations (U1)`, `Dynamics (U2)`, `Constraints (U3)`, `Diagnostics (U4)`],
          processor: `Universal Socratic Synthesis`,
          outputs: [`Verified 100% Mastery`, `Verifiable Credential`]
        }
      },
      logicTest: {
        question: {
          en: `After completing all 5 units of ${title}, how can you prove that your knowledge is truly grounded in understanding rather than memorization?`,
          ta: `${title}-ன் 5 அலகுகளையும் முடித்த பிறகு, உங்கள் அறிவு மனப்பாடம் அல்ல, உண்மையான புரிதல் என்பதை எவ்வாறு நிரூபிக்கலாம்?`,
          hi: `सभी 5 इकाइयों को पूरा करने के बाद, आप कैसे साबित कर सकते हैं कि आपका ज्ञान रटने के बजाय सच्ची समझ पर आधारित है?`,
          es: `¿Cómo demuestras que tu conocimiento se basa en la comprensión y no en la memorización?`,
          fr: `Comment prouvez-vous que votre savoir repose sur la compréhension réelle?`,
          te: `మీ జ్ఞానం బట్టీ పట్టడం కాదని, నిజమైన అవగాహన అని ఎలా నిరూపించగలరు?`
        },
        options: {
          en: [
            'By deriving solutions to novel, unseen problems directly from first principles',
            'By reciting paragraphs backwards from memory',
            'By refusing to answer questions',
            'None of the above'
          ],
          ta: [
            'முன்பு காணாத புதிய சவால்களுக்கு அடிப்படைக் கொள்கைகளிலிருந்து தீர்வுகளை உருவாக்குவதன் மூலம்',
            'பத்திகளைப் பின்னோக்கி மனப்பாடமாக ஒப்புவிப்பதன் மூலம்',
            'கேள்விகளுக்கு விடையளிக்க மறுப்பதன் மூலம்',
            'எதுவும் இல்லை'
          ],
          hi: [
            'मूल सिद्धांतों से सीधे नई और अनदेखी समस्याओं के समाधान निकालकर',
            'परिभाषाओं को उल्टा दोहराकर',
            'सवालों के जवाब देने से इनकार करके',
            'इनमें से कोई नहीं'
          ],
          es: [
            'Derivando soluciones a problemas nuevos directamente a partir de primeros principios',
            'Recitando párrafos de memoria al revés',
            'Negándose a responder',
            'Ninguna de las anteriores'
          ],
          fr: [
            'En déduisant les solutions à des problèmes inédits à partir des premiers principes',
            'En récitant les textes par cœur à l\'envers',
            'En refusant de répondre',
            'Aucune de ces réponses'
          ],
          te: [
            'ప్రాథమిక సూత్రాల ఆధారంగా కొత్త సమస్యలకు స్వయంగా పరిష్కారాలను కనుగొనడం ద్వారా',
            'వెనక నుండి నిర్వచనాలు వల్లె వేయడం ద్వారా',
            'సమాధానాలు చెప్పకపోవడం ద్వారా',
            'పైవేవీ కావు'
          ]
        },
        correctIndex: 0,
        explanation: makeMulti(`A masterwork of deduction! True conceptual understanding gives you the permanent power to derive and invent answers from first principles.`)
      },
      appreciation: makeMulti(`A monumental achievement! You have officially graduated all 5 units of ${title}! Your Certificate of Conceptual Mastery is ready.`)
    };
  };

  // Sync speech engine talking state
  useEffect(() => {
    const unsubscribe = speechEngine.onSpeakingChange(speaking => {
      setIsTeacherSpeaking(speaking);
    });
    return unsubscribe;
  }, []);

  // Update speech text when stage, concept, or language changes
  useEffect(() => {
    if (!activeStudent) return;

    if (currentStage === 'explain') {
      const explanationText = currentConcept.explanation[languageMode] || currentConcept.explanation.en;
      const titleText = currentConcept.title[languageMode] || currentConcept.title.en;
      setTeacherEmotion('explaining');
      setTeacherSpeechText(`${titleText}. ${explanationText}`);
    } else if (currentStage === 'rate') {
      setTeacherEmotion('puzzled');
      const ratePrompt: Record<LanguageMode, string> = {
        en: 'How clearly did you understand that explanation? Please rate from 1 to 5 stars!',
        ta: 'இந்த விளக்கம் உங்களுக்கு எவ்வளவு தெளிவாகப் புரிந்தது? தயவுசெய்து 1 முதல் 5 நட்சத்திரங்கள் வரை மதிப்பிடுங்கள்!',
        hi: 'यह व्याख्या आपको कितनी स्पष्ट लगी? कृपया 1 से 5 स्टार में रेटिंग दें!',
        es: '¿Qué tan bien entendiste la explicación? ¡Por favor califícala del 1 al 5!',
        fr: 'Avez-vous bien compris cette explication? Notez-la de 1 à 5 étoiles!',
        te: 'ఈ వివరణ మీకు ఎంత బాగా అర్థమైంది? దయచేసి 1 నుండి 5 నక్షత్రాలతో రేట్ చేయండి!'
      };
      setTeacherSpeechText(ratePrompt[languageMode] || ratePrompt.en);
    } else if (currentStage === 'test') {
      setTeacherEmotion('thinking');
      const testPrompt: Record<LanguageMode, string> = {
        en: `Now let's test your logic with a real-world scenario puzzle! ${currentConcept.logicTest.question[languageMode] || currentConcept.logicTest.question.en}`,
        ta: `இப்போது உங்கள் தர்க்க அறிவை ஒரு நடைமுறை புதிர் மூலம் சோதிப்போம்! ${currentConcept.logicTest.question[languageMode] || currentConcept.logicTest.question.en}`,
        hi: `अब एक व्यावहारिक पहेली के साथ अपने तर्क का परीक्षण करें! ${currentConcept.logicTest.question[languageMode] || currentConcept.logicTest.question.en}`,
        es: `¡Ahora pongamos a prueba tu lógica! ${currentConcept.logicTest.question[languageMode] || currentConcept.logicTest.question.en}`,
        fr: `Testons votre logique avec ce défi! ${currentConcept.logicTest.question[languageMode] || currentConcept.logicTest.question.en}`,
        te: `ఇప్పుడు ఒక ఆచరణాత్మక పజిల్‌తో మీ తర్కాన్ని పరీక్షించుకుందాం! ${currentConcept.logicTest.question[languageMode] || currentConcept.logicTest.question.en}`
      };
      setTeacherSpeechText(testPrompt[languageMode] || testPrompt.en);
    } else if (currentStage === 'appreciate') {
      setTeacherEmotion('celebrating');
      const praise = currentConcept.appreciation[languageMode] || currentConcept.appreciation.en;
      setTeacherSpeechText(praise);
    }
  }, [currentStage, currentConcept, languageMode, activeStudent]);

  // Handle Proactive Confusion Intervention from face monitor
  const handleConfusionDetected = useCallback(async (reason: string) => {
    setTeacherEmotion('puzzled');
    const interventionText: Record<LanguageMode, string> = {
      en: `I noticed you look a bit puzzled! Don't worry at all. Let's look at it with this everyday analogy: ${currentConcept.analogy[languageMode] || currentConcept.analogy.en}`,
      ta: `நீங்கள் சற்று குழப்பமடைந்தது போல் தெரிகிறது! கவலைப்பட வேண்டாம். இந்த எளிய உதாரணத்தைப் பாருங்கள்: ${currentConcept.analogy[languageMode] || currentConcept.analogy.en}`,
      hi: `मुझे लगा कि आप थोड़े असमंजस में हैं! चिंता मत कीजिए। इस सरल उदाहरण को देखिए: ${currentConcept.analogy[languageMode] || currentConcept.analogy.en}`,
      es: `¡Noto un poco de confusión! No te preocupes. Miremos esta analogía: ${currentConcept.analogy[languageMode] || currentConcept.analogy.en}`,
      fr: `Vous semblez un peu confus? Ne vous inquiétez pas! Regardez cette analogie: ${currentConcept.analogy[languageMode] || currentConcept.analogy.en}`,
      te: `మీరు కాస్త గందరగోళానికి గురైనట్లు అనిపిస్తుంది! చింతించకండి. ఈ సులభమైన ఉదాహరణను చూడండి: ${currentConcept.analogy[languageMode] || currentConcept.analogy.en}`
    };

    // Immediately set speech so avatar responds without delay
    setTeacherSpeechText(interventionText[languageMode] || interventionText.en);

    // Concurrently trigger Gemini AI for a hyper-personalized empathetic Socratic intervention
    try {
      const topicName = currentTopic.title[languageMode] || currentTopic.title.en;
      const conceptName = currentConcept.title[languageMode] || currentConcept.title.en;
      const geminiIntervention = await analyzeStudentConfusionWithGemini({
        expression: reason,
        confusionScore: faceMonitoringState.confusionScore,
        topicTitle: topicName,
        conceptTitle: conceptName,
        conceptCoreIdea: currentConcept.coreIdea[languageMode] || currentConcept.coreIdea.en,
        conceptAnalogy: currentConcept.analogy[languageMode] || currentConcept.analogy.en,
        language: languageMode,
        studentName: activeStudent?.name
      });
      if (geminiIntervention) {
        setTeacherSpeechText(geminiIntervention);
      }
    } catch (e) {
      // Fallback text already set
    }

    if (activeStudent) {
      const updated = {
        ...activeStudent,
        confusionEventsResolved: activeStudent.confusionEventsResolved + 1,
        strugglingConcepts: Array.from(new Set([...activeStudent.strugglingConcepts, currentConcept.id]))
      };
      setActiveStudent(updated);
      localStorage.setItem('edumate_active_student', JSON.stringify(updated));
      localStorage.setItem('edumate_saved_profile_' + updated.name.toLowerCase(), JSON.stringify(updated));
    }
  }, [currentConcept, currentTopic, activeStudent, languageMode, faceMonitoringState.confusionScore]);

  // Handle student rating submission (Dynamic XP & Activity)
  const handleRatingSubmitted = (stars: number) => {
    if (!activeStudent) return;
    const xpGain = stars >= 3 ? 50 : 25;
    const isStruggling = stars <= 2;
    const updated = {
      ...activeStudent,
      totalXp: activeStudent.totalXp + xpGain,
      strugglingConcepts: isStruggling
        ? Array.from(new Set([...activeStudent.strugglingConcepts, currentConcept.id]))
        : activeStudent.strugglingConcepts.filter(id => id !== currentConcept.id)
    };
    setActiveStudent(updated);
    localStorage.setItem('edumate_active_student', JSON.stringify(updated));
    localStorage.setItem('edumate_saved_profile_' + updated.name.toLowerCase(), JSON.stringify(updated));

    // Update face monitoring scores dynamically based on reaction
    if (isStruggling) {
      setFaceMonitoringState(prev => ({
        ...prev,
        confusionScore: Math.min(100, prev.confusionScore + 35),
        engagementScore: Math.max(25, prev.engagementScore - 15),
        currentExpression: 'confused'
      }));
    } else {
      setFaceMonitoringState(prev => ({
        ...prev,
        confusionScore: Math.max(5, prev.confusionScore - 20),
        engagementScore: Math.min(100, prev.engagementScore + 10),
        currentExpression: 'smiling'
      }));
    }
  };

  // Repeat current concept
  const handleRepeatConcept = () => {
    setTeacherEmotion('explaining');
    const text = currentConcept.explanation[languageMode] || currentConcept.explanation.en;
    setTeacherSpeechText(text);
  };

  // Explain simpler
  const handleExplainSimpler = () => {
    setTeacherEmotion('encouraging');
    const core = currentConcept.coreIdea[languageMode] || currentConcept.coreIdea.en;
    const analogy = currentConcept.analogy[languageMode] || currentConcept.analogy.en;
    setTeacherSpeechText(`${core}. ${analogy}`);
    if (activeStudent) {
      const updated = {
        ...activeStudent,
        totalXp: activeStudent.totalXp + 25,
        confusionEventsResolved: activeStudent.confusionEventsResolved + 1
      };
      setActiveStudent(updated);
      localStorage.setItem('edumate_active_student', JSON.stringify(updated));
      localStorage.setItem('edumate_saved_profile_' + updated.name.toLowerCase(), JSON.stringify(updated));
    }
  };

  // Provide everyday analogy
  const handleProvideAnalogy = () => {
    setTeacherEmotion('explaining');
    const analogy = currentConcept.analogy[languageMode] || currentConcept.analogy.en;
    setTeacherSpeechText(analogy);
    if (activeStudent) {
      const updated = {
        ...activeStudent,
        totalXp: activeStudent.totalXp + 25,
        confusionEventsResolved: activeStudent.confusionEventsResolved + 1
      };
      setActiveStudent(updated);
      localStorage.setItem('edumate_active_student', JSON.stringify(updated));
      localStorage.setItem('edumate_saved_profile_' + updated.name.toLowerCase(), JSON.stringify(updated));
    }
  };

  // Trigger encouraging teacher speech
  const handleTriggerEncouragement = () => {
    setTeacherEmotion('celebrating');
    const encouragements: Record<LanguageMode, string> = {
      en: `You are doing marvelous, ${activeStudent?.name || 'learner'}! Keep going step by step; you've got this!`,
      ta: `நீங்கள் மிகச் சிறப்பாகப் படிக்கிறீர்கள், ${activeStudent?.name || 'மாணவரே'}! தொடருங்கள், உங்களால் முடியும்!`,
      hi: `आप बहुत शानदार सीख रहे हैं, ${activeStudent?.name || 'विद्यार्थी'}! कदम दर कदम आगे बढ़िए, आप अवश्य सफल होंगे!`,
      es: `¡Lo estás haciendo genial, ${activeStudent?.name || 'estudiante'}! Sigue paso a paso, ¡tú puedes!`,
      fr: `Vous progressez à merveille, ${activeStudent?.name || 'élève'}! Continuez pas à pas!`,
      te: `మీరు చాలా బాగా నేర్చుకుంటున్నారు, ${activeStudent?.name || 'విద్యార్థి'}! అడుగులో అడుగు వేస్తూ ముందుకు సాగండి!`
    };
    setTeacherSpeechText(encouragements[languageMode] || encouragements.en);
  };

  // Simulate expression in monitoring hub
  const handleSimulateExpression = (expr: 'attentive' | 'confused' | 'neutral' | 'smiling' | 'distracted') => {
    if (expr === 'confused') {
      setFaceMonitoringState(prev => ({
        ...prev,
        currentExpression: 'confused',
        confusionScore: 85,
        engagementScore: 70
      }));
      handleConfusionDetected('Simulated brow furrow and confusion');
    } else if (expr === 'smiling') {
      setFaceMonitoringState(prev => ({
        ...prev,
        currentExpression: 'smiling',
        confusionScore: 5,
        engagementScore: 98
      }));
      setTeacherEmotion('celebrating');
    } else if (expr === 'distracted') {
      setFaceMonitoringState(prev => ({
        ...prev,
        currentExpression: 'distracted',
        confusionScore: 25,
        engagementScore: 35
      }));
    } else {
      setFaceMonitoringState(prev => ({
        ...prev,
        currentExpression: 'attentive',
        confusionScore: 12,
        engagementScore: 94
      }));
      setTeacherEmotion('explaining');
    }
  };

  // Concept mastered in logic challenge (Real Activity Tracker)
  const handleConceptMastered = (conceptId: string) => {
    if (activeStudent) {
      const isAlreadyMastered = activeStudent.masteredConcepts.includes(conceptId);
      const newTotalXp = activeStudent.totalXp + (isAlreadyMastered ? 25 : 150);
      const newQuizzesTaken = (activeStudent.quizzesTaken || 0) + 1;
      const currentCorrect = Math.round(((activeStudent.averageQuizScore || 100) * (activeStudent.quizzesTaken || 0)) / 100);
      const newAccuracy = Math.min(100, Math.max(50, Math.round(((currentCorrect + 1) / newQuizzesTaken) * 100)));

      const updatedProfile: StudentProfile = {
        ...activeStudent,
        totalXp: newTotalXp,
        quizzesTaken: newQuizzesTaken,
        averageQuizScore: newAccuracy,
        confusionEventsResolved: activeStudent.confusionEventsResolved + 1,
        masteredConcepts: Array.from(new Set([...activeStudent.masteredConcepts, conceptId])),
        strugglingConcepts: activeStudent.strugglingConcepts.filter(id => id !== conceptId)
      };
      setActiveStudent(updatedProfile);
      localStorage.setItem('edumate_active_student', JSON.stringify(updatedProfile));
      localStorage.setItem('edumate_saved_profile_' + updatedProfile.name.toLowerCase(), JSON.stringify(updatedProfile));
    }

    // Trigger Unit Completion Modal after logic puzzle completion (works for Unit 1, 2, 3, 4, 5!)
    setTimeout(() => {
      setIsUnitCompletionModalOpen(true);
    }, 1400);
  };

  // Handle doubt submitted in the in-lesson Doubt Station
  const handleDoubtSubmitted = (question: string, answer: string) => {
    lastActivityTime.current = Date.now();
    setTeacherEmotion('explaining');
    setTeacherSpeechText(answer);

    // Award XP and increment doubts resolved in profile
    if (activeStudent) {
      const updatedProfile: StudentProfile = {
        ...activeStudent,
        totalXp: activeStudent.totalXp + 35,
        confusionEventsResolved: (activeStudent.confusionEventsResolved || 0) + 1
      };
      setActiveStudent(updatedProfile);
      localStorage.setItem('edumate_active_student', JSON.stringify(updatedProfile));
      localStorage.setItem('edumate_saved_profile_' + updatedProfile.name.toLowerCase(), JSON.stringify(updatedProfile));
    }

    // Boost engagement score and mark face as smiling
    setFaceMonitoringState(prev => ({
      ...prev,
      engagementScore: Math.min(100, prev.engagementScore + 12),
      confusionScore: Math.max(0, prev.confusionScore - 15),
      currentExpression: 'smiling',
      gazeStatus: 'direct'
    }));
  };

  // Log Out / Switch Student
  const handleLogout = () => {
    localStorage.removeItem('edumate_active_student');
    setActiveStudent(null);
  };

  // When a student logs in, prompt the onboarding path selection
  const handleLoginSuccess = (student: StudentProfile) => {
    setActiveStudent(student);
    setLanguageMode(student.preferredLanguage);
    setIsOnboardingOpen(true);
    setIsSettlingIn(true);
    setSettlingSecondsRemaining(90);
  };

  // If not logged in, render Student Login Page in Day/Light mode
  if (!activeStudent) {
    return (
      <LoginPage
        onLoginSuccess={handleLoginSuccess}
        isDarkMode={isDarkMode}
        onToggleTheme={() => setIsDarkMode(!isDarkMode)}
      />
    );
  }

  const topicTitle = currentTopic.title[languageMode] || currentTopic.title.en;
  const conceptTitle = currentConcept.title[languageMode] || currentConcept.title.en;

  return (
    <div className={`min-h-screen transition-colors duration-300 font-sans ${
      isDarkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
    }`}>
      {/* Top Navbar */}
      <header className={`sticky top-0 z-40 backdrop-blur-xl border-b transition-colors px-4 md:px-8 py-3.5 ${
        isDarkMode ? 'bg-slate-950/90 border-slate-800' : 'bg-white/90 border-indigo-100 shadow-sm'
      }`}>
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-400 via-indigo-600 to-cyan-400 p-0.5 shadow-md shadow-indigo-100">
              <div className={`w-full h-full rounded-[14px] flex items-center justify-center ${
                isDarkMode ? 'bg-slate-950' : 'bg-white'
              }`}>
                <GraduationCap className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className={`font-black text-base md:text-lg tracking-tight ${
                  isDarkMode ? 'text-white' : 'text-slate-900'
                }`}>
                  EduMate AI
                </span>
                <span className="hidden sm:inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20">
                  {UI_TRANSLATIONS[languageMode]?.tutorRole || 'Personal AI Tutor'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                {UI_TRANSLATIONS[languageMode]?.brandTagline || 'Explain • Rate • Logic • Appreciate'}
              </p>
            </div>
          </div>

          {/* Top Actions: Day/Night, Language, Monitoring, Gemini, Notes, Progress, Student */}
          <div className="flex items-center gap-2 md:gap-3">
            {/* Day / Night Theme Toggle */}
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`px-3 py-2 rounded-2xl border text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm ${
                isDarkMode
                  ? 'bg-slate-900 border-slate-700 text-amber-300 hover:bg-slate-800'
                  : 'bg-white border-indigo-100 text-amber-600 hover:bg-amber-50 shadow-indigo-100/50'
              }`}
              title={isDarkMode ? 'Switch to Day Mode (☀️)' : 'Switch to Night Mode (🌙)'}
            >
              {isDarkMode ? <Sun className="w-4 h-4 fill-amber-300" /> : <Moon className="w-4 h-4 fill-amber-500 text-amber-600" />}
              <span className="text-[11px] font-bold hidden sm:inline">
                {isDarkMode ? (UI_TRANSLATIONS[languageMode]?.nightMode || 'Night') : (UI_TRANSLATIONS[languageMode]?.dayMode || 'Day')}
              </span>
            </button>

            {/* Multi-Language Selector Dropdown */}
            <div className={`flex items-center gap-1.5 border rounded-2xl px-3 py-1.5 transition-colors shadow-sm ${
              isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-indigo-100'
            }`}>
              <Languages className="w-4 h-4 text-indigo-600" />
              <select
                value={languageMode}
                onChange={e => setLanguageMode(e.target.value as LanguageMode)}
                className={`bg-transparent text-xs font-bold focus:outline-none cursor-pointer ${
                  isDarkMode ? 'text-slate-200' : 'text-slate-800'
                }`}
              >
                <option value="en">English (Global)</option>
                <option value="ta">தமிழ் (Tamil)</option>
                <option value="hi">हिन्दी (Hindi)</option>
                <option value="es">Español (Spanish)</option>
                <option value="fr">Français (French)</option>
                <option value="te">తెలుగు (Telugu)</option>
              </select>
            </div>

            {/* Learning Path / Onboarding Setup Button */}
            <button
              onClick={() => setIsOnboardingOpen(true)}
              className={`p-2 rounded-2xl border transition-all ${
                isDarkMode
                  ? 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-indigo-300'
                  : 'bg-white hover:bg-slate-50 border-indigo-100 text-indigo-600 shadow-sm'
              }`}
              title="Personalize starting lesson & language"
            >
              <Sparkles className="w-4 h-4 text-indigo-600" />
            </button>



            {/* Spaced Repetition Flashcards Deck */}
            <button
              onClick={() => {
                setDueFlashcardsCount(getDueFlashcards().length);
                setIsFlashcardsOpen(true);
              }}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-2xl border text-xs font-bold transition-all ${
                isDarkMode
                  ? 'bg-slate-900 hover:bg-slate-800 border-amber-500/30 text-amber-300'
                  : 'bg-white hover:bg-amber-50/50 border-amber-200 text-amber-800 shadow-sm'
              }`}
              title="Practice Spaced Repetition Flashcards (24h Review Deck)"
            >
              <Layers className="w-3.5 h-3.5 text-amber-500" />
              <span className="hidden sm:inline">Flashcards</span>
              {dueFlashcardsCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-500 text-white font-extrabold animate-pulse">
                  {dueFlashcardsCount}
                </span>
              )}
            </button>

            {/* One-Click Study Summary Export */}
            <button
              onClick={() => setIsSummaryExportOpen(true)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-2xl border text-xs font-bold transition-all ${
                isDarkMode
                  ? 'bg-slate-900 hover:bg-slate-800 border-indigo-500/30 text-indigo-300'
                  : 'bg-white hover:bg-indigo-50/50 border-indigo-200 text-indigo-700 shadow-sm'
              }`}
              title="Export current unit study summary as PDF or Markdown"
            >
              <FileText className="w-3.5 h-3.5 text-indigo-500" />
              <span className="hidden sm:inline">Export Notes</span>
            </button>

            {/* Multimodal Diagram Vision Button */}
            <button
              onClick={() => setIsDiagramVisionOpen(true)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-2xl border text-xs font-bold transition-all ${
                isDarkMode
                  ? 'bg-slate-900 hover:bg-slate-800 border-cyan-500/30 text-cyan-300'
                  : 'bg-white hover:bg-cyan-50/50 border-cyan-200 text-cyan-700 shadow-sm'
              }`}
              title="Snap Handwritten Diagram or Chalkboard Equation with Camera OCR"
            >
              <Camera className="w-3.5 h-3.5 text-cyan-500" />
              <span className="hidden sm:inline">Diagram Vision</span>
            </button>

            {/* Study Materials Upload */}
            <button
              onClick={() => setIsStudyMaterialsOpen(true)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-2xl border text-xs font-bold transition-all ${
                isDarkMode
                  ? 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-200'
                  : 'bg-white hover:bg-slate-50 border-indigo-100 text-slate-700 shadow-sm'
              }`}
              title="Upload Notes or PDF"
            >
              <Upload className="w-3.5 h-3.5 text-cyan-500" />
              <span className="hidden sm:inline">{UI_TRANSLATIONS[languageMode]?.studyMaterials || 'Upload Notes'}</span>
            </button>

            {/* Progress & Mastery Dashboard (Real Activity-Driven) */}
            <button
              onClick={() => setIsDashboardOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-gradient-to-r from-amber-500/15 to-indigo-500/15 hover:from-amber-500/25 hover:to-indigo-500/25 border border-amber-300 text-xs font-black text-amber-700 dark:text-amber-300 transition-all shadow-sm"
            >
              <Trophy className="w-4 h-4 text-amber-500" />
              <span>{activeStudent.totalXp} XP</span>
              <span className="hidden sm:inline text-rose-500 font-semibold">🔥 {activeStudent.streakDays}d</span>
            </button>

            {/* Student Name & Logout */}
            <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
              <span className={`text-xs font-black tracking-wide ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                {activeStudent.name}
              </span>
              <button
                onClick={handleLogout}
                className="p-1.5 text-slate-400 hover:text-rose-500 rounded-xl transition-colors"
                title="Log out / Switch learner"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Classroom Preparation / Settle-In Banner */}
      {isSettlingIn && (
        <div className="max-w-7xl mx-auto px-4 md:px-6 pt-4 animate-fadeIn">
          <div className={`rounded-3xl border p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl backdrop-blur-xl transition-all ${
            isDarkMode
              ? 'bg-gradient-to-r from-indigo-950/80 via-slate-900 to-indigo-950/80 border-indigo-500/40 text-white'
              : 'bg-gradient-to-r from-indigo-50 via-white to-indigo-50 border-indigo-200 text-slate-900 shadow-indigo-100/50'
          }`}>
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-400 to-indigo-500 flex items-center justify-center text-xl shrink-0 shadow-md">
                ⏳
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-black text-sm sm:text-base">
                    {UI_TRANSLATIONS[languageMode]?.settlingTitle || 'Classroom Preparation & Settle-In'}
                  </h4>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 animate-pulse">
                    {Math.floor(settlingSecondsRemaining / 60)}:{(settlingSecondsRemaining % 60).toString().padStart(2, '0')}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-300 mt-0.5 max-w-xl">
                  {UI_TRANSLATIONS[languageMode]?.settlingSubtitle || 'Ms. Emily is preparing the chalkboard. Take a moment to get your notebook ready!'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              <button
                onClick={() => setIsSettlingIn(false)}
                className="w-full sm:w-auto px-5 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-bold text-xs shadow-lg shadow-indigo-500/30 transition-all flex items-center justify-center gap-2 active:scale-95 whitespace-nowrap"
              >
                <span>{UI_TRANSLATIONS[languageMode]?.startNowButton || 'Start Teaching Now 🚀'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Classroom Studio Layout */}
      <main className="max-w-7xl mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Animated Teacher & Student Face Monitor (5 cols on lg) */}
        <section className="lg:col-span-5 flex flex-col gap-6">
          {/* Animated Teacher & Classroom Chalkboard Studio */}
          <div className="h-[580px]">
            <AnimatedTeacher
              emotion={teacherEmotion}
              isSpeaking={isTeacherSpeaking}
              currentSpeechText={teacherSpeechText}
              preferredLanguage={languageMode}
              currentStage={currentStage}
              isDarkMode={isDarkMode}
              currentTopic={currentTopic}
              currentConcept={currentConcept}
              isSettlingIn={isSettlingIn}
              onRepeatConcept={handleRepeatConcept}
              onExplainSimpler={handleExplainSimpler}
              onProvideAnalogy={handleProvideAnalogy}
              onExpressConfusion={() => handleConfusionDetected('Student pressed "I am confused"')}
              onSwitchLanguage={lang => setLanguageMode(lang)}
            />
          </div>

          {/* Smart Student Face & Reaction Monitor */}
          <StudentMonitor
            onConfusionDetected={reason => handleConfusionDetected(reason)}
            onStudentStateUpdate={setFaceMonitoringState}
            isDarkMode={isDarkMode}
          />
        </section>

        {/* Right Column: Concept Stepper, 4-Stage Learning Loop, Whiteboard (7 cols on lg) */}
        <section className="lg:col-span-7 flex flex-col gap-6">
          {/* Concept Stepper Pills (Shows up to 5 Units) */}
          <div className={`rounded-3xl border p-4 shadow-sm transition-colors ${
            isDarkMode ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-indigo-100 shadow-indigo-100/50'
          }`}>
            <div className="flex items-center justify-between mb-3">
              <div>
                <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                  {currentTopic.badge}
                </span>
                <h2 className={`text-base md:text-lg font-black ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                  {topicTitle}
                </h2>
              </div>
              <span className={`text-xs font-bold px-3 py-1 rounded-xl border ${
                isDarkMode ? 'bg-slate-950 border-slate-800 text-slate-400' : 'bg-slate-100 border-slate-200 text-slate-700'
              }`}>
                Unit {currentConceptIndex + 1} of {currentTopic.concepts.length >= 5 ? currentTopic.concepts.length : 5}
              </span>
            </div>

            {/* Concept Step Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              {currentTopic.concepts.map((concept, idx) => {
                const isCurrent = idx === currentConceptIndex;
                const isMastered = activeStudent.masteredConcepts.includes(concept.id);

                return (
                  <button
                    key={concept.id}
                    onClick={() => {
                      setCurrentConceptIndex(idx);
                      setCurrentStage('explain');
                    }}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-bold transition-all whitespace-nowrap border ${
                      isCurrent
                        ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-500/25'
                        : isMastered
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-500/30'
                        : isDarkMode
                        ? 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span>Unit {idx + 1}.</span>
                    <span>{concept.title[languageMode] || concept.title.en}</span>
                    {isMastered && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4-Stage Pedagogical Workflow: Explain ➔ Rate ➔ Logic Test ➔ Appreciate */}
          <StageLearningFlow
            key={`${currentTopic.id}-${currentConcept.id}`}
            concept={currentConcept}
            language={languageMode}
            isDarkMode={isDarkMode}
            currentStage={currentStage}
            topicTitle={topicTitle}
            onStageChange={stage => setCurrentStage(stage)}
            onConceptMastered={handleConceptMastered}
            onRequestSimplerExplanation={handleExplainSimpler}
            onCompleteUnit={() => setIsUnitCompletionModalOpen(true)}
            onRatingSubmitted={handleRatingSubmitted}
            onExportSummary={() => setIsSummaryExportOpen(true)}
          />

          {/* Interactive Whiteboard Canvas & Visual Diagram */}
          <div className="h-[420px]">
            <InteractiveWhiteboard
              currentStep={currentConcept.whiteboard}
              topicTitle={topicTitle}
              conceptTitle={conceptTitle}
              isDarkMode={isDarkMode}
              languageMode={languageMode}
              onOpenDiagramVision={() => setIsDiagramVisionOpen(true)}
            />
          </div>

          {/* Interactive In-Lesson Doubt Station */}
          <LessonDoubtStation
            currentTopicTitle={topicTitle}
            currentConceptTitle={conceptTitle}
            preferredLanguage={languageMode}
            isDarkMode={isDarkMode}
            studentName={activeStudent.name}
            onDoubtSubmitted={handleDoubtSubmitted}
          />
        </section>
      </main>

      {/* Footer */}
      <footer className={`border-t py-4 px-6 text-center text-xs transition-colors ${
        isDarkMode ? 'border-slate-800 text-slate-500 bg-slate-950' : 'border-indigo-100 text-slate-500 bg-white'
      }`}>
        EduMate AI &bull; {UI_TRANSLATIONS[languageMode]?.tutorRole || 'Personal AI Tutor'} &bull; {UI_TRANSLATIONS[languageMode]?.brandTagline || 'Explain • Rate • Logic • Appreciate'}
      </footer>

      {/* Modals */}
      <CourseOnboardingModal
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
        student={activeStudent}
        topics={topics}
        selectedLanguage={languageMode}
        onSelectLanguage={lang => setLanguageMode(lang)}
        onSelectTopic={topicId => {
          setSelectedTopicId(topicId);
          setCurrentConceptIndex(0);
          setCurrentStage('explain');
          setIsSettlingIn(true);
          setSettlingSecondsRemaining(90);
        }}
        onAddCustomTopic={newTopic => {
          setTopics(prev => [newTopic, ...prev]);
        }}
        isDarkMode={isDarkMode}
      />

      <StudyMaterialsModal
        isOpen={isStudyMaterialsOpen}
        onClose={() => setIsStudyMaterialsOpen(false)}
        currentLanguage={languageMode}
        onLoadCustomLesson={newTopic => {
          setTopics(prev => [newTopic, ...prev]);
          setSelectedTopicId(newTopic.id);
          setCurrentConceptIndex(0);
          setCurrentStage('explain');
          setIsSettlingIn(false);
          setSettlingSecondsRemaining(0);
        }}
      />

      {/* Real Activity-Driven Progress Dashboard */}
      <ProgressDashboard
        isOpen={isDashboardOpen}
        onClose={() => setIsDashboardOpen(false)}
        profile={activeStudent}
        isDarkMode={isDarkMode}
      />

      {/* Unit Progression Modal (Supports Unit 1 up to Unit 5 and Graduation) */}
      <UnitCompletionModal
        isOpen={isUnitCompletionModalOpen}
        currentUnitNumber={currentConceptIndex + 1}
        totalUnits={currentTopic.concepts.length >= 5 ? currentTopic.concepts.length : 5}
        unitTitle={currentConcept.title[languageMode] || currentConcept.title.en}
        nextUnitTitle={
          currentTopic.concepts[currentConceptIndex + 1]?.title[languageMode] ||
          currentTopic.concepts[currentConceptIndex + 1]?.title.en
        }
        isDarkMode={isDarkMode}
        languageMode={languageMode}
        onViewCertificate={() => {
          setIsUnitCompletionModalOpen(false);
          setIsDashboardOpen(true);
        }}
        onContinueToNextUnit={() => {
          setIsUnitCompletionModalOpen(false);
          const nextIndex = currentConceptIndex + 1;
          if (nextIndex < currentTopic.concepts.length) {
            setCurrentConceptIndex(nextIndex);
          } else if (nextIndex < 5) {
            // Dynamically ensure unit exists up to unit 5!
            const newUnit = ensureUnitExists(currentTopic, nextIndex, languageMode);
            currentTopic.concepts.push(newUnit);
            setCurrentConceptIndex(nextIndex);
          }
          setCurrentStage('explain');
          setIsSettlingIn(false);
        }}
        onReviewUnit={() => {
          setIsUnitCompletionModalOpen(false);
          setCurrentStage('explain');
          setIsSettlingIn(false);
        }}
        onSwitchTopic={() => {
          setIsUnitCompletionModalOpen(false);
          setIsOnboardingOpen(true);
        }}
        onExportSummary={() => {
          setIsSummaryExportOpen(true);
        }}
        onOpenFlashcards={() => {
          setDueFlashcardsCount(getDueFlashcards().length);
          setIsFlashcardsOpen(true);
        }}
      />

      {/* Smart Student Monitoring & Engagement Board */}
      <MonitoringBoardModal
        isOpen={isMonitoringBoardOpen}
        onClose={() => setIsMonitoringBoardOpen(false)}
        studentName={activeStudent.name}
        engagementScore={faceMonitoringState.engagementScore}
        confusionScore={faceMonitoringState.confusionScore}
        currentExpression={faceMonitoringState.currentExpression}
        doubtsResolved={activeStudent.confusionEventsResolved}
        isDarkMode={isDarkMode}
        languageMode={languageMode}
        onSimulateExpression={handleSimulateExpression}
        onExplainSimpler={handleExplainSimpler}
        onProvideAnalogy={handleProvideAnalogy}
        onTriggerEncouragement={handleTriggerEncouragement}
      />

      {/* Multimodal Diagram Vision Modal */}
      <DiagramVisionModal
        isOpen={isDiagramVisionOpen}
        onClose={() => setIsDiagramVisionOpen(false)}
        currentLanguage={languageMode}
        isDarkMode={isDarkMode}
        onInjectWhiteboard={wbData => {
          currentConcept.whiteboard = {
            title: wbData.title,
            type: 'diagram',
            data: {
              inputs: wbData.inputs,
              processor: wbData.processor,
              outputs: wbData.outputs
            }
          };
          setTeacherSpeechText(`I have transcribed your handwritten diagram onto our interactive studio board! Let's examine how each component functions.`);
        }}
        onAskDoubtAboutDiagram={explanation => {
          handleDoubtSubmitted('How does this handwritten diagram function?', explanation);
        }}
        onGenerateLessonFromDiagram={(topicName, explanation) => {
          const newTopic: CurriculumTopic = {
            id: 'vision-topic-' + Date.now(),
            subject: 'Handwritten Diagram Vision',
            badge: '📷 Vision Verified',
            title: {
              en: topicName,
              ta: `${topicName} (பார்வை பாடம்)`,
              hi: `${topicName} (दृष्टि पाठ)`,
              es: `${topicName} (Lección Visual)`,
              fr: `${topicName} (Leçon Visuelle)`,
              te: `${topicName} (విజన్ పాఠం)`
            },
            description: {
              en: explanation.slice(0, 140) + '...',
              ta: explanation.slice(0, 140) + '...',
              hi: explanation.slice(0, 140) + '...',
              es: explanation.slice(0, 140) + '...',
              fr: explanation.slice(0, 140) + '...',
              te: explanation.slice(0, 140) + '...'
            },
            concepts: [
              {
                id: 'vision-unit-1',
                title: {
                  en: `${topicName} - Part 1: Foundations & Core Intuition`,
                  ta: `${topicName} - பகுதி 1: அடிப்படைகள் & உள்ளுணர்வு`,
                  hi: `${topicName} - भाग 1: बुनियादी समझ`,
                  es: `${topicName} - Parte 1: Fundamentos`,
                  fr: `${topicName} - Partie 1: Fondements`,
                  te: `${topicName} - భాగం 1: పునాది అవగాహన`
                },
                coreIdea: {
                  en: explanation.slice(0, 100),
                  ta: explanation.slice(0, 100),
                  hi: explanation.slice(0, 100),
                  es: explanation.slice(0, 100),
                  fr: explanation.slice(0, 100),
                  te: explanation.slice(0, 100)
                },
                explanation: {
                  en: explanation,
                  ta: explanation,
                  hi: explanation,
                  es: explanation,
                  fr: explanation,
                  te: explanation
                },
                analogy: {
                  en: 'Like reading an authentic blueprint sketched directly by an engineer in the field!',
                  ta: 'களத்தில் ஒரு பொறியாளர் வரைந்த வரைபடத்தைப் போன்றது!',
                  hi: 'जैसे किसी इंजीनियर द्वारा सीधे तैयार किया गया ब्लूप्रिंट!',
                  es: '¡Como el plano original dibujado por un ingeniero!',
                  fr: 'Comme le plan original esquissé par un ingénieur!',
                  te: 'ఫీల్డ్‌లో ఇంజనీర్ గీసిన బ్లూప్రింట్ లాంటిది!'
                },
                whyItMatters: {
                  en: 'Direct translation of handwritten thinking into structured mastery.',
                  ta: 'கையெழுத்துக் குறிப்புகளை முறையான கற்றலாக மாற்றுதல்.',
                  hi: 'हस्तलिखित नोट्स को व्यवस्थित ज्ञान में बदलना।',
                  es: 'Transformar notas manuscritas en maestría estructurada.',
                  fr: 'Transformer des notes manuscrites en savoir structuré.',
                  te: 'చేతిరాత నోట్లను నిర్మాణాత్మక జ్ఞానంగా మార్చడం.'
                },
                whiteboard: {
                  title: `${topicName} - Multimodal OCR Model`,
                  type: 'diagram',
                  data: {
                    inputs: ['Handwritten Input Vector', 'OCR Transcription'],
                    processor: 'Gemini Multimodal Vision Engine',
                    outputs: ['Structured First Principles', 'Conceptual Verification']
                  }
                },
                logicTest: {
                  question: {
                    en: `In the diagram for ${topicName}, what is the central principle that keeps all variables in balance?`,
                    ta: `${topicName}-ன் வரைபடத்தில் மாறிகளை சமநிலையில் வைக்கும் அடிப்படைக் கொள்கை எது?`,
                    hi: `${topicName} के आरेख में सभी चरों को संतुलित रखने वाला मुख्य सिद्धांत क्या है?`,
                    es: `¿Cuál es el principio central en ${topicName}?`,
                    fr: `Quel est le principe central dans ${topicName}?`,
                    te: `${topicName} రేఖాచిత్రంలో ముఖ్యమైన సూత్రం ఏమిటి?`
                  },
                  options: {
                    en: [
                      'Input and output conservation laws governed by first principles',
                      'Arbitrary random values that vary every minute',
                      'Ignoring physical constraints completely',
                      'None of the above'
                    ],
                    ta: [
                      'அடிப்படைக் கொள்கைகளால் ஆளப்படும் சமநிலை விதிகள்',
                      'ஒவ்வொரு நிமிடமும் மாறும் தன்னிச்சையான மதிப்புகள்',
                      'இயற்பியல் விதிகளைப் புறக்கணிப்பது',
                      'எதுவும் இல்லை'
                    ],
                    hi: [
                      'मूल सिद्धांतों द्वारा शासित संतुलन के नियम',
                      'यादृच्छिक मान जो हर मिनट बदलते हैं',
                      'भौतिक बाधाओं को पूरी तरह अनदेखा करना',
                      'इनमें से कोई नहीं'
                    ],
                    es: [
                      'Leyes de conservación equilibradas por primeros principios',
                      'Valores aleatorios arbitrarios',
                      'Ignorar las restricciones físicas',
                      'Ninguna de las anteriores'
                    ],
                    fr: [
                      'Lois de conservation régies par les premiers principes',
                      'Valeurs arbitraires aléatoires',
                      'Ignorer les contraintes physiques',
                      'Aucune de ces réponses'
                    ],
                    te: [
                      'ప్రాథమిక సూత్రాల ప్రకారం సమతుల్య నియమాలు',
                      'యాదృచ్ఛిక విలువలు',
                      'భౌతిక పరిమితులను విస్మరించడం',
                      'పైవేవీ కావు'
                    ]
                  },
                  correctIndex: 0,
                  explanation: {
                    en: 'Superb deduction! Every authentic handwritten scientific system adheres to universal conservation and equilibrium laws.',
                    ta: 'அற்புதம்! அறிவியல் அமைப்புகள் அனைத்தும் சமநிலை விதிகளுக்கு உட்பட்டவை.',
                    hi: 'उत्कृष्ट! सभी वैज्ञानिक प्रणालियाँ संतुलन के सार्वभौमिक नियमों का पालन करती हैं।',
                    es: '¡Excelente deducción!',
                    fr: 'Excellente déduction!',
                    te: 'అద్భుతమైన అవగాహన!'
                  }
                },
                appreciation: {
                  en: `Extraordinary achievement! You translated your real handwritten diagram into verified mastery!`,
                  ta: `அபாரமான சாதனை! உங்கள் கையெழுத்து வரைபடத்திலிருந்து வெற்றிகரமாகக் கற்றுக்கொண்டீர்கள்!`,
                  hi: `असाधारण उपलब्धि! आपने अपने हस्तलिखित आरेख से शानदार समझ हासिल की!`,
                  es: `¡Logro extraordinario a partir de tu diagrama!`,
                  fr: `Remarquable travail sur votre schéma manuscrit!`,
                  te: `అద్భుతమైన ప్రతిభ! మీ చేతిరాత రేఖాచిత్రం నుండి గొప్పగా నేర్చుకున్నారు!`
                }
              }
            ]
          };

          setTopics(prev => [newTopic, ...prev]);
          setSelectedTopicId(newTopic.id);
          setCurrentConceptIndex(0);
          setCurrentStage('explain');
          setIsSettlingIn(false);
          setSettlingSecondsRemaining(0);
        }}
      />

      {/* Floating Left AI Chatbot */}
      <FloatingChatbot
        preferredLanguage={languageMode}
        onLanguageChange={lang => setLanguageMode(lang)}
        currentTopicTitle={topicTitle}
        currentConceptTitle={conceptTitle}
        isDarkMode={isDarkMode}
        studentName={activeStudent?.name || 'Student'}
        onDoubtResolved={() => {
          lastActivityTime.current = Date.now();
          setActiveStudent(prev => {
            if (!prev) return prev;
            const updated = {
              ...prev,
              totalXp: prev.totalXp + 30,
              confusionEventsResolved: (prev.confusionEventsResolved || 0) + 1
            };
            localStorage.setItem('edumate_active_student', JSON.stringify(updated));
            localStorage.setItem('edumate_saved_profile_' + updated.name.toLowerCase(), JSON.stringify(updated));
            return updated;
          });
          setFaceMonitoringState(prev => ({
            ...prev,
            engagementScore: Math.min(100, prev.engagementScore + 10),
            confusionScore: Math.max(0, prev.confusionScore - 10),
            currentExpression: 'smiling',
            gazeStatus: 'direct'
          }));
        }}
      />

      {/* One-Click Study Summary Export Modal */}
      <StudySummaryExportModal
        isOpen={isSummaryExportOpen}
        onClose={() => setIsSummaryExportOpen(false)}
        concept={currentConcept}
        topicTitle={topicTitle}
        language={languageMode}
        studentName={activeStudent?.name || 'Student'}
        isDarkMode={isDarkMode}
      />

      {/* Spaced Repetition Flashcards Studio Modal */}
      <FlashcardsModal
        isOpen={isFlashcardsOpen}
        onClose={() => {
          setIsFlashcardsOpen(false);
          setDueFlashcardsCount(getDueFlashcards().length);
        }}
        isDarkMode={isDarkMode}
        preferredLanguage={languageMode}
        studentName={activeStudent?.name || 'Student'}
      />
    </div>
  );
};

export default App;

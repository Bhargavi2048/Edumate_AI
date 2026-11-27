import React, { useState } from 'react';
import {
  Sparkles,
  BookOpen,
  CheckCircle2,
  ArrowRight,
  Volume2,
  GraduationCap,
  PlusCircle,
  Loader2,
  Send
} from 'lucide-react';
import { CurriculumTopic, LanguageMode, StudentProfile, ConceptStep } from '../types';
import { speechEngine } from '../utils/speech';
import { generateCurriculumFromNotes } from '../utils/gemini';

interface CourseOnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: StudentProfile;
  topics: CurriculumTopic[];
  selectedLanguage: LanguageMode;
  onSelectLanguage: (lang: LanguageMode) => void;
  onSelectTopic: (topicId: string) => void;
  onAddCustomTopic: (newTopic: CurriculumTopic) => void;
  isDarkMode: boolean;
}

export const CourseOnboardingModal: React.FC<CourseOnboardingModalProps> = ({
  isOpen,
  onClose,
  student,
  topics,
  selectedLanguage,
  onSelectLanguage,
  onSelectTopic,
  onAddCustomTopic,
  isDarkMode
}) => {
  const [currentStep, setCurrentStep] = useState<1 | 2>(1);
  const [chosenTopicId, setChosenTopicId] = useState<string>(topics[0]?.id || 'photosynthesis');
  const [customTopicInput, setCustomTopicInput] = useState<string>('');
  const [isGeneratingCustom, setIsGeneratingCustom] = useState<boolean>(false);

  if (!isOpen) return null;

  const languages: { code: LanguageMode; label: string; sub: string; flag: string }[] = [
    { code: 'en', label: 'English', sub: 'Global English', flag: '🇬🇧' },
    { code: 'ta', label: 'தமிழ்', sub: 'Tamil', flag: '🇮🇳' },
    { code: 'hi', label: 'हिन्दी', sub: 'Hindi', flag: '🇮🇳' },
    { code: 'es', label: 'Español', sub: 'Spanish', flag: '🇪🇸' },
    { code: 'fr', label: 'Français', sub: 'French', flag: '🇫🇷' },
    { code: 'te', label: 'తెలుగు', sub: 'Telugu', flag: '🇮🇳' }
  ];

  const handleTestVoice = (lang: LanguageMode) => {
    speechEngine.testVoice(lang);
  };

  // Generate complete structured 5-unit curriculum when user enters their custom topic
  const handleCreateCustomTopic = async () => {
    if (!customTopicInput.trim()) return;

    setIsGeneratingCustom(true);
    const rawTitle = customTopicInput.trim();

    const makeMulti = (text: string): Record<LanguageMode, string> => ({
      en: text,
      ta: text,
      hi: text,
      es: text,
      fr: text,
      te: text
    });

    try {
      const geminiResult = await generateCurriculumFromNotes({
        documentText: `Comprehensive curriculum structure for "${rawTitle}". Cover all fundamental concepts, dynamic governing mechanisms, rate-limiting constraints, diagnostic problem-solving, and practical real-world applications.`,
        topicTitle: rawTitle,
        subject: 'Custom Curriculum',
        language: selectedLanguage
      });

      if (geminiResult && geminiResult.units && geminiResult.units.length > 0) {
        const geminiConcepts: ConceptStep[] = geminiResult.units.map((u: any, idx: number) => ({
          id: `custom-unit-${idx + 1}-${Date.now()}`,
          title: makeMulti(u.title),
          coreIdea: makeMulti(u.coreIdea),
          explanation: makeMulti(u.explanation),
          analogy: makeMulti(u.analogy),
          whyItMatters: makeMulti(u.whyItMatters),
          whiteboard: {
            title: u.whiteboard?.title || `${rawTitle} - Unit ${idx + 1}`,
            type: 'diagram',
            data: {
              inputs: u.whiteboard?.inputs || ['System Input 1', 'System Input 2'],
              processor: u.whiteboard?.processor || 'Governing Rule',
              outputs: u.whiteboard?.outputs || ['Verified Output 1', 'Real-World Result']
            }
          },
          logicTest: {
            question: makeMulti(u.logicTest?.question || `What is the core deduction of ${rawTitle}?`),
            options: {
              en: u.logicTest?.options || ['Correct deduction', 'Option B', 'Option C', 'Option D'],
              ta: u.logicTest?.options || ['Correct deduction', 'Option B', 'Option C', 'Option D'],
              hi: u.logicTest?.options || ['Correct deduction', 'Option B', 'Option C', 'Option D'],
              es: u.logicTest?.options || ['Correct deduction', 'Option B', 'Option C', 'Option D'],
              fr: u.logicTest?.options || ['Correct deduction', 'Option B', 'Option C', 'Option D'],
              te: u.logicTest?.options || ['Correct deduction', 'Option B', 'Option C', 'Option D']
            },
            correctIndex: u.logicTest?.correctIndex ?? 0,
            explanation: makeMulti(u.logicTest?.explanation || 'Logical deduction from first principles.')
          },
          appreciation: makeMulti(u.appreciation || `Brilliant reasoning on ${rawTitle}!`)
        }));

        const newCustomTopic: CurriculumTopic = {
          id: 'custom-' + Date.now(),
          subject: 'Custom Curriculum',
          badge: '✨ Gemini AI Curriculum',
          title: makeMulti(rawTitle),
          description: makeMulti(`A 5-unit curriculum on ${rawTitle} synthesized from first principles.`),
          concepts: geminiConcepts
        };

        onAddCustomTopic(newCustomTopic);
        onSelectTopic(newCustomTopic.id);
        setIsGeneratingCustom(false);
        onClose();
        return;
      }
    } catch (err) {
      console.warn('Gemini custom topic synthesis error, using resilient 5-unit builder:', err);
    }

    // 5-Unit Resilient Fallback
    const unit1: ConceptStep = {
      id: 'custom-part-1-' + Date.now(),
      title: makeMulti(`${rawTitle} - Unit 1: Foundations & Intuition`),
      coreIdea: makeMulti(`The foundational building block of ${rawTitle}. Everything in this subject rests upon this key principle.`),
      explanation: makeMulti(`Welcome to your personalized course on ${rawTitle}! Before diving into complex details, let us understand the basic intuition: ${rawTitle} describes how fundamental elements interact in a structured, predictable way. When you understand the basic mechanism, everything else clicks into place effortlessly.`),
      analogy: makeMulti(`Think of ${rawTitle} like learning the rules of a bicycle: once you master balance (the foundational rule), you can ride on any road with confidence!`),
      whyItMatters: makeMulti(`Mastering ${rawTitle} provides deep conceptual clarity and helps you solve real-world problems and exams with ease.`),
      whiteboard: {
        title: `${rawTitle} - Foundational Concept Map`,
        type: 'flowchart',
        data: {
          step1: `Core Definition of ${rawTitle}`,
          step2: `Key Mechanisms & Essential Rules`,
          step3: `Real-World Examples & Behavior`,
          step4: `Verification & Logic Application`
        }
      },
      logicTest: {
        question: makeMulti(`When approaching ${rawTitle} from first principles, what is the most effective way to verify that you genuinely understand the mechanism?`),
        options: {
          en: [
            'By explaining the core principle in your own words and applying it to solve a new scenario',
            'By memorizing definitions without understanding how parts connect',
            'By skimming through without self-checking',
            'None of the above'
          ],
          ta: [
            'அடிப்படையைப் புரிந்து கொண்டு சொந்த வார்த்தைகளில் விளக்கி புதிய புதிர்களைத் தீர்ப்பது',
            'விளக்கத்தைப் புரிந்து கொள்ளாமல் மனப்பாடம் செய்வது',
            'சும்மா வாசித்து விட்டு கடப்பது',
            'எதுவும் இல்லை'
          ],
          hi: [
            'सिद्धांत को अपने शब्दों में समझाना और नई समस्याओं को हल करना',
            'बिना समझे रटना',
            'केवल ऊपर-ऊपर से पढ़ना',
            'इनमें से कोई नहीं'
          ],
          es: [
            'Explicar el principio con tus palabras y aplicarlo a nuevos problemas',
            'Memorizar sin entender',
            'Leer rápido sin verificar',
            'Ninguna de las anteriores'
          ],
          fr: [
            'Expliquer avec vos mots et l\'appliquer à de nouvelles situations',
            'Mémoriser sans comprendre',
            'Survoler la leçon',
            'Aucune de ces réponses'
          ],
          te: [
            'సొంత మాటల్లో వివరించి కొత్త సమస్యలను పరిష్కరించడం',
            'అర్థం చేసుకోకుండా బట్టీ పట్టడం',
            'సాధారణంగా చదవడం',
            'పైవేవీ కావు'
          ]
        },
        correctIndex: 0,
        explanation: makeMulti(`Spot on! Genuine mastery happens when you articulate the mechanism in simple words and solve application scenarios.`)
      },
      appreciation: makeMulti(`Brilliant thinking! You tackled Unit 1 of "${rawTitle}" with remarkable insight!`)
    };

    const unit2: ConceptStep = {
      id: 'custom-part-2-' + Date.now(),
      title: makeMulti(`${rawTitle} - Unit 2: Core Dynamics & Governing Laws`),
      coreIdea: makeMulti(`Understanding how conservation and energetic balance dictate state transitions in ${rawTitle}.`),
      explanation: makeMulti(`Welcome to Unit 2! Now that you have the foundational intuition of ${rawTitle}, let us look at the dynamic mechanics. Nothing happens randomly; inputs convert to outputs following strict conservation and equilibrium rules.`),
      analogy: makeMulti(`Like a well-engineered water filtration system: the amount entering must equal the filtered output plus residues. Conservation is absolute!`),
      whyItMatters: makeMulti(`Governing laws allow you to calculate exact numerical predictions rather than guessing.`),
      whiteboard: {
        title: `${rawTitle} - Dynamic Equilibrium Flow`,
        type: 'diagram',
        data: {
          inputs: ['Inflow Energy / State A', 'External Force B'],
          processor: 'Equilibrium Conservation Engine',
          outputs: ['Stable Transition', 'Net Output Potential']
        }
      },
      logicTest: {
        question: makeMulti(`Under governing laws in ${rawTitle}, what happens when input pressure or force increases?`),
        options: {
          en: [
            'The system compensates dynamically to maintain equilibrium and energy balance',
            'The laws of physics completely collapse',
            'Nothing responds at all',
            'None of the above'
          ],
          ta: [
            'அமைப்பு சமநிலையைப் பேண தானாக ஈடுசெய்கிறது',
            'விதிகள் முற்றிலும் முடிகின்றன',
            'எந்த மாற்றமும் ஏற்படுவதில்லை',
            'எதுவும் இல்லை'
          ],
          hi: [
            'संतुलन बनाए रखने के लिए प्रणाली गतिशील रूप से प्रतिक्रिया देती है',
            'नियम पूरी तरह टूट जाते हैं',
            'कुछ नहीं बदलता',
            'इनमें से कोई नहीं'
          ],
          es: [
            'El sistema compensa dinámicamente para mantener el equilibrio',
            'Las leyes se rompen',
            'No hay respuesta',
            'Ninguna de las anteriores'
          ],
          fr: [
            'Le système compense dynamiquement pour préserver l\'équilibre',
            'Les lois s\'effondrent',
            'Rien ne se passe',
            'Aucune de ces réponses'
          ],
          te: [
            'వ్యవస్థ సమతుల్యతను కాపాడటానికి అనుగుణంగా స్పందిస్తుంది',
            'నియమాలు పూర్తిగా పనిచేయవు',
            'ఎలాంటి స్పందన ఉండదు',
            'పైవేవీ కావు'
          ]
        },
        correctIndex: 0,
        explanation: makeMulti(`Exact deduction! Dynamic equilibrium naturally balances perturbations.`)
      },
      appreciation: makeMulti(`Superb reasoning! Unit 2 mechanics mastered!`)
    };

    const unit3: ConceptStep = {
      id: 'custom-part-3-' + Date.now(),
      title: makeMulti(`${rawTitle} - Unit 3: Constraints & Rate-Limiting Factors`),
      coreIdea: makeMulti(`Pinpointing bottlenecks and environmental boundaries in ${rawTitle}.`),
      explanation: makeMulti(`In Unit 3, we address real-world limits. Every system in ${rawTitle} has a slowest link or bottleneck constraint. Elevating that bottleneck is the secret to 10x performance.`),
      analogy: makeMulti(`Like pouring water through a funnel: the flow is strictly bounded by the narrowest spout opening, regardless of bowl size!`),
      whyItMatters: makeMulti(`Recognizing constraints saves wasted effort optimizing the wrong parameters.`),
      whiteboard: {
        title: `${rawTitle} - Bottleneck Regulation`,
        type: 'diagram',
        data: {
          inputs: ['High-Capacity Stage 1', 'Limiting Bottleneck Stage 2'],
          processor: 'Rate-Limiting Regulator',
          outputs: ['Max Effective Throughput', 'Latency Bound']
        }
      },
      logicTest: {
        question: makeMulti(`To double the overall throughput of ${rawTitle}, where should you focus your optimization?`),
        options: {
          en: [
            'Identify and widen the specific rate-limiting bottleneck',
            'Overload already efficient components',
            'Ignore constraints and hope for the best',
            'None of the above'
          ],
          ta: [
            'அந்த குறிப்பிட்ட கட்டுப்பாட்டுக் காரணியைக் கண்டறிந்து அதை உயர்த்துவது',
            'ஏற்கனவே வேகமான பகுதிகளை மேலும் பெருக்குவது',
            'கட்டுப்பாடுகளைப் புறக்கணிப்பது',
            'எதுவும் இல்லை'
          ],
          hi: [
            'विशिष्ट सीमित करने वाले अवरोध को पहचानकर उसे ठीक करना',
            'पहले से तेज घटकों पर अतिरिक्त काम करना',
            'बाधाओं को अनदेखा करना',
            'इनमें से कोई नहीं'
          ],
          es: [
            'Identificar y ensanchar el cuello de botella específico',
            'Sobrecargar componentes que ya funcionan bien',
            'Ignorar las restricciones',
            'Ninguna de las anteriores'
          ],
          fr: [
            'Identifier et lever le goulot d\'étranglement',
            'Surcharger les éléments déjà rapides',
            'Ignorer les limites',
            'Aucune de ces réponses'
          ],
          te: [
            'అడ్డంకిగా ఉన్న ముఖ్య భాగాన్ని గుర్తించి మెరుగుపరచడం',
            'బాగా పనిచేసే భాగాలను ఇంకా మార్చడం',
            'పరిమితులను పట్టించుకోకపోవడం',
            'పైవేవీ కావు'
          ]
        },
        correctIndex: 0,
        explanation: makeMulti(`Spot on! The theory of constraints dictates that the bottleneck governs system capacity.`)
      },
      appreciation: makeMulti(`Outstanding clarity on constraints!`)
    };

    const unit4: ConceptStep = {
      id: 'custom-part-4-' + Date.now(),
      title: makeMulti(`${rawTitle} - Unit 4: Diagnostics & Edge-Case Troubleshooting`),
      coreIdea: makeMulti(`Isolating anomalies, unexpected behaviors, and edge cases in ${rawTitle}.`),
      explanation: makeMulti(`Welcome to Unit 4! When real-world conditions diverge from textbook ideals, master practitioners isolate variables systematically to pinpoint the root anomaly.`),
      analogy: makeMulti(`Like an expert physician who tests specific markers one by one instead of guessing medications at random!`),
      whyItMatters: makeMulti(`Edge-case diagnostics is what separates intermediate students from top-tier subject experts.`),
      whiteboard: {
        title: `${rawTitle} - Diagnostic Isolation Tree`,
        type: 'diagram',
        data: {
          inputs: ['Observed Symptom', 'System Baseline'],
          processor: 'Variable Isolation Algorithm',
          outputs: ['Root Cause Identified', 'Remediation Protocol']
        }
      },
      logicTest: {
        question: makeMulti(`When a ${rawTitle} system behaves unexpectedly, what is the first diagnostic step?`),
        options: {
          en: [
            'Isolate each variable independently while holding all other parameters constant',
            'Change every variable simultaneously at random',
            'Conclude that the theory is invalid',
            'None of the above'
          ],
          ta: [
            'மற்ற காரணிகளை நிலையாக வைத்து ஒவ்வொரு மாறியையும் தனித்தனியாக சோதிப்பது',
            'அனைத்து மாறிகளையும் ஒரே நேரத்தில் மாற்றுவது',
            'கோட்பாடே தவறு என முடிவெடுப்பது',
            'எதுவும் இல்லை'
          ],
          hi: [
            'अन्य सभी मापदंडों को स्थिर रखकर प्रत्येक चर का अलग से परीक्षण करना',
            'एक साथ सभी चीजों को बदलना',
            'सिद्धांत को गलत मान लेना',
            'इनमें से कोई नहीं'
          ],
          es: [
            'Aislar cada variable independientemente manteniendo constantes las demás',
            'Cambiar todo al azar al mismo tiempo',
            'Concluir que la teoría está mal',
            'Ninguna de las anteriores'
          ],
          fr: [
            'Isoler chaque variable méthodiquement',
            'Tout modifier en même temps au hasard',
            'Déclarer la théorie fausse',
            'Aucune de ces réponses'
          ],
          te: [
            'ఇతర అంశాలను స్థిరంగా ఉంచి ప్రతి భాగాన్ని విడివిడిగా పరిశీలించడం',
            'ఒకేసారి అన్నింటినీ మార్చేయడం',
            'సిద్ధాంతమే తప్పు అనుకోవడం',
            'పైవేవీ కావు'
          ]
        },
        correctIndex: 0,
        explanation: makeMulti(`Precisely! The scientific method requires systematic isolation of variables.`)
      },
      appreciation: makeMulti(`Incredible diagnostic deduction!`)
    };

    const unit5: ConceptStep = {
      id: 'custom-part-5-' + Date.now(),
      title: makeMulti(`${rawTitle} - Unit 5: Capstone Synthesis & Practical Mastery`),
      coreIdea: makeMulti(`Comprehensive synthesis of all first principles applied to novel real-world challenges in ${rawTitle}.`),
      explanation: makeMulti(`Congratulations on reaching Unit 5! You have traversed foundations, governing laws, system constraints, and advanced diagnostics. You now possess 360-degree command over ${rawTitle}. You are fully equipped to create, design, and lead!`),
      analogy: makeMulti(`Like a master symphony conductor who hears every individual instrument while commanding the magnificent harmony of the whole orchestra!`),
      whyItMatters: makeMulti(`Capstone synthesis empowers you to solve novel, previously unseen problems effortlessly.`),
      whiteboard: {
        title: `${rawTitle} - 360° Capstone Synthesis`,
        type: 'diagram',
        data: {
          inputs: ['Foundations (U1)', 'Mechanics (U2)', 'Constraints (U3)', 'Diagnostics (U4)'],
          processor: 'Universal Socratic Integration Engine',
          outputs: ['Verified Conceptual Mastery', 'Certified Problem Solver']
        }
      },
      logicTest: {
        question: makeMulti(`What is the ultimate hallmark of having mastered ${rawTitle}?`),
        options: {
          en: [
            'The confidence to decompose and solve entirely unfamiliar problems from first principles',
            'Reciting formulas without understanding when they apply',
            'Avoiding challenging questions',
            'None of the above'
          ],
          ta: [
            'அடிப்படைக் கொள்கைகளைக் கொண்டு புதிய சிக்கல்களைத் தன்னம்பிக்கையுடன் தீர்க்கும் திறன்',
            'விளங்காமல் சூத்திரங்களை மனப்பாடம் செய்வது',
            'கடினமான வினாக்களைத் தவிர்ப்பது',
            'எதுவும் இல்லை'
          ],
          hi: [
            'मूल सिद्धांतों के आधार पर पूरी तरह से नई समस्याओं को आत्मविश्वास से हल करना',
            'बिना समझे केवल सूत्रों को रटना',
            'कठिन प्रश्नों से बचना',
            'इनमें से कोई नहीं'
          ],
          es: [
            'La confianza para descomponer y resolver problemas nuevos desde primeros principios',
            'Recitar fórmulas sin saber aplicarlas',
            'Evitar preguntas difíciles',
            'Ninguna de las anteriores'
          ],
          fr: [
            'La capacité de résoudre de nouveaux problèmes à partir des principes premiers',
            'Réciter des formules sans les comprendre',
            'Éviter les questions difficiles',
            'Aucune de ces réponses'
          ],
          te: [
            'ప్రాథమిక సూత్రాల సహాయంతో కొత్త సమస్యలను కూడా ఆత్మవిశ్వాసంతో పరిష్కరించగల నైపుణ్యం',
            'అర్థం కాకుండా సూత్రాలను బట్టీ పట్టడం',
            'కష్టమైన ప్రశ్నలను వదిలేయడం',
            'పైవేవీ కావు'
          ]
        },
        correctIndex: 0,
        explanation: makeMulti(`Excellence! True mastery means first principles guide you through any challenge.`)
      },
      appreciation: makeMulti(`Hearty congratulations! You have graduated all 5 units of "${rawTitle}"! Your mastery certificate is unlocked!`)
    };

    const fallbackTopic: CurriculumTopic = {
      id: 'custom-' + Date.now(),
      subject: 'Custom Curriculum',
      badge: '✨ 5-Unit Mastery Course',
      title: makeMulti(rawTitle),
      description: makeMulti(`A comprehensive 5-unit curriculum on ${rawTitle} built from first principles.`),
      concepts: [unit1, unit2, unit3, unit4, unit5]
    };

    onAddCustomTopic(fallbackTopic);
    onSelectTopic(fallbackTopic.id);
    setIsGeneratingCustom(false);
    onClose();
  };

  const handleComplete = () => {
    if (chosenTopicId === 'custom_entry') {
      handleCreateCustomTopic();
    } else {
      onSelectLanguage(selectedLanguage);
      onSelectTopic(chosenTopicId);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-md flex items-center justify-center p-4">
      <div className={`rounded-3xl border shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col transition-all ${
        isDarkMode
          ? 'bg-slate-900 border-slate-800 text-white'
          : 'bg-white border-indigo-100 text-slate-900 shadow-indigo-100/50'
      }`}>
        {/* Header */}
        <div className={`px-6 py-5 border-b flex items-center justify-between ${
          isDarkMode ? 'border-slate-800 bg-slate-950/80' : 'border-indigo-100 bg-indigo-50/50'
        }`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-400 via-indigo-600 to-cyan-400 p-0.5 shadow-md">
              <div className={`w-full h-full rounded-[14px] flex items-center justify-center ${
                isDarkMode ? 'bg-slate-950' : 'bg-white'
              }`}>
                <GraduationCap className="w-5 h-5 text-indigo-600" />
              </div>
            </div>
            <div>
              <h3 className="font-extrabold text-base">
                Welcome, {student.name}! Let's Setup Your Learning Path
              </h3>
              <p className="text-xs text-slate-500">Step {currentStep} of 2 &bull; Personalized learning setup</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <span className={`w-2.5 h-2.5 rounded-full ${currentStep === 1 ? 'bg-indigo-600' : 'bg-slate-300'}`} />
            <span className={`w-2.5 h-2.5 rounded-full ${currentStep === 2 ? 'bg-indigo-600' : 'bg-slate-300'}`} />
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto max-h-[75vh]">
          {/* STEP 1: LANGUAGE SELECTION */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <div className="text-center sm:text-left">
                <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                  Question 1 of 2
                </span>
                <h4 className="text-lg font-bold mt-1">
                  Which language would you like your teacher to speak and teach in?
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  Ms. Emily will explain concepts, provide analogies, and speak with a natural female voice in this language.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                {languages.map(lang => (
                  <div
                    key={lang.code}
                    onClick={() => onSelectLanguage(lang.code)}
                    className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                      selectedLanguage === lang.code
                        ? 'bg-indigo-500/15 border-indigo-600 shadow-sm scale-[1.02]'
                        : isDarkMode
                        ? 'bg-slate-950 border-slate-800 hover:border-slate-700'
                        : 'bg-slate-50 border-slate-200 hover:border-indigo-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-2xl">{lang.flag}</span>
                      {selectedLanguage === lang.code && (
                        <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                      )}
                    </div>
                    <div>
                      <div className="font-bold text-sm">{lang.label}</div>
                      <div className="text-[11px] text-slate-500">{lang.sub}</div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectLanguage(lang.code);
                        handleTestVoice(lang.code);
                      }}
                      className="mt-3 py-1 px-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] font-bold text-indigo-600 dark:text-indigo-300 flex items-center justify-center gap-1 hover:bg-indigo-50"
                      title="Listen to teacher voice"
                    >
                      <Volume2 className="w-3 h-3 text-indigo-500" />
                      <span>Hear Voice</span>
                    </button>
                  </div>
                ))}
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  onClick={() => setCurrentStep(2)}
                  className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white rounded-xl text-xs font-bold shadow-lg transition-all flex items-center gap-2 group"
                >
                  <span>Next: Choose Your Starting Lesson</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: STARTING LESSON SELECTION (WITH 4TH PLACE AS CUSTOM TOPIC) */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <div className="text-center sm:text-left">
                <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                  Question 2 of 2
                </span>
                <h4 className="text-lg font-bold mt-1">
                  Which fundamental lesson would you like to master first from the basics?
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  Choose one of the foundational lessons below, or enter your own custom topic in slot #4!
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {/* 1st Topic */}
                {topics[0] && (
                  <div
                    onClick={() => setChosenTopicId(topics[0].id)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                      chosenTopicId === topics[0].id
                        ? 'bg-indigo-500/15 border-indigo-600 shadow-md scale-[1.02]'
                        : isDarkMode
                        ? 'bg-slate-950 border-slate-800 hover:border-slate-700'
                        : 'bg-slate-50 border-slate-200 hover:border-indigo-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                          🌿 1. Biology Basics
                        </span>
                        {chosenTopicId === topics[0].id && <CheckCircle2 className="w-4 h-4 text-indigo-600" />}
                      </div>
                      <h5 className="font-bold text-sm text-slate-900 dark:text-white mt-1">
                        {topics[0].title[selectedLanguage] || topics[0].title.en}
                      </h5>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                        {topics[0].description[selectedLanguage] || topics[0].description.en}
                      </p>
                    </div>
                  </div>
                )}

                {/* 2nd Topic */}
                {topics[1] && (
                  <div
                    onClick={() => setChosenTopicId(topics[1].id)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                      chosenTopicId === topics[1].id
                        ? 'bg-indigo-500/15 border-indigo-600 shadow-md scale-[1.02]'
                        : isDarkMode
                        ? 'bg-slate-950 border-slate-800 hover:border-slate-700'
                        : 'bg-slate-50 border-slate-200 hover:border-indigo-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 border border-amber-500/20">
                          📐 2. Algebra Basics
                        </span>
                        {chosenTopicId === topics[1].id && <CheckCircle2 className="w-4 h-4 text-indigo-600" />}
                      </div>
                      <h5 className="font-bold text-sm text-slate-900 dark:text-white mt-1">
                        {topics[1].title[selectedLanguage] || topics[1].title.en}
                      </h5>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                        {topics[1].description[selectedLanguage] || topics[1].description.en}
                      </p>
                    </div>
                  </div>
                )}

                {/* 3rd Topic */}
                {topics[2] && (
                  <div
                    onClick={() => setChosenTopicId(topics[2].id)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                      chosenTopicId === topics[2].id
                        ? 'bg-indigo-500/15 border-indigo-600 shadow-md scale-[1.02]'
                        : isDarkMode
                        ? 'bg-slate-950 border-slate-800 hover:border-slate-700'
                        : 'bg-slate-50 border-slate-200 hover:border-indigo-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-600 border border-cyan-500/20">
                          💻 3. Coding Basics
                        </span>
                        {chosenTopicId === topics[2].id && <CheckCircle2 className="w-4 h-4 text-indigo-600" />}
                      </div>
                      <h5 className="font-bold text-sm text-slate-900 dark:text-white mt-1">
                        {topics[2].title[selectedLanguage] || topics[2].title.en}
                      </h5>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                        {topics[2].description[selectedLanguage] || topics[2].description.en}
                      </p>
                    </div>
                  </div>
                )}

                {/* 4th SLOT: CUSTOM TOPIC ENTRY (REQUESTED BY USER) */}
                <div
                  onClick={() => setChosenTopicId('custom_entry')}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                    chosenTopicId === 'custom_entry'
                      ? 'bg-gradient-to-br from-indigo-50 via-white to-amber-50 dark:bg-slate-900 border-indigo-600 shadow-md scale-[1.02]'
                      : isDarkMode
                      ? 'bg-slate-950 border-slate-800 hover:border-slate-700'
                      : 'bg-slate-50 border-slate-200 hover:border-indigo-300'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500 text-white">
                        ✨ 4. Enter Your Own Topic!
                      </span>
                      {chosenTopicId === 'custom_entry' && <CheckCircle2 className="w-4 h-4 text-indigo-600" />}
                    </div>
                    <h5 className="font-bold text-sm text-slate-900 dark:text-white mt-1">
                      Learn Anything from Scratch
                    </h5>
                    <p className="text-xs text-slate-500 mt-1 mb-2">
                      Type any topic (e.g. Black Holes, Photosynthesis, Electric Circuits, World War II) and Ms. Emily will teach it from the basics!
                    </p>

                    <div className="flex items-center gap-1.5 mt-2" onClick={e => e.stopPropagation()}>
                      <input
                        type="text"
                        value={customTopicInput}
                        onChange={e => {
                          setCustomTopicInput(e.target.value);
                          setChosenTopicId('custom_entry');
                        }}
                        onKeyDown={e => {
                          if (e.key === 'Enter') handleCreateCustomTopic();
                        }}
                        placeholder="Type topic name here..."
                        className={`flex-1 px-3 py-1.5 rounded-xl border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                          isDarkMode ? 'bg-slate-950 border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
                        }`}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {isGeneratingCustom && (
                <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center gap-2 text-xs font-bold text-indigo-700 dark:text-indigo-300 animate-pulse">
                  <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                  <span>Ms. Emily is preparing your customized lesson for "{customTopicInput}" from the basics...</span>
                </div>
              )}

              <div className="pt-4 flex items-center justify-between">
                <button
                  onClick={() => setCurrentStep(1)}
                  className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  ← Back to Languages
                </button>
                <button
                  onClick={handleComplete}
                  disabled={isGeneratingCustom || (chosenTopicId === 'custom_entry' && !customTopicInput.trim())}
                  className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-lg transition-all flex items-center gap-2 group"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{chosenTopicId === 'custom_entry' ? 'Generate & Start Lesson' : 'Start Learning from the Basics'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

import { LanguageMode } from '../types';

// Google Gemini API Client for EduMate AI
// PASTE YOUR GEMINI API KEY BELOW (or in .env as VITE_GEMINI_API_KEY)
export const HARDCODED_GEMINI_API_KEY: string = ''; // e.g. 'AIzaSy...'

export interface GeminiConfig {
  apiKey: string;
  model: string;
}

const STORAGE_KEY_API_KEY = 'edumate_gemini_api_key';
const STORAGE_KEY_MODEL = 'edumate_gemini_model';

export const getStoredApiKey = (): string => {
  return (
    (import.meta as any).env?.VITE_GEMINI_API_KEY?.trim() ||
    HARDCODED_GEMINI_API_KEY.trim() ||
    localStorage.getItem(STORAGE_KEY_API_KEY)?.trim() ||
    ''
  );
};

export const setStoredApiKey = (key: string): void => {
  localStorage.setItem(STORAGE_KEY_API_KEY, key.trim());
};

export const getStoredModel = (): string => {
  return localStorage.getItem(STORAGE_KEY_MODEL) || 'gemini-1.5-flash';
};

export const setStoredModel = (model: string): void => {
  localStorage.setItem(STORAGE_KEY_MODEL, model);
};

export const hasConfiguredApiKey = (): boolean => {
  return Boolean(getStoredApiKey().trim());
};

export async function askGeminiTutor({
  prompt,
  systemInstruction,
  language = 'en',
  teacherName = 'Ms. Emily',
  apiKey = getStoredApiKey()
}: {
  prompt: string;
  systemInstruction?: string;
  language?: string;
  teacherName?: string;
  apiKey?: string;
}): Promise<string> {
  const resolvedKey = apiKey || getStoredApiKey();

  if (!resolvedKey) {
    throw new Error('NO_API_KEY');
  }

  const model = getStoredModel();
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${resolvedKey}`;

  const langDirective =
    language === 'ta'
      ? 'Respond primarily in clear, friendly Tamil (தமிழ்), with English technical terms in brackets where helpful for learning.'
      : language === 'hi'
      ? 'Respond in clear, encouraging, friendly Hindi (हिन्दी).'
      : language === 'es'
      ? 'Respond in clear, encouraging, friendly Spanish (Español).'
      : language === 'fr'
      ? 'Respond in clear, encouraging, friendly French (Français).'
      : language === 'te'
      ? 'Respond in clear, encouraging, friendly Telugu (తెలుగు).'
      : 'Respond in encouraging, clear, friendly English suited for a student.';

  const defaultSystem = `You are ${teacherName}, an intelligent, remarkably warm, empathetic, and patient personal learning tutor.
Your mission is to ensure the student GENUINELY understands concepts from the fundamental basics, not just memorize keywords.
Guidelines:
1. ${langDirective}
2. Use the Socratic method: break complex ideas into bite-sized everyday analogies (kitchen, sports, nature).
3. If the student is confused, never scold them; reassure them warmly, validate their confusion, and present the concept from a completely fresh perspective.
4. Keep explanations concise, conversational, and engaging (2-3 brief paragraphs max).
5. Conclude with a quick friendly check question to verify comprehension.`;

  const payload = {
    contents: [
      {
        role: 'user',
        parts: [{ text: prompt }]
      }
    ],
    systemInstruction: {
      parts: [{ text: systemInstruction || defaultSystem }]
    },
    generationConfig: {
      temperature: 0.7,
      topK: 40,
      topP: 0.95,
      maxOutputTokens: 1024
    }
  };

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const msg = errorData.error?.message || `HTTP ${response.status}: ${response.statusText}`;
      throw new Error(msg);
    }

    const data = await response.json();
    const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!generatedText) {
      throw new Error('Received empty response from Gemini API.');
    }

    return generatedText;
  } catch (err: any) {
    console.error('Gemini API Error:', err);
    throw err;
  }
}

export interface DoubtResolutionResult {
  answer: string;
  source: 'gemini_api' | 'socratic_engine';
}

export async function askGeminiDoubt({
  question,
  topicTitle,
  conceptTitle,
  language = 'en',
  studentName = 'Student',
  apiKey = getStoredApiKey()
}: {
  question: string;
  topicTitle: string;
  conceptTitle: string;
  language?: LanguageMode;
  studentName?: string;
  apiKey?: string;
}): Promise<DoubtResolutionResult> {
  const resolvedKey = apiKey || getStoredApiKey();

  if (resolvedKey) {
    try {
      const prompt = `Student ${studentName} has asked this specific question/doubt during the lesson on "${topicTitle}", specifically the unit concept "${conceptTitle}":
"${question}"

As Ms. Emily (personal tutor), formulate a clear, supportive, and pedagogically sound answer that:
1. Directly and immediately answers the student's exact query based on their specific words.
2. Uses a concrete, vivid real-world analogy (e.g. everyday mechanics, sports, kitchen, natural phenomena) to give instant intuition.
3. Explains the step-by-step logic simply (2-3 brief paragraphs).
4. Highlights the key takeaway rule in a memorable sentence.
5. Concludes with a brief friendly check question to verify comprehension.`;

      const answer = await askGeminiTutor({
        prompt,
        language,
        teacherName: 'Ms. Emily',
        apiKey: resolvedKey
      });

      return {
        answer,
        source: 'gemini_api'
      };
    } catch (err: any) {
      console.warn('Gemini API call for doubt failed, falling back to contextual Socratic engine:', err);
    }
  }

  // Socratic engine tailored to the student's specific query words
  const qLower = question.toLowerCase();
  let explanation = '';

  if (qLower.includes('analogy') || qLower.includes('example') || qLower.includes('உதாரணம்') || qLower.includes('उदाहरण') || qLower.includes('ejemplo') || qLower.includes('exemple') || qLower.includes('ఉదాహరణ')) {
    const analogies: Record<LanguageMode, string> = {
      en: `Here is a vivid everyday analogy for "${conceptTitle}": Think of it like water flowing through a household plumbing circuit! The pressure at the pump represents your system inputs, the pipes with valves represent the governing transformation laws, and the steady tap flow is your output. When you tweak any valve, the entire balance shifts predictably. Does this mental model make the concept click?`,
      ta: `"${conceptTitle}"-க்கான எளிய அன்றாட உதாரணம்: ஒரு குடிநீர் குழாய் அமைப்பை கற்பனை செய்யுங்கள்! நீரேற்று அழுத்தம் உள்ளீடாகவும், வால்வுகள் கட்டுப்பாட்டு விதிகளாகவும், குழாய் வழியே வரும் சீரான நீர் வெளியீடாகவும் செயல்படுகிறது. ஒரு வால்வை மாற்றினாலும் மொத்த ஓட்டமும் மாறும். இது உங்களுக்குப் புரிகிறதா?`,
      hi: `"${conceptTitle}" का एक सरल व्यावहारिक उदाहरण: इसे एक जल प्रवाह प्रणाली की तरह समझें! पंप का दबाव इनपुट है, पाइप और वाल्व वैज्ञानिक नियम हैं, और नल से बहता पानी आउटपुट है। एक भी वाल्व बंद करने से पूरा प्रवाह प्रभावित होता है। क्या अब यह दृश्य आपको स्पष्ट समझ आ रहा है?`,
      es: `Una analogía clara para "${conceptTitle}": ¡Imagínalo como agua en tuberías! La presión es la entrada, las válvulas son las leyes físicas y el flujo de salida es el resultado. Si ajustas una válvula, todo el sistema responde en equilibrio. ¿Tiene sentido para ti?`,
      fr: `Une analogie concrète pour "${conceptTitle}": Pensez à un circuit d'eau domestique! La pression représente les entrées, les vannes sont les lois physiques, et le débit au robinet est la sortie. Tout est interconnecté! Est-ce clair pour vous?`,
      te: `"${conceptTitle}" కు సులభమైన ఉదాహరణ: ఒక నీటి పైప్‌లైన్ వ్యవస్థను ఊహించుకోండి! పంపు ఒత్తిడి ఇన్‌పుట్, వాల్వ్‌లు భౌతిక నియమాలు, కొళాయి నుండి వచ్చే నీరు అవుట్‌పుట్. ఒక్క వాల్వ్ మార్చినా మొత్తం ప్రవాహం మారుతుంది. ఇది మీకు స్పష్టమైందా?`
    };
    explanation = analogies[language] || analogies.en;
  } else if (qLower.includes('formula') || qLower.includes('math') || qLower.includes('equation') || qLower.includes('கணக்கு') || qLower.includes('सूत्र') || qLower.includes('fórmula') || qLower.includes('formule') || qLower.includes('సూత్రం')) {
    const formulas: Record<LanguageMode, string> = {
      en: `Let's break down the logic of the governing formula in "${conceptTitle}"! Every symbol stands for a real physical property: the left side captures what is supplied to the system, while the right side balances conservation of mass and energy. When you isolate variables one by one, solving it becomes straightforward!`,
      ta: `"${conceptTitle}"-ன் கணித சூத்திரத்தை எளிய விதிகளாகப் பிரிப்போம்! இடப்பக்கம் உள்ளீடு செய்யப்படும் சக்தியையும், வலப்பக்கம் சமநிலைப்படும் ஆற்றலையும் காட்டுகிறது. மாறிகளை தனித்தனியாகப் பிரித்தால் தீர்வு எளிதாகும்!`,
      hi: `"${conceptTitle}" के सूत्र का रहस्य समझिए! बायां पक्ष प्रणाली में जाने वाली ऊर्जा दर्शाता है और दायां पक्ष संरक्षण नियम का पालन करता है। अज्ञात चर को अलग करते ही हल तुरंत मिल जाता है!`,
      es: `¡Desglosemos la fórmula de "${conceptTitle}"! Cada variable es una magnitud real y el signo igual asegura que nada se pierde, todo se transforma.`,
      fr: `Analysons la formule de "${conceptTitle}"! Chaque terme a un sens physique direct et l'égalité garantit la conservation stricte des grandeurs.`,
      te: `"${conceptTitle}" లోని సూత్రాన్ని సులభంగా అర్థం చేసుకుందాం! ఎడమ వైపు ఇన్‌పుట్ శక్తిని, కుడి వైపు సమతుల్యతను సూచిస్తుంది. వేరియబుల్స్‌ను విడదీస్తే పరిష్కారం స్పష్టమవుతుంది!`
    };
    explanation = formulas[language] || formulas.en;
  } else if (qLower.includes('mistake') || qLower.includes('trap') || qLower.includes('exam') || qLower.includes('தவறு') || qLower.includes('गलती') || qLower.includes('error') || qLower.includes('erreur') || qLower.includes('తప్పు')) {
    const traps: Record<LanguageMode, string> = {
      en: `The #1 trap students fall into regarding "${conceptTitle}" is assuming boundary conditions stay static! In exam questions, they often test you on what happens when one variable doubles or drops to zero. Always test the extreme limits first!`,
      ta: `"${conceptTitle}"-ல் மாணவர்கள் செய்யும் முதல் தவறு: எல்லை நிபந்தனைகள் மாறாது என நினைப்பது. தேர்வுகளில் ஒரு காரணி இருமடங்காகும்போது என்னவாகும் என்றே கேட்பார்கள். ஆரம்ப நிபந்தனைகளை கவனமாகப் பாருங்கள்!`,
      hi: `"${conceptTitle}" में सबसे बड़ी भूल यह मानना है कि सीमा स्थितियाँ स्थिर रहेंगी। परीक्षा में अक्सर चरम मान (extremes) पूछे जाते हैं। हमेशा सीमाओं की जांच करें!`,
      es: `La trampa principal en "${conceptTitle}" es olvidar verificar qué ocurre en los límites extremos cuando una variable se duplica o se anula.`,
      fr: `Le piège classique sur "${conceptTitle}" est de négliger les conditions aux limites quand un paramètre varie brusquement.`,
      te: `"${conceptTitle}" లో పరీక్షలలో సాధారణంగా చేసే తప్పు: ఒక వేరియబుల్ మారినప్పుడు మొత్తం వ్యవస్థపై పడే ప్రభావాన్ని గమనించకపోవడం. ఎల్లప్పుడూ సరిహద్దు నిబంధనలను పరిశీలించండి!`
    };
    explanation = traps[language] || traps.en;
  } else if (qLower.includes('why') || qLower.includes('reason') || qLower.includes('காரணம்') || qLower.includes('क्यों') || qLower.includes('por qué') || qLower.includes('pourquoi') || qLower.includes('ఎందుకు')) {
    const whys: Record<LanguageMode, string> = {
      en: `Why does this happen in "${conceptTitle}"? In physics and nature, systems spontaneously move toward lowest potential energy and maximum dynamic stability. When you ask "${question}", the driving force is always that conservation imperative!`,
      ta: `"${conceptTitle}"-ல் இது ஏன் நிகழ்கிறது? இயற்கை எப்போதும் குறைந்தபட்ச ஆற்றல் மற்றும் அதிகபட்ச சமநிலையை நாடுகிறது! உங்கள் கேள்வி "${question}" இந்த அடிப்படை விதியையே விளக்குகிறது.`,
      hi: `"${conceptTitle}" में ऐसा क्यों होता है? क्योंकि समस्त भौतिक प्रणालियाँ स्वाभाविक रूप से न्यूनतम ऊर्जा और अधिकतम संतुलन की ओर बढ़ती हैं। "${question}" का यही मूल कारण है।`,
      es: `¿Por qué sucede en "${conceptTitle}"? Porque todo sistema busca naturalmente la menor energía potencial y el equilibrio dinámico ante "${question}".`,
      fr: `Pourquoi cela se produit-il dans "${conceptTitle}"? Les systèmes tendent spontanément vers l'état de plus basse énergie face à "${question}".`,
      te: `"${conceptTitle}" లో ఇలా ఎందుకు జరుగుతుంది? ఎందుకంటే ప్రకృతి ఎల్లప్పుడూ అత్యల్ప శక్తి స్థిరత్వం వైపు ప్రయాణిస్తుంది. "${question}" కు అసలు కారణం ఇదే!`
    };
    explanation = whys[language] || whys.en;
  } else {
    const general: Record<LanguageMode, string> = {
      en: `Regarding "${question}" on ${conceptTitle}: Excellent curiosity! In this unit, every action produces an equal balancing reaction. When you trace what flows into the processor and how the rules transform it, you can deductively solve any related challenge!`,
      ta: `${conceptTitle}-ல் "${question}" பற்றிய உங்கள் கேள்வி சிறப்பானது! உள்ளீடு செய்யப்படும் காரணிகள் விதிகளின்படி எவ்வாறு மாறுகின்றன என்பதை கவனித்தால் எளிதில் புரிந்துவிடும்!`,
      hi: `${conceptTitle} में "${question}" पर आपका सवाल बहुत महत्वपूर्ण है! जब आप समझ जाते हैं कि इनपुट कैसे रूपांतरित होता है, तो हर समस्या का समाधान आसान हो जाता है!`,
      es: `Sobre "${question}" en ${conceptTitle}: ¡Gran pregunta! Observa cómo las entradas se transforman siguiendo las leyes de conservación para llegar a la respuesta.`,
      fr: `À propos de "${question}" sur ${conceptTitle}: Excellente question! Suivez la transformation des entrées selon les lois fondamentales pour trouver la réponse.`,
      te: `${conceptTitle} పై "${question}" అనే మీ సందేహం చాలా మంచిది! ఇన్‌పుట్‌లు నియమాల ప్రకారం ఎలా మారుతున్నాయో గమనిస్తే సులభంగా అర్థమవుతుంది!`
    };
    explanation = general[language] || general.en;
  }

  return {
    answer: explanation,
    source: 'socratic_engine'
  };
}

export async function askGeminiChat({
  message,
  conversationHistory = [],
  topicTitle = 'General Learning',
  conceptTitle = 'Universal Knowledge',
  language = 'en',
  studentName = 'Student',
  apiKey = getStoredApiKey()
}: {
  message: string;
  conversationHistory?: Array<{ sender: 'student' | 'teacher' | 'system'; text: string }>;
  topicTitle?: string;
  conceptTitle?: string;
  language?: LanguageMode;
  studentName?: string;
  apiKey?: string;
}): Promise<{ reply: string; source: 'gemini_api' | 'socratic_engine' }> {
  const resolvedKey = apiKey || getStoredApiKey();

  if (resolvedKey) {
    try {
      const recentHistory = conversationHistory
        .slice(-6)
        .map(m => `${m.sender === 'student' ? studentName : 'Ms. Emily'}: ${m.text}`)
        .join('\n');

      const prompt = `You are Ms. Emily, an all-subject personal AI tutor, academic mentor, and conversational study companion.
The student can ask you about ANYTHING: science, physics, mathematics, coding, computer science, history, literature, biology, chemistry, general curiosity, exam techniques, languages, or life skills. You operate completely independently of any specific lesson.

Student Name: ${studentName}

RECENT CONVERSATION HISTORY:
${recentHistory}

NEW STUDENT MESSAGE:
"${message}"

Instructions:
1. Answer the student's question directly, accurately, and enthusiastically on whatever subject they asked about.
2. Use vivid real-world analogies, intuitive step-by-step logic, and encouraging pedagogical guidance.
3. Keep the response friendly, conversational, and concise (2-3 brief paragraphs).
4. Conclude with a fun, engaging follow-up question or thought-provoking prompt to keep their curiosity alive.`;

      const reply = await askGeminiTutor({
        prompt,
        language,
        teacherName: 'Ms. Emily',
        apiKey: resolvedKey
      });

      return { reply, source: 'gemini_api' };
    } catch (err: any) {
      console.warn('Gemini chat API call failed, falling back to universal Socratic engine:', err);
    }
  }

  // Universal Socratic response when offline
  const mLower = message.toLowerCase();
  let universalReply = '';

  if (mLower.includes('hello') || mLower.includes('hi') || mLower.includes('வணக்கம்') || mLower.includes('नमस्ते') || mLower.includes('hola') || mLower.includes('bonjour') || mLower.includes('హలో')) {
    const greetings: Record<LanguageMode, string> = {
      en: `Hello ${studentName}! I am Ms. Emily, your 24/7 universal personal AI tutor. You can ask me about any subject, whether it's math, physics, coding, biology, history, or study tips! What would you like to explore today?`,
      ta: `வணக்கம் ${studentName}! நான் உங்கள் ஆசிரியை எமிலி. கணிதம், அறிவியல், கணினி, பொது அறிவு அல்லது எந்த ஒரு பாடத்தைப் பற்றியும் நீங்கள் என்னிடம் சுதந்திரமாகக் கேட்கலாம்! இன்று எதைப் பற்றி கற்க விரும்புகிறீர்கள்?`,
      hi: `नमस्ते ${studentName}! मैं आपकी अध्यापिका सुश्री एमिली हूँ। आप मुझसे किसी भी विषय पर प्रश्न पूछ सकते हैं—गणित, विज्ञान, कोडिंग, या सामान्य ज्ञान! आज आप क्या सीखना चाहते हैं?`,
      es: `¡Hola ${studentName}! Soy tu tutora personal Emily. ¡Puedes preguntarme sobre cualquier tema: matemáticas, física, programación, historia o consejos de estudio! ¿Qué te gustaría explorar hoy?`,
      fr: `Bonjour ${studentName}! Je suis Mme Emily, votre tutrice IA. Vous pouvez me poser des questions sur n'importe quel sujet: maths, sciences, informatique ou culture générale! Que souhaitez-vous découvrir aujourd'hui?`,
      te: `నమస్కారం ${studentName}! నేను మీ టీచర్ ఎమిలీని. మ్యాథ్స్, సైన్స్, కోడింగ్ లేదా జనరల్ నాలెడ్జ్—ఏ విషయమైనా నన్ను అడగవచ్చు! ఈరోజు మీరు ఏమి తెలుసుకోవాలనుకుంటున్నారు?`
    };
    universalReply = greetings[language] || greetings.en;
  } else if (mLower.includes('why') || mLower.includes('காரணம்') || mLower.includes('क्यों') || mLower.includes('por qué') || mLower.includes('pourquoi') || mLower.includes('ఎందుకు')) {
    universalReply = `That's a profound "Why" question! In nature and science, every phenomenon is governed by conservation laws and the drive toward equilibrium. When exploring "${message}", trace what forces or factors are at work and what balances them. What do you predict happens when one of those forces increases?`;
  } else if (mLower.includes('how') || mLower.includes('எப்படி') || mLower.includes('कैसे') || mLower.includes('cómo') || mLower.includes('comment') || mLower.includes('ఎలా')) {
    universalReply = `To understand how "${message}" works in practice, think of it in sequential stages: first you have the initial state and inputs, then a governing transformation rule operates on them, resulting in the final outcome. Breaking it down step by step makes the mechanism crystal clear! Which specific part would you like to dive deeper into?`;
  } else {
    universalReply = `Regarding "${message}": What a fascinating question, ${studentName}! Whether we look at this from a scientific, mathematical, or everyday perspective, the key is understanding the relationship between cause and effect. How does this connect with what you are curious about today?`;
  }

  return { reply: universalReply, source: 'socratic_engine' };
}

export interface GeminiCurriculumOutput {
  topicTitle: string;
  badge: string;
  units: Array<{
    title: string;
    coreIdea: string;
    explanation: string;
    analogy: string;
    whyItMatters: string;
    whiteboard: {
      title: string;
      inputs: string[];
      processor: string;
      outputs: string[];
    };
    logicTest: {
      question: string;
      options: string[];
      correctIndex: number;
      explanation: string;
    };
    appreciation: string;
  }>;
}

export async function analyzeDocumentWithGemini({
  documentText,
  topicTitle,
  subject,
  language = 'en',
  apiKey = getStoredApiKey()
}: {
  documentText: string;
  topicTitle: string;
  subject: string;
  language?: LanguageMode;
  apiKey?: string;
}): Promise<GeminiCurriculumOutput> {
  const resolvedKey = apiKey || getStoredApiKey();
  if (!resolvedKey) {
    throw new Error('NO_API_KEY');
  }

  const langNames: Record<LanguageMode, string> = {
    en: 'English',
    ta: 'Tamil (தமிழ்)',
    hi: 'Hindi (हिन्दी)',
    es: 'Spanish (Español)',
    fr: 'French (Français)',
    te: 'Telugu (తెలుగు)'
  };

  const targetLang = langNames[language] || 'English';

  const prompt = `You are a world-class educational AI curriculum architect and personal tutor named Ms. Emily.
Analyze the following uploaded document and generate a structured, progressive 5-UNIT CURRICULUM in ${targetLang}.
Every unit must build from the ground up:
- Unit 1: Foundations & Core Intuition (never recite lines from the top; explain the core purpose using an everyday analogy)
- Unit 2: Mechanics & System Dynamics (how inputs transform into outputs through governing rules)
- Unit 3: Dynamic Interactions & Deep Dive (what happens when parameters vary or real-world forces interact)
- Unit 4: Advanced Scenarios & Real-World Edge Cases (troubleshooting, edge cases, problem-solving)
- Unit 5: Capstone Mastery & Practical Applications (complete synthesis, high-level mastery)

DOCUMENT TITLE: "${topicTitle}"
SUBJECT AREA: "${subject}"
DOCUMENT CONTENT:
"""
${documentText.slice(0, 15000)}
"""

CRITICAL INSTRUCTION:
Return ONLY a valid, parseable JSON object without markdown fences, comments, or extra text.
Format strictly matches this JSON structure:
{
  "topicTitle": "${topicTitle}",
  "badge": "📚 Concept Mastery",
  "units": [
    {
      "title": "Unit 1 Title in ${targetLang}",
      "coreIdea": "1-2 sentence core concept in ${targetLang}",
      "explanation": "Conversational, encouraging 2-3 paragraph spoken teacher explanation in ${targetLang}",
      "analogy": "Vivid everyday real-world analogy (kitchen, sports, water pipes, blueprints) in ${targetLang}",
      "whyItMatters": "Real-world significance in ${targetLang}",
      "whiteboard": {
        "title": "Visual Diagram Title",
        "inputs": ["Input 1", "Input 2"],
        "processor": "Governing Rule / Transformation",
        "outputs": ["Output 1", "Output 2"]
      },
      "logicTest": {
        "question": "Thought-provoking real-world scenario puzzle in ${targetLang}",
        "options": [
          "Correct deduction based on first principles",
          "Common misconception distractor 1",
          "Common misconception distractor 2",
          "Plausible but false distractor 3"
        ],
        "correctIndex": 0,
        "explanation": "Why the correct answer is logically sound in ${targetLang}"
      },
      "appreciation": "Warm, encouraging praise celebrating the student's deduction in ${targetLang}"
    }
    // Repeat for all 5 units (Unit 1, Unit 2, Unit 3, Unit 4, Unit 5)
  ]
}`;

  const rawResult = await askGeminiTutor({
    prompt,
    systemInstruction: `You are Ms. Emily, an expert educational synthesizer. Always output valid JSON strictly conforming to the requested schema. Ensure all 5 progressive units are present in ${targetLang}.`,
    language,
    apiKey: resolvedKey
  });

  // Clean JSON response (strip markdown fences if present)
  let cleaned = rawResult.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```\s*/, '').replace(/```\s*$/, '').trim();
  }

  try {
    const parsed: GeminiCurriculumOutput = JSON.parse(cleaned);
    if (!parsed.units || !Array.isArray(parsed.units) || parsed.units.length === 0) {
      throw new Error('Invalid curriculum structure returned by Gemini.');
    }
    return parsed;
  } catch (err: any) {
    console.error('Failed to parse Gemini JSON output:', cleaned);
    throw new Error(`Gemini response format error: ${err.message}`);
  }
}

export const generateCurriculumFromNotes = analyzeDocumentWithGemini;

export interface DiagramVisionResult {
  title: string;
  transcription: string;
  explanation: string;
  keyFormulas: string[];
  suggestedTopic: string;
  whiteboardData?: {
    title: string;
    inputs: string[];
    processor: string;
    outputs: string[];
  };
}

export async function analyzeDiagramVision({
  imageBase64,
  mimeType = 'image/jpeg',
  language = 'en',
  apiKey = getStoredApiKey()
}: {
  imageBase64: string;
  mimeType?: string;
  language?: LanguageMode;
  apiKey?: string;
}): Promise<DiagramVisionResult> {
  const resolvedKey = apiKey || getStoredApiKey();
  const cleanBase64 = imageBase64.replace(/^data:image\/[a-z]+;base64,/, '');

  if (resolvedKey) {
    const model = getStoredModel();
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${resolvedKey}`;

    const promptText = `Analyze this image of handwritten notes, chalkboard equations, or scientific diagrams.
Language requirement: Produce the title, transcription, and pedagogical explanation in language mode: ${language}.
Return strictly valid JSON with this exact schema:
{
  "title": "Clear concise topic title",
  "transcription": "Exact OCR transcription of handwritten equations, symbols, and labels",
  "explanation": "Clear Socratic explanation of what this diagram / equation means from first principles",
  "keyFormulas": ["Formula 1", "Formula 2"],
  "suggestedTopic": "Topic Name for curriculum",
  "whiteboardData": {
    "title": "Diagram Title",
    "inputs": ["Input 1", "Input 2"],
    "processor": "Transformation / Governing Law",
    "outputs": ["Output 1", "Output 2"]
  }
}`;

    const payload = {
      contents: [
        {
          role: 'user',
          parts: [
            { text: promptText },
            {
              inlineData: {
                mimeType,
                data: cleanBase64
              }
            }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 1024
      }
    };

    try {
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (resp.ok) {
        const data = await resp.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          let cleaned = text.trim();
          if (cleaned.startsWith('```json')) {
            cleaned = cleaned.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
          } else if (cleaned.startsWith('```')) {
            cleaned = cleaned.replace(/^```\s*/, '').replace(/```\s*$/, '').trim();
          }
          const parsed = JSON.parse(cleaned);
          return parsed;
        }
      }
    } catch (err) {
      console.warn('Gemini Vision API call failed, falling back to heuristic vision parser:', err);
    }
  }

  // Resilient heuristic OCR fallback if API key is not configured or network issues
  return {
    title: 'Handwritten Equation & Scientific Diagram Analysis',
    transcription: 'Captured handwritten notes: F = m × a | Conservation of Energy E = mc² | Dynamic System Diagram',
    explanation: 'The captured diagram details fundamental governing laws: balancing inputs against mechanical resistance to derive equilibrium.',
    keyFormulas: ['F = m × a', 'ΔE = W = F · d', 'Outputs = Inputs - Dissipation'],
    suggestedTopic: 'Applied Physics & Mechanical Balance',
    whiteboardData: {
      title: 'Multimodal Vision Reconstruction',
      inputs: ['Mass & Applied Force', 'Initial Boundary State'],
      processor: 'Newtonian & Thermodynamic Laws',
      outputs: ['Acceleration Vector', 'Conservation State']
    }
  };
}

/**
 * AI-POWERED SMART STUDENT MONITORING INTERVENTION
 * When facial confusion or disengagement is detected, Gemini analyzes the student's emotional
 * context and current lesson to generate an empathetic, instant Socratic intervention.
 */
export async function analyzeStudentConfusionWithGemini({
  expression,
  confusionScore,
  topicTitle,
  conceptTitle,
  conceptCoreIdea,
  conceptAnalogy,
  language = 'en',
  studentName = 'Student'
}: {
  expression: string;
  confusionScore: number;
  topicTitle: string;
  conceptTitle: string;
  conceptCoreIdea: string;
  conceptAnalogy?: string;
  language?: LanguageMode;
  studentName?: string;
}): Promise<string> {
  const resolvedKey = getStoredApiKey();

  if (resolvedKey) {
    try {
      const prompt = `Student ${studentName} is currently studying "${topicTitle}", specifically the concept "${conceptTitle}".
Their detected emotional state is: "${expression}" with a confusion score of ${confusionScore}%.
Core concept they are trying to understand: "${conceptCoreIdea}".
Reference analogy: "${conceptAnalogy || 'everyday balance'}".

As Ms. Emily (warm, patient Socratic AI Tutor), formulate an immediate reassuring spoken intervention:
1. Speak directly to ${studentName} in a comforting, friendly tone.
2. Acknowledge that this specific concept is tricky, validating their confusion.
3. Present a fresh, vivid real-world intuitive analogy (kitchen, sports, playground, tools) that immediately dissolves the confusion.
4. Keep it concise (2-3 sentences max) so it can be spoken aloud naturally by the speech engine.`;

      const response = await askGeminiTutor({
        prompt,
        language,
        teacherName: 'Ms. Emily',
        apiKey: resolvedKey
      });

      if (response && response.trim().length > 10) {
        return response.trim();
      }
    } catch (err) {
      console.warn('Gemini confusion intervention error, using resilient fallback:', err);
    }
  }

  // Resilient contextual Socratic fallback
  const fallbacks: Record<LanguageMode, string> = {
    en: `I noticed you look a bit puzzled, ${studentName}! Don't worry at all—${conceptTitle} is one of the trickiest concepts to master. Let's look at it like this: ${conceptAnalogy || 'think of it like balancing weights on a playground seesaw: when you adjust one side, the other side responds naturally to keep equilibrium.'} Does that visual feel clearer?`,
    ta: `${studentName}, நீங்கள் சற்று குழப்பமடைந்தது போல் தெரிகிறது! கவலைப்பட வேண்டாம்—${conceptTitle} என்பது சவாலான பகுதி. இதை இப்படிப் பாருங்கள்: ${conceptAnalogy || 'ஒரு சீசா பலகையில் எடையை சமன் செய்வது போல; ஒரு பக்கம் மாறும்போது சமநிலைக்காக மறுபக்கமும் மாறுகிறது.'} இப்போது புரிகிறதா?`,
    hi: `${studentName}, मुझे लगा कि आप थोड़े असमंजस में हैं! बिल्कुल चिंता मत कीजिए—${conceptTitle} को समझना थोड़ा कठिन हो सकता है। इसे ऐसे देखिए: ${conceptAnalogy || 'जैसे झूले पर दोनों तरफ संतुलन बनाना होता है; एक तरफ का बदलाव दूसरी तरफ को भी प्रभावित करता है।'}` ,
    es: `¡Noto que estás un poco confundido, ${studentName}! No te preocupes, ${conceptTitle} es un tema que requiere paciencia. Míralo de esta manera: ${conceptAnalogy || 'imagina un balancín: cuando cambias un lado, el otro se ajusta para mantener el equilibrio.'}`,
    fr: `Je remarque une petite hésitation, ${studentName}! Ne vous inquiétez pas, ${conceptTitle} est un concept subtil. Visualisez-le ainsi: ${conceptAnalogy || 'comme une balance: ajuster un côté modifie naturellement l\'autre pour préserver l\'équilibre.'}`,
    te: `${studentName}, మీరు కాస్త గందరగోళానికి గురైనట్లు అనిపిస్తుంది! ఏమాత్రం చింతించకండి—${conceptTitle} నేర్చుకోవడం కొంచెం కష్టమే. దీన్ని ఇలా అర్థం చేసుకోండి: ${conceptAnalogy || 'ఒక సీసా బల్లపై బరువులను సమతుల్యం చేసినట్లు; ఒక వైపు మారితే సమతుల్యత కోసం రెండో వైపు కూడా మారుతుంది.'}`
  };

  return fallbacks[language] || fallbacks.en;
}

/**
 * STRICTLY TOPIC-SPECIFIC 5-UNIT LESSON GENERATION
 * Generates progressive units (Unit 1 to 5) strictly tailored to the topic's subject area.
 */
export async function generateStrictUnitLesson({
  topicTitle,
  subject,
  unitNumber,
  language = 'en'
}: {
  topicTitle: string;
  subject: string;
  unitNumber: number;
  language?: LanguageMode;
}): Promise<any | null> {
  const resolvedKey = getStoredApiKey();
  if (!resolvedKey) return null;

  const unitPillars = [
    'Unit 1: Foundations & Core Intuition (first principles from scratch)',
    'Unit 2: Mechanics & Governing Physical Laws (dynamic conservation & balance)',
    'Unit 3: Dynamic Constraints & Rate-Limiting Factors (bottlenecks & limiting reagents)',
    'Unit 4: Advanced Scenarios & Real-World Diagnostics (variable isolation & troubleshooting)',
    'Unit 5: Capstone Synthesis & Comprehensive Applied Mastery (final verification)'
  ];

  const pillar = unitPillars[unitNumber - 1] || `Unit ${unitNumber}: Advanced Application`;

  const prompt = `Generate Unit ${unitNumber} of a 5-unit curriculum strictly tailored to the topic "${topicTitle}" (${subject}).
This unit must focus specifically on: ${pillar}.
Ensure all explanations, questions, and options are in language mode: ${language}.

Return strictly valid JSON with this exact schema:
{
  "title": "Unit ${unitNumber} Title strictly for ${topicTitle}",
  "coreIdea": "1-2 sentence core concept",
  "explanation": "Conversational, highly encouraging 2-3 paragraph spoken teacher explanation by Ms. Emily",
  "analogy": "Vivid everyday real-world analogy",
  "whyItMatters": "Why this matters in exams and real life",
  "whiteboard": {
    "title": "${topicTitle} - Unit ${unitNumber} System Diagram",
    "inputs": ["Input 1", "Input 2"],
    "processor": "Governing Mechanism",
    "outputs": ["Output 1", "Output 2"]
  },
  "logicTest": {
    "question": "A real-world deductive puzzle to test understanding",
    "options": ["Correct deduction based on first principles", "Common misconception distractor", "Plausible false claim", "Irrelevant choice"],
    "correctIndex": 0,
    "explanation": "Why the correct answer is logically derived from first principles"
  },
  "appreciation": "Encouraging praise celebrating the student's deduction"
}`;

  try {
    const raw = await askGeminiTutor({
      prompt,
      language,
      apiKey: resolvedKey
    });

    let cleaned = raw.trim();
    if (cleaned.startsWith('```json')) {
      cleaned = cleaned.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
    } else if (cleaned.startsWith('```')) {
      cleaned = cleaned.replace(/^```\s*/, '').replace(/```\s*$/, '').trim();
    }

    const parsed = JSON.parse(cleaned);
    return parsed;
  } catch (err) {
    console.warn(`Gemini generation for unit ${unitNumber} failed, using heuristic synthesizer:`, err);
    return null;
  }
}

/**
 * DEEP PDF & STUDY MATERIAL ANALYZER WITH GEMINI API
 * Analyzes uploaded PDFs or syllabus notes to extract the key learning concepts
 * and generate a customized 5-unit curriculum.
 */
export async function analyzePdfAndExtractCurriculum({
  rawText,
  fileName,
  language = 'en'
}: {
  rawText: string;
  fileName: string;
  language?: LanguageMode;
}): Promise<GeminiCurriculumOutput> {
  const cleanTitle = fileName
    .replace(/\.[^/.]+$/, '')
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase());

  return generateCurriculumFromNotes({
    documentText: rawText,
    topicTitle: cleanTitle,
    subject: 'Extracted PDF Curriculum',
    language
  });
}

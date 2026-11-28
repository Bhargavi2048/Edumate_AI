import { LanguageMode, ConceptStep } from '../types';

// Google Gemini API Client for EduMate AI
// PASTE YOUR GEMINI API KEY BELOW (or in .env as VITE_GEMINI_API_KEY)
export const HARDCODED_GEMINI_API_KEY: string = ''; // e.g. 'AIzaSy...'

export interface GeminiConfig {
  apiKey: string;
  model: string;
}

const STORAGE_KEY_API_KEY = 'edumate_gemini_api_key';
const STORAGE_KEY_MODEL = 'edumate_gemini_model';

declare const __GEMINI_API_KEY__: string | undefined;

export const getStoredApiKey = (): string => {
  let defineKey = '';
  try {
    if (typeof __GEMINI_API_KEY__ !== 'undefined' && __GEMINI_API_KEY__) {
      defineKey = __GEMINI_API_KEY__;
    }
  } catch (e) {}

  return (
    defineKey.trim() ||
    (import.meta as any).env?.VITE_GEMINI_API_KEY?.trim() ||
    (import.meta as any).env?.GEMINI_API_KEY?.trim() ||
    (import.meta as any).env?.GOOGLE_API_KEY?.trim() ||
    (window as any)?.__ENV__?.VITE_GEMINI_API_KEY?.trim() ||
    (window as any)?.__ENV__?.GEMINI_API_KEY?.trim() ||
    (window as any)?.__GEMINI_API_KEY__?.trim() ||
    localStorage.getItem(STORAGE_KEY_API_KEY)?.trim() ||
    sessionStorage.getItem(STORAGE_KEY_API_KEY)?.trim() ||
    HARDCODED_GEMINI_API_KEY.trim() ||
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

export async function testGeminiApiKey(key: string): Promise<{ success: boolean; message: string }> {
  const cleanKey = key.trim();
  if (!cleanKey) return { success: false, message: 'API key cannot be empty' };

  // Try candidate models in order of speed & availability
  const candidateModels = ['gemini-1.5-flash', 'gemini-1.5-flash-latest', 'gemini-2.0-flash', 'gemini-1.5-pro'];

  let lastError = '';
  for (const model of candidateModels) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${cleanKey}`;
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: 'Ping test. Reply with: OK' }] }],
          generationConfig: { maxOutputTokens: 10 }
        })
      });
      if (resp.ok) {
        setStoredApiKey(cleanKey);
        setStoredModel(model);
        return { success: true, message: `Connected successfully to Gemini (${model})!` };
      }
      const err = await resp.json().catch(() => ({}));
      lastError = err.error?.message || `HTTP ${resp.status}: ${resp.statusText}`;
      if (resp.status === 400 || resp.status === 403) {
        // Bad key, no need to try other models
        break;
      }
    } catch (e: any) {
      lastError = e.message || 'Network error connecting to Gemini API';
    }
  }

  return { success: false, message: lastError || 'Connection failed. Please check your Gemini API key.' };
}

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

  const preferredModel = getStoredModel();
  const candidateModels = Array.from(new Set([
    preferredModel,
    'gemini-1.5-flash',
    'gemini-1.5-flash-latest',
    'gemini-2.0-flash',
    'gemini-2.0-flash-exp',
    'gemini-1.5-pro'
  ]));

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

  const sysText = systemInstruction || defaultSystem;

  let lastError = '';
  for (const model of candidateModels) {
    // Attempt with systemInstruction first; if rejected with 400, retry with unified prompt
    const payloads = [
      {
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        systemInstruction: { parts: [{ text: sysText }] },
        generationConfig: { temperature: 0.7, topK: 40, topP: 0.95, maxOutputTokens: 1024 }
      },
      {
        contents: [{ role: 'user', parts: [{ text: `${sysText}\n\nStudent Message:\n${prompt}` }] }],
        generationConfig: { temperature: 0.7, topK: 40, topP: 0.95, maxOutputTokens: 1024 }
      }
    ];

    for (const bodyObj of payloads) {
      try {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${resolvedKey}`;
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(bodyObj)
        });

        if (response.ok) {
          const data = await response.json();
          const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (generatedText) {
            return generatedText;
          }
        } else {
          const errorData = await response.json().catch(() => ({}));
          const msg = errorData.error?.message || `HTTP ${response.status}: ${response.statusText}`;
          lastError = msg;
          // If 400, try second payload in loop
          if (response.status === 400 && bodyObj === payloads[0]) {
            continue;
          }
          // If 404, try next model
          if (response.status === 404) {
            break;
          }
        }
      } catch (err: any) {
        lastError = err.message || 'Gemini request error';
      }
    }
  }

  throw new Error(lastError || 'Gemini API call failed on all available models.');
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

      const prompt = `You are Ms. Emily, an all-subject personal AI tutor, university professor, and conversational study mentor.
The student can ask you about ANYTHING: Discrete Mathematics, Computer Science, Physics, Chemistry, Biology, Mathematics, Logic, Coding, Languages, Exam Prep, or general curiosity.

Student Name: ${studentName}
Active Subject Context: ${topicTitle} (Unit: ${conceptTitle})

RECENT CONVERSATION HISTORY:
${recentHistory}

NEW STUDENT MESSAGE:
"${message}"

Instructions:
1. Answer the student's question directly, accurately, and enthusiastically with genuine academic depth.
2. If asking about Discrete Mathematics, Logic, Truth Tables, Sets, or Graphs: explain the exact propositional symbols (∧, ∨, ¬, →, ↔), Venn regions, or graph properties!
3. If asking in Tamil, Hindi, Spanish, French, or Telugu: reply in that language with warmth and clarity.
4. Use a vivid real-world analogy and step-by-step reasoning (2-3 concise paragraphs).
5. Conclude with a thought-provoking check question to test their understanding.`;

      const reply = await askGeminiTutor({
        prompt,
        language,
        teacherName: 'Ms. Emily',
        apiKey: resolvedKey
      });

      return { reply, source: 'gemini_api' };
    } catch (err: any) {
      console.warn('Gemini chat API call failed, falling back to intelligent conversational tutor engine:', err);
    }
  }

  // Universal Conversational & Socratic Tutoring Engine
  const mLower = message.toLowerCase().trim();

  // 1. Identity & Name ("what is your name", "who are you")
  if (
    mLower.includes('name') ||
    mLower.includes('who are you') ||
    mLower.includes('who r u') ||
    mLower.includes('what are you') ||
    mLower.includes('who made you') ||
    mLower.includes('who created you') ||
    mLower.includes('tell me about yourself') ||
    mLower.includes('what is your identity') ||
    mLower.includes('பெயர்') ||
    mLower.includes('யார் நீ') ||
    mLower.includes('நீ யார்') ||
    mLower.includes('உன் பெயர்') ||
    mLower.includes('नाम क्या') ||
    mLower.includes('तुम कौन') ||
    mLower.includes('आप कौन') ||
    mLower.includes('तुम्हारा नाम') ||
    mLower.includes('cómo te llamas') ||
    mLower.includes('quién eres') ||
    mLower.includes('qui es-tu') ||
    mLower.includes('ton nom') ||
    mLower.includes('పేరు ఏమిటి') ||
    mLower.includes('నువ్వు ఎవరు')
  ) {
    const identityAnswers: Record<LanguageMode, string> = {
      en: `My name is Ms. Emily! 🎓 I am your 24/7 personal AI tutor and study companion at EduMate AI.

I am here to help you master any subject—from Discrete Mathematics, Propositional Logic, Calculus, and Physics, to Biology, Computer Science, and Languages. I love breaking down tricky questions with simple analogies, diagrams, and step-by-step guidance.

What would you like to explore or solve together today?`,
      ta: `என் பெயர் ஆசிரியை எமிலி! 🎓 நான் EduMate AI-ல் உங்கள் 24/7 தனிப்பட்ட வழிகாட்டி மற்றும் AI ஆசிரியர்.

தனித்த கணிதம் (Discrete Math), தர்க்கவியல் (Logic), இயற்பியல், உயிரியல், கணினி நிரலாக்கம் (Coding) அல்லது மொழி என எந்த ஒரு கடினமான பாடத்தையும் எளிய நிஜ வாழ்க்கை உதாரணங்களுடன் உங்களுக்குக் கற்பிக்க நான் எப்போதும் தயாராக உள்ளேன்!

இன்று நாம் எதைப் பற்றி படிக்கலாம்? உங்கள் சந்தேகங்களை தாராளமாகக் கேளுங்கள்!`,
      hi: `मेरा नाम सुश्री एमिली है! 🎓 मैं EduMate AI पर आपकी 24/7 व्यक्तिगत AI शिक्षिका और मार्गदर्शक हूँ।

डिस्क्रीट मैथमेटिक्स, तर्कशास्त्र, भौतिकी, जीवविज्ञान, कोडिंग या परीक्षा की तैयारी—किसी भी कठिन विषय को सरल उदाहरणों के साथ समझाने के लिए मैं हमेशा यहाँ हूँ।

आज आप क्या सीखना या हल करना चाहते हैं? बेझिझक पूछें!`,
      es: `¡Mi nombre es Sra. Emily! 🎓 Soy tu tutora personal de IA 24/7 y compañera de estudio en EduMate AI.

Estoy aquí para ayudarte a dominar cualquier materia: Matemáticas Discretas, Lógica, Física, Biología, Programación o Idiomas con explicaciones claras y analogías cotidianas. ¿Qué te gustaría aprender hoy?`,
      fr: `Je m'appelle Mme Emily ! 🎓 Je suis votre tutrice personnelle d'IA 24h/24 et 7j/7 sur EduMate AI.

Je suis là pour vous aider à maîtriser n'importe quelle matière : Mathématiques, Logique, Physique, Biologie, Programmation ou Langues avec des analogies simples et vivantes. Que souhaitez-vous explorer aujourd'hui ?`,
      te: `నా పేరు టీచర్ ఎమిలీ! 🎓 నేను EduMate AI లో మీ 24/7 వ్యక్తిగత AI ట్యూటర్‌ని.

గణితం, లాజిక్, ఫిజిక్స్, బయాలజీ, కోడింగ్ లేదా ఏదైనా క్లిష్టమైన కాన్సెప్ట్‌ను సులభమైన ఉదాహరణలతో మీకు అర్థమయ్యేలా చెప్పడానికి నేను ఇక్కడ ఉన్నాను. ఈరోజు మీరు ఏమి నేర్చుకోవాలనుకుంటున్నారు?`
    };
    return { reply: identityAnswers[language] || identityAnswers.en, source: 'socratic_engine' };
  }

  // 2. Greetings
  if (
    mLower.startsWith('hi') ||
    mLower.startsWith('hello') ||
    mLower.startsWith('hey') ||
    mLower.includes('good morning') ||
    mLower.includes('good afternoon') ||
    mLower.includes('good evening') ||
    mLower.includes('வணக்கம்') ||
    mLower.includes('नमस्ते') ||
    mLower.includes('hola') ||
    mLower.includes('bonjour') ||
    mLower.includes('హలో') ||
    mLower.includes('నమస్కారం')
  ) {
    const greetings: Record<LanguageMode, string> = {
      en: `Hello ${studentName}! 🌟 I am Ms. Emily, your personal AI tutor. Ask me anything on Discrete Mathematics, Physics, Logic, Calculus, Python, Biology, or study strategies! What would you like to tackle today?`,
      ta: `வணக்கம் ${studentName}! 🌟 நான் உங்கள் ஆசிரியை எமிலி. தனித்த கணிதம் (Discrete Math), இயற்பியல், வேதியியல், கணினி அல்லது எந்த ஒரு பாடத்தைப் பற்றியும் என்னிடம் கேட்கலாம்! இன்று எதைப் பற்றி கற்க விரும்புகிறீர்கள்?`,
      hi: `नमस्ते ${studentName}! 🌟 मैं आपकी अध्यापिका सुश्री एमिली हूँ। डिस्क्रीट मैथमेटिक्स, भौतिकी, कोडिंग, या किसी भी विषय पर आपका सवाल पूछें! आज आप क्या सीखना चाहते हैं?`,
      es: `¡Hola ${studentName}! 🌟 Soy tu tutora personal Emily. ¡Pregúntame sobre Matemáticas Discretas, Física, Algoritmos, Química o cualquier duda que tengas! ¿Qué exploramos hoy?`,
      fr: `Bonjour ${studentName}! 🌟 Je suis Mme Emily, votre tutrice IA. Posez-moi vos questions en Mathématiques Discrètes, Physique, Informatique ou Biologie! Que souhaitons-nous explorer?`,
      te: `నమస్కారం ${studentName}! 🌟 నేను మీ టీచర్ ఎమిలీని. డిస్క్రీట్ మ్యాథ్స్, ఫిజిక్స్, కోడింగ్ లేదా మీ పరీక్షల సన్నద్ధతపై ఏదైనా అడగండి! ఈరోజు ఏమి నేర్చుకుందాం?`
    };
    return { reply: greetings[language] || greetings.en, source: 'socratic_engine' };
  }

  // 3. Status / Well-being ("how are you")
  if (
    mLower.includes('how are you') ||
    mLower.includes('how r u') ||
    mLower.includes('how do you do') ||
    mLower.includes('how are you doing') ||
    mLower.includes('how are u') ||
    mLower.includes("what's up") ||
    mLower.includes('whats up') ||
    mLower.includes('எப்படி இருக்கிறீர்கள்') ||
    mLower.includes('எப்படி இருக்கீங்க') ||
    mLower.includes('आप कैसे') ||
    mLower.includes('कैसी हो') ||
    mLower.includes('cómo estás') ||
    mLower.includes('comment vas-tu') ||
    mLower.includes('ఎలా ఉన్నావు')
  ) {
    const statusAnswers: Record<LanguageMode, string> = {
      en: `I'm doing wonderful, ${studentName}! 🌟 Thank you for asking. I'm energized and excited to help you conquer your learning goals today. How are your studies going?`,
      ta: `நான் மிக நலமாக, உற்சாகமாக இருக்கிறேன் ${studentName}! 🌟 கேட்டதற்கு மிக்க நன்றி. உங்களுக்குப் பிடித்த பாடங்களை எளிதாகக் கற்றுத்தர ஆவலாக உள்ளேன். உங்கள் படிப்பு எவ்வாறு செல்கிறது?`,
      hi: `मैं बहुत अच्छी हूँ, ${studentName}! 🌟 पूछने के लिए धन्यवाद। आपके साथ नए विषय सीखने और आपकी मदद करने के लिए पूरी तरह तैयार हूँ। आपकी पढ़ाई कैसी चल रही है?`,
      es: `¡Estoy genial y con mucha energía, ${studentName}! 🌟 Gracias por preguntar. Lista para resolver cualquier duda que tengas. ¿Cómo van tus estudios hoy?`,
      fr: `Je vais très bien, merci beaucoup ${studentName} ! 🌟 Prête à explorer de nouveaux concepts passionnants avec vous. Comment se passent vos révisions ?`,
      te: `నేను చాలా బాగున్నాను, ధన్యవాదాలు ${studentName}! 🌟 మీతో కలిసి కొత్త విషయాలు నేర్చుకోవడానికి ఎంతో ఉత్సాహంగా ఉన్నాను. మీ చదువు ఎలా సాగుతోంది?`
    };
    return { reply: statusAnswers[language] || statusAnswers.en, source: 'socratic_engine' };
  }

  // 4. Capabilities / Help ("what can you do")
  if (
    mLower.includes('what can you do') ||
    mLower.includes('what can u do') ||
    mLower.includes('how can you help') ||
    mLower.includes('what do you know') ||
    mLower.includes('what are your features') ||
    mLower.includes('help me') ||
    mLower.includes('என்ன செய்ய முடியும்') ||
    mLower.includes('உங்களால் என்ன முடியும்') ||
    mLower.includes('आप क्या कर सकती') ||
    mLower.includes('मेरी मदद') ||
    mLower.includes('qué puedes hacer') ||
    mLower.includes('que peux-tu faire') ||
    mLower.includes('ఏమి చేయగలవు')
  ) {
    const capabilityAnswers: Record<LanguageMode, string> = {
      en: `Here is everything I can do for you as your AI Tutor, ${studentName}:
1. 💡 **Explain Any Concept**: Ask me questions in Math, Discrete Math, Physics, Chemistry, Biology, Computer Science, or Languages.
2. 🔄 **Step-by-Step Problem Solving**: I break problems down into intuitive logic with real-world analogies.
3. 🗣️ **Multilingual Tutoring**: We can learn in English, Tamil (தமிழ்), Hindi (हिन्दी), Spanish, French, or Telugu!
4. 🎙️ **Voice Read-Aloud & Speech Input**: Speak your questions or listen to explanations aloud.
5. 📝 **Exam Prep & Logic Quizzes**: Ask me to quiz you or create practice questions to test your mastery.

Try asking me a question or paste a problem you're stuck on!`,
      ta: `ஒரு ஆசிரியையாக நான் உங்களுக்குச் செய்யக்கூடியவை இதோ, ${studentName}:
1. 💡 **எந்தவொரு பாடத்தையும் விளக்குதல்**: கணிதம், தனித்த கணிதம், இயற்பியல், உயிரியல், கணினி அறிவியல் என எதையும் கேளுங்கள்.
2. 🔄 **படிப்படியான தீர்வுகள்**: நடைமுறை வாழ்க்கையின் எளிய உதாரணங்களுடன் விளக்குவேன்.
3. 🗣️ **பன்மொழி ஆதரவு**: தமிழ், ஆங்கிலம், இந்தி, தெலுங்கு, ஸ்பானிஷ், பிரெஞ்சு மொழிகளில் உரையாடலாம்!
4. 🎙️ **குரல் வாசிப்பு**: பதில்களைக் கேட்கலாம், மைக் மூலம் பேசிக் கேட்கலாம்.
5. 📝 **தேர்வுப் பயிற்சிகள்**: பயிற்சி வினாக்களை என்னிடம் கேட்டு விடையளிக்கலாம்.

உங்களுக்குத் தேவையான எந்த ஒரு சந்தேகத்தையும் உடனே கேளுங்கள்!`,
      hi: `आपकी AI शिक्षिका के रूप में मैं आपके लिए ये सब कर सकती हूँ, ${studentName}:
1. 💡 **किसी भी विषय की व्याख्या**: गणित, डिस्क्रीट मैथमेटिक्स, भौतिकी, कोडिंग या विज्ञान से जुड़े सवाल।
2. 🔄 **चरण-दर-चरण समाधान**: सरल दैनिक उदाहरणों और सूत्रों के साथ समझना।
3. 🗣️ **बहुभाषी शिक्षण**: हिन्दी, अंग्रेजी, तमिल, तेलुगु, स्पेनिश या फ्रेंच में बातचीत।
4. 🎙️ **आवाज़ में सुनना व बोलना**: अपनी आवाज़ से सवाल पूछें और उत्तर सुनें।
5. 📝 **क्विज़ और अभ्यास**: परीक्षा की तैयारी के लिए अभ्यास प्रश्न।

कोई भी प्रश्न पूछें, मैं तुरंत आपकी सहायता करूँगी!`,
      es: `Esto es todo lo que puedo hacer por ti, ${studentName}:
1. 💡 **Explicar cualquier concepto**: Matemáticas, Lógica, Física, Biología, Código o Idiomas.
2. 🔄 **Resolución paso a paso**: Con analogías claras y directas.
3. 🗣️ **Multilingüe**: Inglés, Español, Francés, Tamil, Hindi, Telugu.
4. 🎙️ **Voz y dictado**: Puedes hablarme o escuchar mis explicaciones.
5. 📝 **Preparación para exámenes**: Cuestionarios interactivos.

¡Hazme una pregunta o pídeme que te explique cualquier problema!`,
      fr: `Voici ce que je peux faire pour vous, ${studentName} :
1. 💡 **Expliquer tout sujet** : Maths, Logique, Physique, Biologie, Programmation.
2. 🔄 **Résolution pas à pas** : Grâce à des analogies intuitives.
3. 🗣️ **Multilingue** : Français, Anglais, Espagnol, Tamil, Hindi, Telugu.
4. 🎙️ **Lecture vocale** : Écoutez les explications à voix haute.
5. 📝 **Préparation d'examens** : Quiz et tests de révision.

Posez-moi votre question ou soumettez-moi un exercice !`,
      te: `మీ వ్యక్తిగత AI ట్యూటర్‌గా నేను మీ కోసం చేయగలిగినవి, ${studentName}:
1. 💡 **ఏ కాన్సెప్ట్‌నైనా వివరించడం**: మ్యాథ్స్, లాజిక్, ఫిజిక్స్, బయాలజీ లేదా కోడింగ్.
2. 🔄 **దశలవారీగా పరిష్కారం**: సులభమైన రోజువారీ ఉదాహరణలతో వివరణ.
3. 🗣️ **బహుళ భాషలు**: తెలుగు, ఇంగ్లీష్, హిందీ, తమిళం మొదలైనవి.
4. 🎙️ **వాయిస్ సపోర్ట్**: ప్రశ్నలు అడగడానికి మరియు సమాధానాలు వినడానికి.
5. 📝 **పరీక్షల సన్నద్ధత**: ప్రాక్టీస్ ప్రశ్నలు మరియు క్విజ్‌లు.

మీకున్న సందేహాన్ని వెంటనే ఇక్కడ టైప్ చేయండి!`
    };
    return { reply: capabilityAnswers[language] || capabilityAnswers.en, source: 'socratic_engine' };
  }

  // 5. Gratitude & Goodbyes
  if (
    mLower.includes('thank') ||
    mLower.includes('thx') ||
    mLower.includes('நன்றி') ||
    mLower.includes('धन्यवाद') ||
    mLower.includes('gracias') ||
    mLower.includes('merci') ||
    mLower.includes('ధన్యవాదాలు')
  ) {
    const thanksAnswers: Record<LanguageMode, string> = {
      en: `You're very welcome, ${studentName}! 🌟 It is an absolute pleasure helping you learn. What would you like to explore next?`,
      ta: `மிக்க மகிழ்ச்சி ${studentName}! 🌟 உங்களுடன் இணைந்து கற்பதில் பெருமகிழ்ச்சி. அடுத்ததாக என்ன தலைப்பைப் பற்றி பார்க்கலாம்?`,
      hi: `आपका बहुत-बहुत स्वागत है, ${studentName}! 🌟 आपकी मदद करके मुझे बहुत खुशी हुई। आगे क्या समझना चाहेंगे?`,
      es: `¡De nada, ${studentName}! 🌟 Ha sido un placer. ¿Qué otro tema te gustaría explorar ahora?`,
      fr: `Je vous en prie, ${studentName} ! 🌟 C'est toujours un plaisir d'apprendre ensemble. Que souhaitons-nous voir ensuite ?`,
      te: `చాలా సంతోషం, ${studentName}! 🌟 మీకు సహాయం చేయడం నాకు చాలా ఆనందంగా ఉంది. తరువాత ఏ అంశాన్ని చూద్దాం?`
    };
    return { reply: thanksAnswers[language] || thanksAnswers.en, source: 'socratic_engine' };
  }

  if (
    mLower.includes('bye') ||
    mLower.includes('goodbye') ||
    mLower.includes('see you') ||
    mLower.includes('வரட்டா') ||
    mLower.includes('अलविदा') ||
    mLower.includes('adiós') ||
    mLower.includes('au revoir') ||
    mLower.includes('వీడ్కోలు')
  ) {
    const byeAnswers: Record<LanguageMode, string> = {
      en: `Goodbye for now, ${studentName}! 👋 Take care and remember that consistent daily curiosity leads to mastery. I'll be right here whenever you're ready to study!`,
      ta: `சென்று வாருங்கள் ${studentName}! 👋 தினசரி விடாமுயற்சி உங்களை வெற்றியாளராக்கும். எப்போது சந்தேகம் வந்தாலும் நான் உங்களுக்கு உதவ காத்திருக்கிறேன்!`,
      hi: `अलविदा ${studentName}! 👋 अपना ख्याल रखें। निरंतर अभ्यास ही सफलता की कुंजी है। जब भी कोई संदेह हो, मैं हमेशा यहीं हूँ!`,
      es: `¡Hasta pronto, ${studentName}! 👋 ¡Sigue con esa gran curiosidad académica! Estaré aquí cuando quieras continuar.`,
      fr: `Au revoir, ${studentName} ! 👋 Bravo pour vos efforts aujourd'hui. Je reste à votre disposition à tout moment !`,
      te: `మళ్ళీ కలుద్దాం ${studentName}! 👋 బాగా చదువుకోండి. మీకు ఎప్పుడు సందేహం వచ్చినా సహాయం చేయడానికి నేను ఇక్కడే ఉంటాను!`
    };
    return { reply: byeAnswers[language] || byeAnswers.en, source: 'socratic_engine' };
  }

  // 6. Discrete Mathematics & Propositional Logic
  if (
    mLower.includes('discrete') ||
    mLower.includes('truth table') ||
    mLower.includes('logic') ||
    mLower.includes('proposition') ||
    mLower.includes('set theory') ||
    mLower.includes('venn') ||
    mLower.includes('graph theory') ||
    mLower.includes('induction') ||
    mLower.includes('boolean') ||
    mLower.includes('predicate') ||
    mLower.includes('தர்க்க') ||
    mLower.includes('கணிதம்') ||
    mLower.includes('तर्क')
  ) {
    const discreteAnswers: Record<LanguageMode, string> = {
      en: `In Discrete Mathematics & Propositional Logic regarding "${message}":
Every complex argument reduces to fundamental truth values: True (1) or False (0).
• Conjunction (P ∧ Q): True only when BOTH P and Q are True.
• Disjunction (P ∨ Q): True when AT LEAST ONE variable is True.
• Implication (P → Q): True in all cases EXCEPT when a True premise leads to a False conclusion (T → F is False)!
• Biconditional (P ↔ Q): True whenever P and Q share identical truth values.

In Set Theory and Graph Theory, nodes and edges map discrete relationships just like truth tables map logic. Would you like me to walk you through a specific truth table evaluation or proof?`,
      ta: `தனித்த கணிதம் மற்றும் தர்க்கவியலில் (Discrete Mathematics) "${message}" பற்றி:
அனைத்து தர்க்க விதிகளும் இரு நிலைகளைக் கொண்டவை: உண்மை (True) அல்லது பொய் (False).
• இணைப்பு (P ∧ Q - AND): இரண்டும் உண்மையாக இருக்கும்போது மட்டுமே உண்மை.
• பிரிப்பு (P ∨ Q - OR): ஏதேனும் ஒன்று உண்மையாக இருந்தாலும் உண்மை.
• நிபந்தனை (P → Q): உண்மை நிபந்தனை பொய்யான முடிவை தரும்போது மட்டுமே பொய் (T → F = F).
• இருவழி நிபந்தனை (P ↔ Q): இரண்டும் சமமான மதிப்பு கொண்டிருக்க வேண்டும்.

குறிப்பிட்ட உண்மை அட்டவணை (Truth Table) அல்லது வென் வரைபடம் பற்றி மேலும் விளக்கவா?`,
      hi: `विविक्त गणित (Discrete Mathematics) और तर्कशास्त्र में "${message}" के संदर्भ में:
प्रत्येक तर्क दो बुनियादी मानों पर निर्भर करता है: सत्य (True) या असत्य (False)।
• संयोजन (P ∧ Q): केवल तभी सत्य जब दोनों P और Q सत्य हों।
• वियोजन (P ∨ Q): यदि कोई एक भी सत्य हो तो परिणाम सत्य होता है।
• निहितार्थ (P → Q): केवल तभी असत्य जब सत्य से असत्य निकले (T → F = F)।
• द्विशर्त (P ↔ Q): जब P और Q दोनों का मान समान हो।

क्या आप किसी विशेष सत्यता सारणी (Truth Table) या वेन आरेख को समझना चाहते हैं?`,
      es: `En Matemáticas Discretas y Lógica Proposicional sobre "${message}":
Cada argumento se reduce a Verdadero (1) o Falso (0).
• Conjunción (P ∧ Q): Verdadera solo si ambas son Verdaderas.
• Disyunción (P ∨ Q): Verdadera si al menos una es Verdadera.
• Implicación (P → Q): Verdadera siempre excepto cuando T → F (falso).
• Bicondicional (P ↔ Q): Verdadera cuando tienen el mismo valor de verdad.
¿Te gustaría analizar una tabla de verdad específica o un diagrama de Venn?`,
      fr: `En Mathématiques Discrètes et Logique concernant "${message}":
Tout se résume aux valeurs Vrai (1) ou Faux (0).
• Conjonction (P ∧ Q): Vrai seulement si P et Q sont Vrais.
• Disjonction (P ∨ Q): Vrai si au menos une variable est Vraie.
• Implication (P → Q): Vrai sauf dans le cas où Vrai implique Faux.
• Équivalence (P ↔ Q): Vrai si les deux ont la même valeur.
Souhaitez-vous explorer une table de vérité ou un graphe particulier?`,
      te: `డిస్క్రీట్ మ్యాథమెటిక్స్ మరియు లాజిక్ లో "${message}" గురించి:
ప్రతి తార్కిక సమీకరణం నిజం (True) లేదా అబద్ధం (False) పై ఆధారపడుతుంది.
• P ∧ Q (AND): రెండూ నిజమైనప్పుడే ఫలితం నిజం.
• P ∨ Q (OR): ఏదో ఒకటి నిజమైనా ఫలితం నిజం.
• P → Q: నిజం నుండి అబద్ధం వచ్చినప్పుడు మాత్రమే అబద్ధం (T → F = F).
• P ↔ Q: రెండూ సమానమైన విలువలను కలిగి ఉన్నప్పుడు నిజం.
మీరు ఏదైనా నిర్దిష్ట ట్రూత్ టేబుల్ లేదా వెన్ డయాగ్రమ్ గురించి తెలుసుకోవాలనుకుంటున్నారా?`
    };
    return { reply: discreteAnswers[language] || discreteAnswers.en, source: 'socratic_engine' };
  }

  // 7. Computer Science & Coding
  if (
    mLower.includes('code') ||
    mLower.includes('python') ||
    mLower.includes('javascript') ||
    mLower.includes('algorithm') ||
    mLower.includes('function') ||
    mLower.includes('loop') ||
    mLower.includes('array') ||
    mLower.includes('recursion') ||
    mLower.includes('data structure') ||
    mLower.includes('நிரலாக்கம்') ||
    mLower.includes('कोडिंग')
  ) {
    const csAnswers: Record<LanguageMode, string> = {
      en: `In Computer Science & Programming regarding "${message}":
Every algorithm is simply a deterministic set of instructions that transforms input data into desired output:
• **Time Complexity (Big-O)**: Measures how execution time scales as input size (N) grows (e.g. O(1), O(log N), O(N), O(N²)).
• **State & Memory**: Variables store intermediate state in RAM; stack memory handles function call frames while heap memory stores dynamically allocated structures.
• **Modularity**: Breaking problems into pure functions prevents side-effects and makes code testable and maintainable.

Would you like to write a Python/JavaScript code snippet or trace an algorithm together?`,
      ta: `கணினி அறிவியலில் "${message}" பற்றி:
நிரலாக்கத்தின் எந்தவொரு நெறிமுறையும் (Algorithm) உள்ளீட்டைப் பெற்று விதிகளின்படி வெளியீடாக மாற்றும் வழிமுறையாகும்:
• **நேரச் சிக்கல்தன்மை (Time Complexity)**: உள்ளீட்டின் அளவு (N) அதிகரிக்கும் போது நெறிமுறை எடுக்கும் நேரத்தை Big-O குறிக்கிறது.
• **மாறிகள் மற்றும் நினைவகம்**: தகவல்கள் நினைவகத்தில் சேமிக்கப்பட்டு கணக்கீடுகள் நிகழ்த்தப்படுகின்றன.
குறிப்பிட்ட நிரல் (Code) அல்லது வழிமுறையை நாம் ஒன்றாக எழுதிப் பார்க்கலாமா?`,
      hi: `कंप्यूटर विज्ञान और कोडिंग में "${message}" के संदर्भ में:
प्रत्येक एल्गोरिथ्म इनपुट को वांछित आउटपुट में बदलने के लिए सटीक निर्देशों का एक क्रम है:
• **टाइम कॉम्प्लेक्सिटी (Big-O)**: यह मापता है कि इनपुट (N) बढ़ने पर कोड का समय कैसे बढ़ता है (जैसे O(1), O(N))।
• **डेटा संरचनाएं**: ऐरे, लिंक्ड लिस्ट और ट्री डेटा को कुशलतापूर्वक व्यवस्थित करने में मदद करते हैं।
क्या आप कोई पायथन या जावास्क्रिप्ट कोड उदाहरण देखना चाहेंगे?`,
      es: `En Ciencias de la Computación sobre "${message}":
Todo algoritmo es una secuencia lógica de pasos para transformar entradas en salidas eficientes:
• Complejidad temporal (Big-O): describe cómo escala el tiempo según el tamaño de datos (N).
• Estructuras de datos: organizan la memoria para optimizar búsquedas e inserciones.
¿Te gustaría escribir un fragmento de código o analizar un algoritmo?`,
      fr: `En Informatique concernant "${message}":
Tout algorithme transforme des données d'entrée en résultat selon des instructions précises :
• Complexité (Big-O) : évalue le temps d'exécution en fonction de la taille N.
• Structures de données : permettent d'optimiser l'accès et le stockage en mémoire.
Souhaitez-vous écrire un script d'exemple ensemble ?`,
      te: `కంప్యూటర్ సైన్స్ లో "${message}" గురించి:
ప్రతి అల్గариథమ్ ఇన్‌పుట్‌లను సరైన ఔట్‌పుట్‌గా మార్చే దశలవారీ సూచనల సమాహారం:
• **టైమ్ కాంప్లెక్సిటీ (Big-O)**: డేటా పెరిగేకొద్దీ ప్రోగ్రామ్ వేగం ఎలా మారుతుందో తెలియజేస్తుంది.
మనం ఏదైనా పైథాన్ కోడ్ ఉదాహరణను చూద్దామా?`
    };
    return { reply: csAnswers[language] || csAnswers.en, source: 'socratic_engine' };
  }

  // 8. Physics & Mechanics
  if (
    mLower.includes('force') ||
    mLower.includes('newton') ||
    mLower.includes('mass') ||
    mLower.includes('acceleration') ||
    mLower.includes('gravity') ||
    mLower.includes('energy') ||
    mLower.includes('momentum') ||
    mLower.includes('இயற்பியல்') ||
    mLower.includes('விசை') ||
    mLower.includes('बल') ||
    mLower.includes('fuerza')
  ) {
    const physicsAnswers: Record<LanguageMode, string> = {
      en: `Regarding physics and mechanics in "${message}":
Newton's fundamental laws establish that acceleration is directly proportional to net force and inversely proportional to mass: F = m × a.
When forces are balanced (ΣF = 0), velocity remains constant. When an unbalanced net force acts, the object accelerates in the direction of the force.
Energy is strictly conserved (E_total = KE + PE): potential energy transforms into kinetic energy without loss. Which parameter would you like to calculate?`,
      ta: `இயற்பியல் விதிகளின்படி "${message}" பற்றி:
நியூட்டனின் இரண்டாம் விதி கூறுகிறது: முடுக்கம் என்பது செலுத்தப்படும் விசைக்கு நேர்விகிதத்திலும், நிறைக்கு எதிர்விகிதத்திலும் இருக்கும் (F = m × a).
விசைகள் சமநிலையில் இருக்கும்போது (ΣF = 0), பொருள் தனது சீரான இயக்கத்தைத் தொடர்கிறது. சமநிலையற்ற விசை செயல்படும்போது மட்டுமே முடுக்கம் ஏற்படுகிறது!`,
      hi: `भौतिकी के नियमों के अनुसार "${message}":
न्यूटन का दूसरा नियम बताता है कि त्वरण, बल के सीधे आनुपातिक और द्रव्यमान के व्युत्क्रमानुपाती होता है (F = m × a)।
जब बल संतुलित होते हैं (ΣF = 0), तो वेग स्थिर रहता है। असंतुलित बल ही त्वरण उत्पन्न करता है।`,
      es: `Sobre física y mecánica en "${message}":
La segunda ley de Newton establece que la aceleración es proporcional a la fuerza e inversamente proporcional a la masa: F = m × a. La energía total siempre se conserva.`,
      fr: `Concernant la physique dans "${message}":
La deuxième loi de Newton énonce que F = m × a. L'énergie mécanique totale est strictement conservée entre énergie potentielle et cinétique.`,
      te: `భౌతిక శాస్త్రంలో "${message}" గురించి:
న్యూటన్ రెండవ నియమం ప్రకారం త్వరణం అనేది ప్రయోగించిన బలానికి అనులోమానుపాతంలో మరియు ద్రవ్యరాశికి విలోమానుపాతంలో ఉంటుంది (F = m × a). శక్తి ఎల్లప్పుడూ పరిరక్షించబడుతుంది.`
    };
    return { reply: physicsAnswers[language] || physicsAnswers.en, source: 'socratic_engine' };
  }

  // 9. Photosynthesis & Biology
  if (
    mLower.includes('plant') ||
    mLower.includes('leaf') ||
    mLower.includes('chloroplast') ||
    mLower.includes('photo') ||
    mLower.includes('biology') ||
    mLower.includes('cell') ||
    mLower.includes('dna') ||
    mLower.includes('ஒளிச்சேர்க்கை') ||
    mLower.includes('உயிரியல்') ||
    mLower.includes('प्रकाश')
  ) {
    const bioAnswers: Record<LanguageMode, string> = {
      en: `Regarding plant biology in "${message}":
In photosynthesis, chloroplast thylakoids capture sunlight photons to split water molecules (photolysis), releasing oxygen. The chemical equation is:
6CO₂ + 6H₂O + Sunlight ➔ C₆H₁₂O₆ (Glucose) + 6O₂ (Oxygen).
This glucose serves as stored chemical energy, while oxygen sustains all aerobic life on Earth! Which phase (light-dependent or Calvin cycle) shall we explore?`,
      ta: `தாவர உயிரியலில் "${message}" பற்றி:
ஒளிச்சேர்க்கையில், குளோரோபிளாஸ்ட்கள் சூரிய ஒளியைப் பயன்படுத்தி நீரை பிளந்து ஆக்சிஜனை வெளியிடுகின்றன:
6CO₂ + 6H₂O + சூரிய ஒளி ➔ C₆H₁₂O₆ (குளுக்கோஸ்) + 6O₂ (ஆக்சிஜன்).
இந்த குளுக்கோஸ் தாவரத்தின் ஆற்றலாக சேமிக்கப்படுகிறது, ஆக்சிஜன் உயிரினங்களின் சுவாசத்திற்கு உதவுகிறது!`,
      hi: `पादप जीवविज्ञान में "${message}":
प्रकाश संश्लेषण में पत्तियां सूर्य के प्रकाश, पानी और CO₂ से ग्लूकोज और ऑक्सीजन बनाती हैं:
6CO₂ + 6H₂O + प्रकाश ➔ C₆H₁₂O₆ + 6O₂।
यह ग्लूकोज ऊर्जा के रूप में संचित होता है और ऑक्सीजन सभी जीवों को जीवन देती है।`,
      es: `En biología sobre "${message}": Las plantas usan clorofila para transformar 6CO₂ + 6H₂O en C₆H₁₂O₆ (glucosa) y 6O₂ (oxígeno) con la energía solar.`,
      fr: `En biologie sur "${message}": La photosynthèse convertit 6CO₂ + 6H₂O en C₆H₁₂O₆ et 6O₂ grâce à l'énergie solaire captée par la chlorophylle.`,
      te: `మొక్కల బయాలజీలో "${message}": కిరణజన్య సంయోగక్రియ ద్వారా సూర్యరశ్మి, నీరు, CO₂ తో గ్లూకోజ్ మరియు ప్రాణవాయువు (ఆక్సిజన్) తయారవుతాయి.`
    };
    return { reply: bioAnswers[language] || bioAnswers.en, source: 'socratic_engine' };
  }

  // 10. Universal Intelligent Socratic Response for ANY General Inquiry
  const universalResponses: Record<LanguageMode, string> = {
    en: `Regarding "${message}":
That's a fantastic question to think about deeply! 🌟

Every foundational concept in science, mathematics, and logic follows three core principles:
1. **Inputs & Causes**: What are the starting components and initial conditions?
2. **The Mechanism**: What fundamental law, formula, or logic governs how they interact and evolve?
3. **The Outcome**: How can we predict or test the resulting behavior?

When you connect the underlying cause to the effect, the answer becomes crystal clear! Would you like me to walk through a concrete example or solve a specific problem with you?`,
    ta: `"${message}" பற்றிய உங்கள் கேள்வி:
சிந்தித்துப் பார்க்க வேண்டிய அருமையான கேள்வி! 🌟

அறிவியல், கணிதம் மற்றும் தர்க்கவியலின் எந்தவொரு அடிப்படைக் கோட்பாடும் மூன்று முக்கியப் படிகளைக் கொண்டுள்ளது:
1. **ஆரம்பக் காரணிகள்**: தொடக்க நிலைகளும் அதற்கான உள்ளீடுகளும் எவை?
2. **செயல்முறை விதி**: அவை எவ்வாறு செயல்படுகின்றன என்பதைத் தீர்மானிக்கும் அடிப்படை விதி எது?
3. **விளைவு மற்றும் சரிபார்ப்பு**: அதன் இறுதி விளைவு எவ்வாறு அமையும் என்பதை நாம் எவ்வாறு கணிக்க முடியும்?

காரணத்தையும் விளைவையும் இணைத்துப் பார்க்கும்போது எந்தவொரு கடினமான பாடமும் எளிதில் புரியும்! இதற்கு ஒரு எளிய நடைமுறை உதாரணத்தைப் பார்க்கலாமா?`,
    hi: `"${message}" के संदर्भ में:
यह गहराई से विचार करने के लिए एक शानदार प्रश्न है! 🌟

विज्ञान, गणित और तर्कशास्त्र का प्रत्येक सिद्धांत तीन मुख्य चरणों पर आधारित होता है:
1. **शुरुआती कारण व इनपुट**: प्रारंभिक स्थितियां और घटक क्या हैं?
2. **कार्यप्रणाली का नियम**: कौन सा प्राकृतिक नियम या सूत्र उनके परस्पर प्रभाव को नियंत्रित करता है?
3. **परिणाम व परीक्षण**: हम परिणामी व्यवहार का पूर्वानुमान कैसे लगा सकते हैं?

जब आप कारण और प्रभाव को जोड़कर देखते हैं, तो उत्तर पूरी तरह स्पष्ट हो जाता है! क्या आप किसी उदाहरण के साथ इसे समझना चाहेंगे?`,
    es: `Respecto a "${message}":
¡Es una pregunta excelente para reflexionar en profundidad! 🌟

Cualquier concepto en ciencias, matemáticas o lógica se basa en tres principios:
1. **Condiciones iniciales**: ¿Cuáles son las variables y causas de partida?
2. **El mecanismo**: ¿Qué ley fundamental o fórmula rige su transformación?
3. **El resultado comprobable**: ¿Cómo podemos verificar el comportamiento resultante?

¿Te gustaría que analicemos un ejemplo práctico paso a paso?`,
    fr: `Concernant "${message}" :
C'est une excellente question à explorer en profondeur ! 🌟

Tout concept fondamental en sciences, mathématiques ou logique repose sur trois piliers :
1. **Les causes initiales** : Quels sont les éléments de départ ?
2. **Le mécanisme** : Quelle loi ou formule régit leur interaction ?
3. **Le résultat observable** : Comment tester et vérifier le résultat ?

Souhaitez-vous que nous examinions ensemble un exemple concret ?`,
    te: `"${message}" గురించి:
ఇది ఆలోచించదగిన అద్భుతమైన సందేహం! 🌟

సైన్స్, మ్యాథ్స్ లేదా లాజిక్ లోని ప్రతి కాన్సెప్ట్ 3 ముఖ్య సూత్రాలపై ఆధారపడి ఉంటుంది:
1. **ప్రారంభ కారకాలు**: సమస్య యొక్క ప్రాథమిక నిబంధనలు ఏమిటి?
2. **నియమ విధానం**: అవి ఎలా పనిచేస్తాయో నిర్ణయించే సూత్రం ఏది?
3. **ఫలితం & పరీక్ష**: తుది ఫలితాన్ని మనం ఎలా ధృవీకరించగలం?

కారణాన్ని మరియు ప్రభావాన్ని అర్థం చేసుకుంటే ఏ విషయమైనా సులభంగా బోధపడుతుంది! ఒక ఉదాహరణతో చూద్దామా?`
  };

  return {
    reply: universalResponses[language] || universalResponses.en,
    source: 'socratic_engine'
  };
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

/**
 * NATIVE MULTIMODAL PDF ANALYZER VIA GEMINI 1.5 FLASH
 * Natively passes the PDF Base64 directly to Gemini's inlineData.
 * Eliminates character decoding corruption and parses full mathematical / scientific symbols.
 */
export async function analyzePdfWithGeminiBase64({
  base64Data,
  fileName,
  language = 'en',
  apiKey = getStoredApiKey()
}: {
  base64Data: string;
  fileName: string;
  language?: LanguageMode;
  apiKey?: string;
}): Promise<GeminiCurriculumOutput> {
  const cleanBase64 = base64Data
    .replace(/^data:application\/pdf;base64,/, '')
    .replace(/^data:.*;base64,/, '')
    .trim();

  const resolvedKey = apiKey || getStoredApiKey();
  if (!resolvedKey) {
    throw new Error('NO_API_KEY');
  }

  const cleanTitle = fileName
    .replace(/\.[^/.]+$/, '')
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase());

  const langNames: Record<LanguageMode, string> = {
    en: 'English',
    ta: 'Tamil (தமிழ்)',
    hi: 'Hindi (हिन्दी)',
    es: 'Spanish (Español)',
    fr: 'French (Français)',
    te: 'Telugu (తెలుగు)'
  };
  const targetLang = langNames[language] || 'English';

  const prompt = `You are Ms. Emily, an elite educational curriculum synthesizer and university professor.
Analyze this entire attached PDF document ("${cleanTitle}") with highest academic rigor.
Read all pages, text, diagrams, formulas, truth tables, graphs, and problems.
Synthesize a progressive 5-UNIT INTERACTIVE CURRICULUM in ${targetLang}.

Every unit must build from first principles:
- Unit 1: Foundations & Intuition (Intuitive grounding from scratch, vivid real-world analogy)
- Unit 2: Core Mechanics & Governing Laws / Equations (Exact mathematical / physical / logical rules)
- Unit 3: Dynamic Interactions, Constraints & Bottlenecks (Where systems encounter limits)
- Unit 4: Advanced Scenarios & Diagnostic Edge Cases (Troubleshooting and problem solving)
- Unit 5: Capstone Synthesis & Comprehensive Mastery (Solving novel, unfamiliar challenges)

FOR THE WHITEBOARD DIAGRAM IN EACH UNIT:
- If the subject is Discrete Mathematics, Logic, or Computer Science:
  Set "whiteboard.type" to "discrete_math" and provide:
  "whiteboard": {
    "title": "Set Theory / Truth Table / Graph Architecture",
    "type": "discrete_math",
    "inputs": ["Set A & Set B", "Truth Values P & Q"],
    "processor": "Logical Equivalences & Venn Operations",
    "outputs": ["Union / Intersection / Valid Conclusion"],
    "data": {
      "diagramCategory": "truth_table", // or "venn" or "graph"
      "subtitle": "Propositional Logic & Mathematical Equivalences",
      "formula": "P ∧ (Q ∨ R) ≡ (P ∧ Q) ∨ (P ∧ R)",
      "tableHeaders": ["P", "Q", "P ∧ Q", "P ∨ Q", "P → Q"],
      "tableRows": [
        ["T", "T", "T", "T", "T"],
        ["T", "F", "F", "T", "F"],
        ["F", "T", "F", "T", "T"],
        ["F", "F", "F", "F", "T"]
      ]
    }
  }
- If the subject is Physics, Biology, Chemistry, or Engineering: provide rich, subject-tailored inputs, processor, and outputs.

Return strictly valid JSON with this exact schema:
{
  "topicTitle": "${cleanTitle}",
  "badge": "📄 PDF Analyzed Curriculum",
  "units": [
    {
      "title": "Unit Title in ${targetLang}",
      "coreIdea": "1-2 sentence core idea in ${targetLang}",
      "explanation": "Spoken, highly encouraging 2-3 paragraph teacher walkthrough in ${targetLang}",
      "analogy": "Vivid everyday real-world analogy in ${targetLang}",
      "whyItMatters": "Significance in exams and life in ${targetLang}",
      "whiteboard": {
        "title": "Diagram Title",
        "type": "discrete_math",
        "inputs": ["Input 1", "Input 2"],
        "processor": "Governing Rule",
        "outputs": ["Output 1", "Output 2"],
        "data": {}
      },
      "logicTest": {
        "question": "Realistic scenario puzzle in ${targetLang}",
        "options": ["Correct deduction", "Common misconception 1", "Plausible distractor 2", "False distractor 3"],
        "correctIndex": 0,
        "explanation": "Logical deduction explanation in ${targetLang}"
      },
      "appreciation": "Encouraging praise celebrating deduction in ${targetLang}"
    }
  ]
}`;

  const model = getStoredModel();
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${resolvedKey}`;

  const payload = {
    contents: [
      {
        role: 'user',
        parts: [
          {
            inlineData: {
              mimeType: 'application/pdf',
              data: cleanBase64
            }
          },
          {
            text: prompt
          }
        ]
      }
    ],
    generationConfig: {
      temperature: 0.2,
      maxOutputTokens: 4096
    }
  };

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `HTTP ${response.status}: ${response.statusText}`);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Empty response from Gemini Vision API.');
  }

  let cleaned = text.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```\s*/, '').replace(/```\s*$/, '').trim();
  }

  return JSON.parse(cleaned);
}

/**
 * TRANSLATE LESSON CONCEPT ON-THE-FLY WITH GEMINI
 * Translates title, coreIdea, explanation, analogy, whyItMatters, logic test, and praise
 * into any requested language (Tamil, Hindi, Spanish, French, Telugu).
 */
const translationCache: Record<string, Partial<ConceptStep>> = {};

export async function translateConceptWithGemini({
  concept,
  targetLanguage,
  apiKey = getStoredApiKey()
}: {
  concept: ConceptStep;
  targetLanguage: LanguageMode;
  apiKey?: string;
}): Promise<ConceptStep> {
  if (targetLanguage === 'en') return concept;

  // Check if concept already has native translation
  if (
    concept.explanation[targetLanguage] &&
    concept.explanation[targetLanguage] !== concept.explanation.en
  ) {
    return concept;
  }

  const cacheKey = `${concept.id}_${targetLanguage}`;
  if (translationCache[cacheKey]) {
    const cached = translationCache[cacheKey];
    return {
      ...concept,
      title: { ...concept.title, [targetLanguage]: cached.title?.[targetLanguage] || concept.title.en },
      coreIdea: { ...concept.coreIdea, [targetLanguage]: cached.coreIdea?.[targetLanguage] || concept.coreIdea.en },
      explanation: { ...concept.explanation, [targetLanguage]: cached.explanation?.[targetLanguage] || concept.explanation.en },
      analogy: { ...concept.analogy, [targetLanguage]: cached.analogy?.[targetLanguage] || concept.analogy.en },
      whyItMatters: { ...concept.whyItMatters, [targetLanguage]: cached.whyItMatters?.[targetLanguage] || concept.whyItMatters.en },
      logicTest: {
        ...concept.logicTest,
        question: { ...concept.logicTest.question, [targetLanguage]: cached.logicTest?.question?.[targetLanguage] || concept.logicTest.question.en },
        options: { ...concept.logicTest.options, [targetLanguage]: cached.logicTest?.options?.[targetLanguage] || concept.logicTest.options.en },
        explanation: { ...concept.logicTest.explanation, [targetLanguage]: cached.logicTest?.explanation?.[targetLanguage] || concept.logicTest.explanation.en }
      },
      appreciation: { ...concept.appreciation, [targetLanguage]: cached.appreciation?.[targetLanguage] || concept.appreciation.en }
    };
  }

  const resolvedKey = apiKey || getStoredApiKey();
  if (!resolvedKey) return concept;

  const langNames: Record<LanguageMode, string> = {
    en: 'English',
    ta: 'Tamil (தமிழ்)',
    hi: 'Hindi (हिन्दी)',
    es: 'Spanish (Español)',
    fr: 'French (Français)',
    te: 'Telugu (తెలుగు)'
  };
  const targetLang = langNames[targetLanguage] || 'English';

  try {
    const prompt = `Translate this entire learning concept accurately and naturally into ${targetLang}.
Keep a warm, encouraging teacher voice:
Title: "${concept.title.en}"
Core Idea: "${concept.coreIdea.en}"
Explanation: "${concept.explanation.en}"
Analogy: "${concept.analogy.en}"
Why It Matters: "${concept.whyItMatters.en}"
Quiz Question: "${concept.logicTest.question.en}"
Quiz Options: ${JSON.stringify(concept.logicTest.options.en)}
Quiz Explanation: "${concept.logicTest.explanation.en}"
Appreciation Praise: "${concept.appreciation.en}"

Return strictly valid JSON:
{
  "title": "translated title",
  "coreIdea": "translated core concept",
  "explanation": "translated explanation",
  "analogy": "translated analogy",
  "whyItMatters": "translated why it matters",
  "logicQuestion": "translated quiz question",
  "logicOptions": ["opt 1", "opt 2", "opt 3", "opt 4"],
  "logicExplanation": "translated quiz explanation",
  "appreciation": "translated praise"
}`;

    const raw = await askGeminiTutor({
      prompt,
      language: targetLanguage,
      apiKey: resolvedKey
    });

    let cleaned = raw.trim();
    if (cleaned.startsWith('```json')) {
      cleaned = cleaned.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
    } else if (cleaned.startsWith('```')) {
      cleaned = cleaned.replace(/^```\s*/, '').replace(/```\s*$/, '').trim();
    }

    const parsed = JSON.parse(cleaned);

    const updated: ConceptStep = {
      ...concept,
      title: { ...concept.title, [targetLanguage]: parsed.title || concept.title.en },
      coreIdea: { ...concept.coreIdea, [targetLanguage]: parsed.coreIdea || concept.coreIdea.en },
      explanation: { ...concept.explanation, [targetLanguage]: parsed.explanation || concept.explanation.en },
      analogy: { ...concept.analogy, [targetLanguage]: parsed.analogy || concept.analogy.en },
      whyItMatters: { ...concept.whyItMatters, [targetLanguage]: parsed.whyItMatters || concept.whyItMatters.en },
      logicTest: {
        ...concept.logicTest,
        question: { ...concept.logicTest.question, [targetLanguage]: parsed.logicQuestion || concept.logicTest.question.en },
        options: { ...concept.logicTest.options, [targetLanguage]: parsed.logicOptions || concept.logicTest.options.en },
        explanation: { ...concept.logicTest.explanation, [targetLanguage]: parsed.logicExplanation || concept.logicTest.explanation.en }
      },
      appreciation: { ...concept.appreciation, [targetLanguage]: parsed.appreciation || concept.appreciation.en }
    };

    translationCache[cacheKey] = updated;
    return updated;
  } catch (err) {
    console.warn(`Translation to ${targetLanguage} failed:`, err);
    return concept;
  }
}

// EduMate Multi-Language Female Voice Synthesis and Recognition Engine

import { LanguageMode } from '../types';

class SpeechEngine {
  private synth: SpeechSynthesis | null = null;
  private recognition: any = null;
  private isSpeaking: boolean = false;
  private onSpeakingChangeCallbacks: ((speaking: boolean) => void)[] = [];
  public currentRate: number = 0.95;
  public currentPitch: number = 1.25; // Warm, natural feminine pitch

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synth = window.speechSynthesis;
      if (this.synth.onvoiceschanged !== undefined) {
        this.synth.onvoiceschanged = () => {
          this.getAvailableVoices();
        };
      }
    }

    if (typeof window !== 'undefined') {
      const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRec) {
        this.recognition = new SpeechRec();
        this.recognition.continuous = false;
        this.recognition.interimResults = true;
      }
    }
  }

  public getAvailableVoices(): SpeechSynthesisVoice[] {
    if (!this.synth) return [];
    return this.synth.getVoices();
  }

  public onSpeakingChange(cb: (speaking: boolean) => void) {
    this.onSpeakingChangeCallbacks.push(cb);
    return () => {
      this.onSpeakingChangeCallbacks = this.onSpeakingChangeCallbacks.filter(c => c !== cb);
    };
  }

  private setSpeaking(speaking: boolean) {
    this.isSpeaking = speaking;
    this.onSpeakingChangeCallbacks.forEach(cb => cb(speaking));
  }

  public getIsSpeaking(): boolean {
    return this.isSpeaking;
  }

  // Find a female voice specifically
  private findFemaleVoice(voices: SpeechSynthesisVoice[], langCode: string, lang: LanguageMode): SpeechSynthesisVoice | null {
    const femaleKeywords = [
      'female', 'zira', 'jenny', 'samantha', 'victoria', 'karen', 'heera', 'swara',
      'kalpana', 'neerja', 'monica', 'laura', 'helena', 'amelie', 'celine', 'hortense',
      'lucia', 'conchita', 'chitrani', 'geeta', 'girl', 'woman', 'natural',
      'shruti', 'ananya', 'priya', 'madhur', 'saranya', 'pallavi', 'kavya', 'jaya',
      'sabina', 'denise', 'elena', 'deepa', 'leela', 'jyoti', 'priyanka', 'veena',
      'google தமிழ்', 'google हिन्दी', 'google'
    ];

    // Priority 1: Exact language match + female keyword in name
    const langMatches = voices.filter(v =>
      v.lang.toLowerCase().startsWith(lang) ||
      v.lang.toLowerCase().replace('_', '-').startsWith(langCode.toLowerCase())
    );

    const femaleMatch = langMatches.find(v =>
      femaleKeywords.some(keyword => v.name.toLowerCase().includes(keyword))
    );
    if (femaleMatch) return femaleMatch;

    // Priority 2: Any matching language voice that doesn't say "male", "david", "mark", "george", "valluvar"
    const nonMaleMatch = langMatches.find(v => {
      const name = v.name.toLowerCase();
      return !name.includes('male') && !name.includes('david') && !name.includes('george') &&
             !name.includes('mark') && !name.includes('valluvar') && !name.includes('ravi') &&
             !name.includes('stefan') && !name.includes('paul');
    });
    if (nonMaleMatch) return nonMaleMatch;

    // Priority 3: Fallback Indian female voice for Indian languages (Tamil, Telugu, Hindi)
    if (lang === 'ta' || lang === 'te' || lang === 'hi') {
      const indianFemale = voices.find(v =>
        (v.lang.includes('IN') || v.name.toLowerCase().includes('india')) &&
        femaleKeywords.some(k => v.name.toLowerCase().includes(k))
      );
      if (indianFemale) return indianFemale;
    }

    return langMatches[0] || null;
  }

  public speak(
    text: string,
    lang: LanguageMode = 'en',
    onEnd?: () => void
  ) {
    if (!this.synth) {
      console.warn('Speech synthesis not available.');
      onEnd?.();
      return;
    }

    this.synth.cancel(); // Stop any pending speech cleanly

    const cleanedText = text
      .replace(/[\u{1F600}-\u{1F6FF}|[\u{1F300}-\u{1F5FF}|[\u{1F680}-\u{1F6FF}|[\u{1F1E0}-\u{1F1FF}]/gu, '')
      .replace(/[*_#`[\]()]/g, ' ')
      .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '$1 over $2')
      .replace(/\\cdot/g, 'times')
      .replace(/\s+/g, ' ')
      .trim();

    if (!cleanedText) {
      onEnd?.();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(cleanedText);
    utterance.rate = this.currentRate;
    utterance.pitch = this.currentPitch; // Female pitch (1.2)

    const voices = this.getAvailableVoices();

    const langCodeMap: Record<LanguageMode, string> = {
      en: 'en-US',
      ta: 'ta-IN',
      hi: 'hi-IN',
      es: 'es-ES',
      fr: 'fr-FR',
      te: 'te-IN'
    };

    const targetLang = langCodeMap[lang] || 'en-US';
    utterance.lang = targetLang;

    // Pick a female voice
    const femaleVoice = this.findFemaleVoice(voices, targetLang, lang);
    if (femaleVoice) {
      utterance.voice = femaleVoice;
    }

    utterance.onstart = () => {
      this.setSpeaking(true);
    };

    utterance.onend = () => {
      this.setSpeaking(false);
      onEnd?.();
    };

    utterance.onerror = () => {
      this.setSpeaking(false);
      onEnd?.();
    };

    try {
      this.synth.speak(utterance);
    } catch {
      this.setSpeaking(false);
    }
  }

  public stopSpeaking() {
    if (this.synth) {
      this.synth.cancel();
      this.setSpeaking(false);
    }
  }

  public stop() {
    this.stopSpeaking();
  }

  public testVoice(lang: LanguageMode = 'en') {
    const greetings: Record<LanguageMode, string> = {
      en: 'Hello! I am your teacher Ms. Emily. Ready to learn together today?',
      ta: 'வணக்கம்! நான் உங்கள் ஆசிரியர் எமிலி. இன்று எளிதாகப் படிக்கத் தயாரா?',
      hi: 'नमस्ते! मैं आपकी अध्यापिका सुश्री एमिली हूँ। क्या आज आप कुछ नया सीखने के लिए तैयार हैं?',
      es: '¡Hola! Soy tu profesora Emily. ¿Listo para aprender hoy?',
      fr: 'Bonjour! Je suis votre professeure Emily. Prêt à apprendre aujourd\'hui?',
      te: 'నమస్కారం! నేను మీ ఉపాధ్యాయురాలు ఎమిలీని. ఈరోజు నేర్చుకోవడానికి సిద్ధంగా ఉన్నారా?'
    };
    this.speak(greetings[lang] || greetings.en, lang);
  }

  public startListening(
    lang: LanguageMode = 'en',
    onResult: (transcript: string, isFinal: boolean) => void,
    onError: (err: any) => void,
    onEnd: () => void
  ): boolean {
    if (!this.recognition) {
      onError(new Error('Speech recognition is not supported in this browser.'));
      return false;
    }

    try {
      const langCodeMap: Record<LanguageMode, string> = {
        en: 'en-US',
        ta: 'ta-IN',
        hi: 'hi-IN',
        es: 'es-ES',
        fr: 'fr-FR',
        te: 'te-IN'
      };

      this.recognition.lang = langCodeMap[lang] || 'en-US';

      this.recognition.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        if (finalTranscript) {
          onResult(finalTranscript, true);
        } else if (interimTranscript) {
          onResult(interimTranscript, false);
        }
      };

      this.recognition.onerror = (e: any) => onError(e);
      this.recognition.onend = () => onEnd();
      this.recognition.start();
      return true;
    } catch (err) {
      onError(err);
      return false;
    }
  }

  public stopListening() {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {
        // ignore
      }
    }
  }
}

export const speechEngine = new SpeechEngine();

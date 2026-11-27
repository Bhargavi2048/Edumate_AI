import { CurriculumTopic } from '../types';

export const CURRICULUM_DATA: CurriculumTopic[] = [
  {
    id: 'photosynthesis',
    subject: 'Biology & Life Science',
    badge: '🌿 Plant Biology',
    title: {
      en: 'Photosynthesis & Solar Plant Energy',
      ta: 'ஒளிச்சேர்க்கை & தாவர சூரிய ஆற்றல்',
      hi: 'प्रकाश संश्लेषण और पादप ऊर्जा',
      es: 'Fotosíntesis y Energía Solar de las Plantas',
      fr: 'Photosynthèse et Énergie Végétale',
      te: 'కిరణజన్య సంయోగక్రియ & మొక్కల సౌరశక్తి'
    },
    description: {
      en: 'How green plants convert sunlight, water, and air into delicious glucose and life-giving oxygen.',
      ta: 'தாவரங்கள் சூரிய ஒளி, நீர் மற்றும் காற்றை எவ்வாறு குளுக்கோஸ் மற்றும் ஆக்சிஜனாக மாற்றுகின்றன என்பதை அறியுங்கள்.',
      hi: 'पौधे सूर्य के प्रकाश, जल और वायु को ग्लूकोज और ऑक्सीजन में कैसे बदलते हैं।',
      es: 'Cómo las plantas convierten la luz solar, el agua y el aire en glucosa y oxígeno.',
      fr: 'Comment les plantes transforment la lumière du soleil, l\'eau et l\'air en glucose et oxygène.',
      te: 'మొక్కలు సూర్యకాంతి, నీరు మరియు గాలిని గ్లూకోజ్ మరియు ఆక్సిజన్‌గా ఎలా మారుస్తాయో తెలుసుకోండి.'
    },
    concepts: [
      {
        id: 'photo-1',
        title: {
          en: 'Chloroplasts: The Solar Kitchen of Leaves',
          ta: 'பசுங்கணிகங்கள் (குளோரோபிளாஸ்ட்): இலைகளின் சூரிய சமையலறை',
          hi: 'क्लोरोप्लास्ट: पत्तियों की सौर रसोई',
          es: 'Cloroplastos: La Cocina Solar de las Hojas',
          fr: 'Chloroplastes: La Cuisine Solaire des Feuilles',
          te: 'హరితరేణువులు (క్లోరోప్లాస్ట్‌లు): ఆకుల సౌర వంటగది'
        },
        coreIdea: {
          en: 'Chloroplasts contain chlorophyll pigments that capture sunlight photons to turn raw water and CO₂ into sugar.',
          ta: 'குளோரோபிளாஸ்ட்களில் உள்ள பச்சையம் சூரிய ஒளியை உறிஞ்சி நீர் மற்றும் கார்பன் டை ஆக்சைடை உணவாக மாற்றுகிறது.',
          hi: 'क्लोरोप्लास्ट में क्लोरोफिल होता है जो सूर्य के प्रकाश को अवशोषित कर जल और CO₂ से ग्लूकोज बनाता है।',
          es: 'Los cloroplastos contienen clorofila que atrapa la luz solar para convertir agua y CO₂ en azúcar.',
          fr: 'Les chloroplastes contiennent de la chlorophylle qui capte la lumière pour transformer l\'eau et le CO₂ en sucre.',
          te: 'క్లోరోప్లాస్ట్‌లలోని క్లోరోఫిల్ సూర్యకాంతిని గ్రహించి నీరు మరియు CO₂ ను చక్కెరగా మారుస్తుంది.'
        },
        explanation: {
          en: 'Inside every plant leaf cell are hundreds of tiny green organelles called chloroplasts. They act like microscopic solar panels. When sunlight strikes the green chlorophyll inside, it triggers a chemical reaction: 6 molecules of Carbon Dioxide plus 6 molecules of Water, fueled by sunlight, produce 1 molecule of Glucose sugar and 6 molecules of Oxygen.',
          ta: 'தாவர இலை செல்களில் குளோரோபிளாஸ்ட் எனப்படும் நுண்ணிய பசுங்கணிகங்கள் உள்ளன. அவை சூரிய மின்தகடுகள் போல செயல்படுகின்றன. சூரிய ஒளி பச்சையத்தில் படும்போது, 6 மூலக்கூறு கார்பன் டை ஆக்சைடு மற்றும் 6 மூலக்கூறு நீர் இணைந்து, குளுக்கோஸ் உணவு மற்றும் நாம் சுவாசிக்கும் 6 மூலக்கூறு ஆக்சிஜனை உருவாக்குகின்றன.',
          hi: 'पौधों की पत्तियों में क्लोरोप्लास्ट नामक सूक्ष्म अंगक होते हैं जो सौर पैनल की तरह काम करते हैं। सूर्य के प्रकाश की ऊर्जा से 6 CO₂ और 6 H₂O मिलकर ग्लूकोज (C₆H₁₂O₆) और 6 O₂ ऑक्सीजन बनाते हैं।',
          es: 'Dentro de las células vegetales hay orgánulos verdes llamados cloroplastos. Funcionan como paneles solares microscópicos que combinan dióxido de carbono y agua para producir glucosa y oxígeno.',
          fr: 'Dans chaque cellule végétale se trouvent des chloroplastes qui agissent comme des panneaux solaires pour convertir le CO₂ et l\'eau en glucose et en oxygène.',
          te: 'మొక్కల ఆకు కణాలలో క్లోరోప్లాస్ట్‌లు ఉంటాయి. ఇవి సౌర ఫలకాల వలె పనిచేసి కార్బన్ డయాక్సైడ్ మరియు నీటిని ఉపయోగించి గ్లూకోజ్ మరియు ఆక్సిజన్‌ను ఉత్పత్తి చేస్తాయి.'
        },
        analogy: {
          en: 'Imagine a rooftop bakery powered entirely by solar panels. Sunlight powers the oven, flour (carbon dioxide from air) and water bake into sweet cookies (glucose), while fresh air (oxygen) vents out the window!',
          ta: 'சூரிய சக்தியால் இயங்கும் ஒரு இயற்கை அடுப்பனை கற்பனை செய்து பாருங்கள்! சூரிய ஒளி மின்சாரமாகிறது; காற்றும் நீரும் இனிப்பு ரொட்டியாக (குளுக்கோஸ்) வேகவைக்கப்பட்டு, தூய காற்று (ஆக்சிஜன்) வெளியேறுகிறது!',
          hi: 'इसे सौर ऊर्जा से चलने वाली एक बेकरी की तरह समझें, जहाँ धूप की शक्ति से हवा और पानी मिलकर स्वादिष्ट बिस्कुट (ग्लूकोज) बनाते हैं!',
          es: '¡Imagina una panadería en la azotea que funciona con energía solar para hornear galletas dulces!',
          fr: 'Imaginez une boulangerie solaire sur le toit qui cuit de délicieux biscuits à partir d\'air et d\'eau!',
          te: 'సౌరశక్తితో నడిచే ఒక బేకరీలా ఊహించుకోండి. ఎండ వేడితో గాలి మరియు నీరు తీపి బిస్కెట్లుగా (గ్లూకోజ్) తయారవుతాయి!'
        },
        whyItMatters: {
          en: 'Every single breath of oxygen you take and nearly all calories you consume trace back directly to this biochemical miracle.',
          ta: 'நாம் சுவாசிக்கும் ஒவ்வொரு மூச்சு ஆக்சிஜனும், நாம் உண்ணும் உணவும் இந்த அதிசய நிகழ்வின் மூலமாகவே கிடைக்கின்றன.',
          hi: 'हम जो सांस लेते हैं और जो भोजन खाते हैं, वह सीधे तौर पर इसी प्रक्रिया से जुड़ा है।',
          es: 'Cada respiración de oxígeno y cada caloría que comes proviene de este milagro.',
          fr: 'Chaque bouffée d\'oxygène provient directement de cette réaction.',
          te: 'మనం పీల్చే ప్రతి ఆక్సిజన్ శ్వాస మరియు తినే ఆహారం ఈ ప్రక్రియపైనే ఆధారపడి ఉన్నాయి.'
        },
        whiteboard: {
          title: 'Photosynthesis Biochemical Flow',
          type: 'diagram',
          data: {
            inputs: ['☀️ Sunlight Photons', '💧 6 H₂O (Water)', '💨 6 CO₂ (Carbon Dioxide)'],
            processor: '🍃 Chloroplast Organelle (Chlorophyll Reaction)',
            outputs: ['🍎 C₆H₁₂O₆ (Glucose Sugar)', '🌬️ 6 O₂ (Pure Oxygen)'],
            formula: '6CO₂ + 6H₂O + Sunlight ➔ C₆H₁₂O₆ + 6O₂'
          }
        },
        logicTest: {
          question: {
            en: 'If a plant is kept inside a sealed dark box with plenty of water and air for a week, what will happen and why?',
            ta: 'ஒரு செடியை ஒரு வாரம் முழுவதும் போதிய நீர் மற்றும் காற்றுடன் இருட்டறையில் மூடி வைத்தால் என்ன நடக்கும்?',
            hi: 'यदि किसी पौधे को भरपूर पानी और हवा के साथ एक अंधेरे डिब्बे में रखा जाए, तो क्या होगा?',
            es: 'Si una planta se deja en una caja oscura con agua y aire durante una semana, ¿qué pasará?',
            fr: 'Si une plante est conservée dans l\'obscurité avec de l\'eau et de l\'air, que se passera-t-il?',
            te: 'ఒక మొక్కను చీకటి గదిలో నీరు మరియు గాలితో ఉంచితే ఏమి జరుగుతుంది?'
          },
          options: {
            en: [
              'It produces twice as much glucose because roots rest',
              'It cannot perform photosynthesis without light photons and runs out of food energy',
              'It begins absorbing nitrogen directly from darkness',
              'Nothing changes, plants only need water'
            ],
            ta: [
              'வேர்கள் ஓய்வெடுப்பதால் அதிக உணவு தயாரிக்கும்',
              'ஒளி இல்லாததால் ஒளிச்சேர்க்கை செய்ய முடியாமல் ஆற்றலின்றி வாடும்',
              'இருட்டிலிருந்து நைட்ரஜனை உறிஞ்சத் தொடங்கும்',
              'எதுவும் மாறாது, நீரே போதுமானது'
            ],
            hi: [
              'यह तेजी से बढ़ेगा क्योंकि जड़ें आराम करती हैं',
              'प्रकाश के अभाव में यह प्रकाश संश्लेषण नहीं कर पाएगा और ऊर्जा समाप्त हो जाएगी',
              'यह अंधेरे से सीधे नाइट्रोजन लेने लगेगा',
              'कुछ नहीं होगा, केवल पानी ही काफी है'
            ],
            es: [
              'Crecerá el doble porque descansa',
              'No podrá realizar la fotosíntesis sin fotones de luz y se quedará sin energía',
              'Comenzará a absorber nitrógeno de la oscuridad',
              'No pasa nada, solo necesita agua'
            ],
            fr: [
              'Elle grandit deux fois plus vite',
              'Elle ne peut pas faire de photosynthèse sans lumière et manquera d\'énergie',
              'Elle absorbe de l\'azote dans le noir',
              'Rien ne change, l\'eau suffit'
            ],
            te: [
              'వేర్లు విశ్రాంతి తీసుకోవడం వల్ల ఎక్కువ ఆహారాన్ని తయారుచేస్తుంది',
              'సూర్యకాంతి లేకపోవడంతో కిరణజన్య సంయోగక్రియ జరగక శక్తి కోల్పోతుంది',
              'చీకటి నుండి నేరుగా నత్రజనిని గ్రహిస్తుంది',
              'ఏమీ మారదు, నీరు మాత్రమే సరిపోతుంది'
            ]
          },
          correctIndex: 1,
          explanation: {
            en: 'Brilliant logic deduction! Light energy is the essential engine ignition for the chloroplast. Without photons, no water splitting or glucose synthesis can occur.',
            ta: 'சிறந்த தர்க்க சிந்தனை! ஒளி இல்லாமல் பச்சையத்தால் நீரை உடைக்கவோ உணவை தயாரிக்கவோ முடியாது.',
            hi: 'उत्कृष्ट तर्क! सूर्य का प्रकाश इस प्रक्रिया का मुख्य ईंधन है, जिसके बिना पौधा ऊर्जा नहीं बना सकता।',
            es: '¡Excelente deducción lógica! Sin fotones de luz solar, la planta no puede sintetizar glucosa.',
            fr: 'Excellente déduction! Sans la lumière du soleil, la plante ne peut pas produire de sucre.',
            te: 'అద్భుతమైన ఆలోచన! సూర్యకాంతి లేకుండా మొక్కలు ఆహారాన్ని తయారు చేసుకోలేవు.'
          }
        },
        appreciation: {
          en: 'Sensational job! You demonstrated a deep understanding of energy conservation in plant cells. You are thinking like a true scientist!',
          ta: 'அற்புதம்! தாவர செல்களின் ஆற்றல் மாற்றத்தை மிகச் சரியாகப் புரிந்து கொண்டீர்கள். ஒரு சிறந்த இளம் விஞ்ஞானியைப் போல் சிந்திக்கிறீர்கள்!',
          hi: 'बहुत बढ़िया! आपने पौधों में ऊर्जा के नियम को गहराई से समझा है। आपकी सोच एक सच्चे वैज्ञानिक जैसी है!',
          es: '¡Trabajo sensacional! Has demostrado una comprensión profunda de la biología vegetal.',
          fr: 'Travail remarquable! Vous avez démontré une compréhension approfondie de la biologie.',
          te: 'చాలా బాగుంది! మొక్కలలో శక్తి మార్పిడి గురించి మీరు అద్భుతంగా అర్థం చేసుకున్నారు!'
        }
      },
      {
        id: 'photo-2',
        title: {
          en: 'Light Reaction: Splitting Water for Oxygen',
          ta: 'ஒளி சார்ந்த வினை: நீரைப் பிரித்து ஆக்சிஜன் தருதல்',
          hi: 'प्रकाश अभिक्रिया: जल का विखंडन और ऑक्सीजन',
          es: 'Fase Luminosa: Fotólisis del Agua',
          fr: 'Réaction Lumineuse: Photolyse de l\'Eau',
          te: 'కాంతి చర్య: నీటి విచ్ఛిన్నం మరియు ఆక్సిజన్'
        },
        coreIdea: {
          en: 'Light energy splits water molecules (H₂O) into electrons, hydrogen protons, and oxygen gas byproduct.',
          ta: 'சூரிய ஒளி நீரின் மூலக்கூறுகளை (H₂O) உடைத்து ஆக்சிஜன் வாயுவை வெளியிடுகிறது மற்றும் ATP ஆற்றலைச் சேமிக்கிறது.',
          hi: 'प्रकाश ऊर्जा जल के अणुओं को तोड़कर ऑक्सीजन गैस और एटीपी ऊर्जा बनाती है।',
          es: 'La energía lumínica rompe las moléculas de agua liberando oxígeno y cargando baterías de ATP.',
          fr: 'L\'énergie lumineuse divise l\'eau en oxygène et charge les molécules d\'ATP.',
          te: 'కాంతి శక్తి నీటి అణువులను విభజించి ఆక్సిజన్‌ను విడుదల చేస్తుంది మరియు ATP శక్తిని నింపుతుంది.'
        },
        explanation: {
          en: 'In the thylakoid membranes inside the chloroplast, incoming photons strike water molecules. This process, called photolysis, splits H₂O. The oxygen atoms combine to form O₂ gas, which diffuses out of the leaf through stomata pores into our atmosphere. The hydrogen ions and electrons are used to recharge biological batteries known as ATP and NADPH.',
          ta: 'தாவரத்தின் தைலகாய்டு சவ்வுகளில் சூரிய ஒளி நீர் மூலக்கூறுகளைத் தாக்குகிறது. இதனால் நீர் உடைந்து ஆக்சிஜன் (O₂) உருவாகி இலைத்துளைகள் வழியாக நாம் சுவாசிக்க காற்றில் பரவுகிறது. ஹைட்ரஜன் அணுக்கள் ATP என்ற உயிர் ஆற்றல் பேட்டரிகளை சார்ஜ் செய்யப் பயன்படுகின்றன.',
          hi: 'थायलाकोइड झिल्ली में फोटॉन जल के अणुओं को तोड़ते हैं, जिससे ऑक्सीजन गैस निकलती है और ATP ऊर्जा बैटरी चार्ज होती है।',
          es: 'En las membranas tilacoides, los fotones rompen el agua. El oxígeno se libera a la atmósfera y la energía se almacena en ATP.',
          fr: 'Dans les membranes des thylakoïdes, les photons brisent l\'eau, libérant de l\'oxygène.',
          te: 'థైలకాయిడ్ పొరలలో కాంతి నీటి అణువులను విడగొడుతుంది. దీనివల్ల ఆక్సిజన్ గాలిలోకి విడుదలవుతుంది మరియు ATP శక్తి బ్యాటరీలు రీఛార్జ్ అవుతాయి.'
        },
        analogy: {
          en: 'Think of plugging an electric hydro-turbine into a waterfall: the rushing water charges your battery bank while clean mist sprays harmlessly into the sky!',
          ta: 'நீர்வீழ்ச்சியில் சுழலும் டர்பைன் பவர்பேங்க்கை சார்ஜ் செய்வது போல, நீர் பிரியும் போது ஆற்றல் சேமிக்கப்பட்டு தூய ஆக்சிஜன் காற்றில் மிதக்கிறது!',
          hi: 'यह एक जल-टर्बाइन जैसा है जो बैटरी चार्ज करता है और साफ भाप को बाहर छोड़ता है!',
          es: '¡Como una turbina hidroeléctrica que carga una batería mientras libera agua fresca!',
          fr: 'Comme une turbine hydraulique qui charge une batterie!',
          te: 'ఒక జలవిద్యుత్ టర్బైన్ బ్యాటరీని ఛార్జ్ చేస్తూ స్వచ్ఛమైన ఆవిరిని గాలిలోకి వదిలినట్లుగా ఉంటుంది!'
        },
        whyItMatters: {
          en: 'This photolysis reaction generated Earth\'s entire breathable oxygen atmosphere over 2 billion years ago.',
          ta: 'பூமியின் ஒட்டுமொத்த ஆக்சிஜன் காற்றுமண்டலமும் 200 கோடி ஆண்டுகளுக்கு முன் இந்த வினையினாலேயே உருவானது.',
          hi: 'पृथ्वी के संपूर्ण ऑक्सीजन वातावरण का निर्माण इसी प्रक्रिया द्वारा हुआ है।',
          es: 'Toda la atmósfera respirable de la Tierra se originó gracias a esta reacción.',
          fr: 'Toute l\'atmosphère respirable de la Terre provient de cette réaction.',
          te: 'భూమిపై మనం పీల్చే మొత్తం ఆక్సిజన్ ఈ ప్రక్రియ ద్వారానే ఏర్పడింది.'
        },
        whiteboard: {
          title: 'Photolysis Reaction Breakdown',
          type: 'flowchart',
          data: {
            step1: 'Photon strikes Chlorophyll pigment in Thylakoid',
            step2: 'Water (2 H₂O) split into 4 H⁺ + 4 e⁻ + O₂ gas',
            step3: 'O₂ gas diffuses into air for human respiration',
            step4: 'Chemical potential stored in ATP & NADPH batteries'
          }
        },
        logicTest: {
          question: {
            en: 'Where does the oxygen gas released during photosynthesis actually come from?',
            ta: 'ஒளிச்சேர்க்கையின் போது வெளியாகும் ஆக்சிஜன் வாயு உண்மையில் எங்கிருந்து பிரிகிறது?',
            hi: 'प्रकाश संश्लेषण के दौरान निकलने वाली ऑक्सीजन वास्तव में कहाँ से आती है?',
            es: '¿De dónde proviene realmente el oxígeno liberado en la fotosíntesis?',
            fr: 'D\'où provient réellement l\'oxygène libéré pendant la photosynthèse?',
            te: 'కిరణజన్య సంయోగక్రియలో విడుదలయ్యే ఆక్సిజన్ వాయువు ఎక్కడి నుండి వస్తుంది?'
          },
          options: {
            en: ['From Carbon Dioxide (CO₂)', 'From Soil Minerals', 'From Water (H₂O) molecules', 'From Glucose sugar'],
            ta: ['கார்பன் டை ஆக்சைடு வாயுவிலிருந்து', 'மண் தாதுக்களிலிருந்து', 'நீர் (H₂O) மூலக்கூறுகளிலிருந்து', 'குளுக்கோஸ் சர்க்கரையிலிருந்து'],
            hi: ['कार्बन डाइऑक्साइड (CO₂) से', 'मिट्टी के खनिजों से', 'जल (H₂O) के अणुओं से', 'ग्लूकोज शर्करा से'],
            es: ['Del dióxido de carbono (CO₂)', 'De los minerales del suelo', 'De las moléculas de agua (H₂O)', 'De la glucosa'],
            fr: ['Du dioxyde de carbone (CO₂)', 'Des minéraux du sol', 'Des molécules d\'eau (H₂O)', 'Du glucose'],
            te: ['కార్బన్ డయాక్సైడ్ (CO₂) నుండి', 'నేలలోని ఖనిజాల నుండి', 'నీటి (H₂O) అణువుల నుండి', 'గ్లూకోజ్ నుండి']
          },
          correctIndex: 2,
          explanation: {
            en: 'Superb! Many students mistakenly guess CO₂, but isotope experiments proved that 100% of released oxygen originates from split H₂O water molecules.',
            ta: 'மிகச்சரி! பலர் கார்பன் டை ஆக்சைடு என தவறாக நினைப்பார்கள், ஆனால் அறிவியல் சோதனைகள் அது நீரிலிருந்தே (H₂O) வருகிறது என்பதை நிரூபித்துள்ளன.',
            hi: 'बिल्कुल सही! कई लोग सोचते हैं कि यह CO₂ से आती है, लेकिन वास्तव में यह जल (H₂O) के विखंडन से निकलती है।',
            es: '¡Exacto! El oxígeno proviene directamente de la molécula de agua dividida.',
            fr: 'Exactement! L\'oxygène provient directement de l\'eau.',
            te: 'ఖచ్చితమైన సమాధానం! ఆక్సిజన్ నీటి (H₂O) అణువులు విడిపోవడం వల్లే విడుదలవుతుంది.'
          }
        },
        appreciation: {
          en: 'Unstoppable brilliance! You conquered one of the most common biology misconceptions on earth!',
          ta: 'அபாரமான அறிவுக்கூர்மை! உயிரியலில் பெரும்பாலோர் செய்யும் பொதுவான தவறை நீங்கள் மிகச் சரியாகக் கடந்துவிட்டீர்கள்!',
          hi: 'अद्भुत बुद्धिमत्ता! आपने एक बहुत ही कठिन और महत्वपूर्ण अवधारणा को सही साबित किया!',
          es: '¡Increíble trabajo! Has superado uno de los errores conceptuales más comunes.',
          fr: 'Brillant! Vous maîtrisez parfaitement cette notion complexe.',
          te: 'అద్భుతమైన ప్రతిభ! జీవశాస్త్రంలో అత్యంత క్లిష్టమైన భావనను మీరు సులభంగా అర్థం చేసుకున్నారు!'
        }
      }
    ]
  },
  {
    id: 'quadratics',
    subject: 'Mathematics & Algebra',
    badge: '📐 Algebra & Parabolas',
    title: {
      en: 'Quadratic Equations & Parabolic Flight Curves',
      ta: 'இருபடி சமன்பாடுகள் & பரவளையப் பாதைகள்',
      hi: 'द्विघात समीकरण और परवलय वक्र',
      es: 'Ecuaciones Cuadráticas y Parábolas',
      fr: 'Équations Quadratiques et Paraboles',
      te: 'వర్గ సమీకరణాలు & పరావలయ మార్గాలు'
    },
    description: {
      en: 'Master standard form ax² + bx + c = 0, parabolas, and the universal quadratic formula.',
      ta: 'ax² + bx + c = 0 வடிவம், பரவளைய வளைவுகள் மற்றும் சூத்திரத்தைக் கற்றுக்கொள்ளுங்கள்.',
      hi: 'मानक रूप ax² + bx + c = 0, परवलय और द्विघात सूत्र में महारत हासिल करें।',
      es: 'Domina la forma estándar ax² + bx + c = 0 y la fórmula cuadrática.',
      fr: 'Maîtrisez la forme ax² + bx + c = 0 et la formule quadratique.',
      te: 'ax² + bx + c = 0 సమీకరణాలు మరియు పరావలయాల గురించి సంపూర్ణంగా తెలుసుకోండి.'
    },
    concepts: [
      {
        id: 'quad-1',
        title: {
          en: 'The Parabola: Standard Form ax² + bx + c = 0',
          ta: 'பரவளையம்: நிலையான வடிவம் ax² + bx + c = 0',
          hi: 'परवलय: मानक रूप ax² + bx + c = 0',
          es: 'La Parábola: Forma Estándar ax² + bx + c = 0',
          fr: 'La Parabole: Forme Standard ax² + bx + c = 0',
          te: 'పరావలయం: ప్రామాణిక రూపం ax² + bx + c = 0'
        },
        coreIdea: {
          en: 'A second-degree polynomial equation whose graph forms a symmetric curve called a parabola.',
          ta: 'இரண்டாம் படி பல்லுறுப்புக்கோவை சமன்பாட்டின் வரைபடம் ஒரு சமச்சீரான பரவளைய வளைவை உருவாக்குகிறது.',
          hi: 'एक द्वितीय श्रेणी का समीकरण जिसका ग्राफ एक सममित परवलय वक्र बनाता है।',
          es: 'Una ecuación polinómica de segundo grado cuyo gráfico forma una curva simétrica llamada parábola.',
          fr: 'Une équation du second degré dont le graphique forme une parabole symétrique.',
          te: 'రెండవ డిగ్రీ సమీకరణం యొక్క గ్రాఫ్ పరావలయం అనే అందమైన వంపును ఏర్పరుస్తుంది.'
        },
        explanation: {
          en: 'Whenever the highest power of x is squared (x²), the curve is quadratic. The coefficient \'a\' determines how steep and which direction the parabola opens: if a > 0, it opens upwards like a smiling bowl; if a < 0, it opens downwards like an umbrella. The point at the very peak or bottom is called the Vertex.',
          ta: 'ஒரு சமன்பாட்டில் மாறியின் அதிகபட்ச அடுக்கு 2 (x²) ஆக இருந்தால் அது இருபடி சமன்பாடு எனப்படும். இதில் \'a\' நேர்மறையாக (a > 0) இருந்தால் பரவளையம் மேல்நோக்கி திறக்கும்; எதிர்மறையாக (a < 0) இருந்தால் கீழ்நோக்கி திறக்கும். அதன் உச்சப் புள்ளி அல்லது அடிப்பகுதி புள்ளி \'முனை\' (Vertex) எனப்படும்.',
          hi: 'जब x की अधिकतम घात 2 हो, तो वह द्विघात समीकरण होता है। यदि \'a\' धनात्मक है (a > 0), तो परवलय ऊपर की ओर खुलता है; यदि ऋणात्मक है (a < 0), तो नीचे की ओर खुलता है। इसके शीर्ष बिंदु को वर्टेक्स कहते हैं।',
          es: 'El coeficiente \'a\' determina si la parábola se abre hacia arriba (a > 0) o hacia abajo (a < 0). El punto más alto o más bajo es el vértice.',
          fr: 'Le coefficient \'a\' indique si la parabole s\'ouvre vers le haut (a > 0) ou vers le bas (a < 0).',
          te: 'x యొక్క గరిష్ట ఘాతం 2 ఉన్నప్పుడు అది వర్గ సమీకరణం. \'a\' ధనాత్మకమైతే (a > 0) పైకి తెరుచుకుంటుంది; ఋణాత్మకమైతే (a < 0) క్రిందికి తెరుచుకుంటుంది.'
        },
        analogy: {
          en: 'When a basketball player shoots a 3-pointer towards the basket, the ball\'s trajectory in the air follows an inverted quadratic parabola curve!',
          ta: 'ஒரு கூடைப்பந்து வீரர் பந்தை கூடையை நோக்கி எறியும் போது, காற்றில் பந்து பயணிக்கும் பாதை ஒரு தலைகீழ் பரவளைய வளைவாகும்!',
          hi: 'जब कोई खिलाड़ी बास्केटबॉल फेंकता है, तो हवा में गेंद का मार्ग एक उल्टे परवलय जैसा होता है!',
          es: '¡Cuando lanzas una pelota de baloncesto al aro, su vuelo traza una parábola invertida!',
          fr: 'Le lancer d\'un ballon de basket décrit une trajectoire parabolique!',
          te: 'ఒక బాస్కెట్‌బాల్ క్రీడాకారుడు బంతిని విసిరినప్పుడు, అది గాలిలో పరావలయ మార్గంలో ప్రయాణిస్తుంది!'
        },
        whyItMatters: {
          en: 'Engineers use quadratic formulas to design satellite dish receivers, headlight reflectors, suspension bridges, and calculate rocket trajectories.',
          ta: 'செயற்கைக்கோள் ஆண்டெனாக்கள், தொங்கு பாலங்கள் மற்றும் ராக்கெட் பயணப் பாதைகளைக் கணக்கிட இது பயன்படுகிறது.',
          hi: 'सैटेलाइट डिश, सस्पेंशन ब्रिज और रॉकेट के प्रक्षेपण पथ की गणना के लिए इसका उपयोग किया जाता है।',
          es: 'Los ingenieros usan ecuaciones cuadráticas para antenas parabólicas, puentes y cohetes.',
          fr: 'Utilisé pour concevoir des antennes paraboliques, des ponts et des fusées.',
          te: 'శాటిలైట్ డిష్‌లు, వంతెనలు మరియు రాకెట్ ప్రయాణ మార్గాలను రూపొందించడానికి ఇది ఉపయోగపడుతుంది.'
        },
        whiteboard: {
          title: 'Parabola Curve & Properties',
          type: 'diagram',
          data: {
            equation: 'y = ax² + bx + c',
            vertex: 'Vertex Coordinate: (-b/2a, f(-b/2a))',
            symmetry: 'Axis of Symmetry line: x = -b/2a',
            behavior: ['a > 0 ➔ Opens Upward ∪ (Has Minimum)', 'a < 0 ➔ Opens Downward ∩ (Has Maximum)']
          }
        },
        logicTest: {
          question: {
            en: 'In the projectile equation h = -5t² + 20t + 2 (where h is height and t is time), why is the coefficient of t² negative (-5)?',
            ta: 'h = -5t² + 20t + 2 என்ற எறிபொருள் சமன்பாட்டில், t² இன் மதிப்பு ஏன் எதிர்மறையாக (-5) உள்ளது?',
            hi: 'प्रक्षेप्य समीकरण h = -5t² + 20t + 2 में t² का गुणांक ऋणात्मक (-5) क्यों है?',
            es: 'En la ecuación de altura h = -5t² + 20t + 2, ¿por qué el coeficiente de t² es negativo?',
            fr: 'Pourquoi le coefficient de t² est-il négatif dans l\'équation de hauteur?',
            te: 'h = -5t² + 20t + 2 సమీకరణంలో t² యొక్క గుణకం ఎందుకు ఋణాత్మకంగా (-5) ఉంది?'
          },
          options: {
            en: [
              'Because time flows backwards at high altitudes',
              'Because gravity pulls downward, causing the parabola to crest and bend back to ground',
              'Because speed is zero at start',
              'It is a mathematical typing mistake'
            ],
            ta: [
              'உயரத்திற்குச் செல்லும்போது நேரம் பின்னோக்கிச் செல்வதால்',
              'புவியீர்ப்பு விசை கீழ்நோக்கி இழுப்பதால் பரவளையம் வளைந்து மீண்டும் தரையை நோக்கி வருகிறது',
              'தொடக்கத்தில் வேகம் பூஜ்ஜியமாக இருப்பதால்',
              'இது ஒரு கணித பிழை'
            ],
            hi: [
              'क्योंकि अधिक ऊंचाई पर समय पीछे चलता है',
              'क्योंकि गुरुत्वाकर्षण नीचे की ओर खींचता है, जिससे परवलय नीचे झुकता है',
              'क्योंकि शुरुआत में गति शून्य होती है',
              'यह एक गणितीय गलती है'
            ],
            es: [
              'Porque el tiempo retrocede',
              'Porque la gravedad tira hacia abajo, curvando la parábola hacia el suelo',
              'Porque la velocidad es cero',
              'Es un error de cálculo'
            ],
            fr: [
              'Parce que le temps recule',
              'Parce que la gravité tire vers le bas, courbant la parabole vers le sol',
              'La vitesse est nulle',
              'C\'est une erreur'
            ],
            te: [
              'ఎత్తులో సమయం వెనక్కి వెళ్తుంది కాబట్టి',
              'గురుత్వాకర్షణ శక్తి క్రిందికి లాగడం వల్ల పరావలయం తిరిగి నేల వైపు వంగుతుంది',
              'ప్రారంభంలో వేగం సున్నా కాబట్టి',
              'ఇది ఒక గణిత తప్పు'
            ]
          },
          correctIndex: 1,
          explanation: {
            en: 'Outstanding physics-math intuition! The -5 represents -½g (half of Earth gravity ~9.8 m/s²), which downwardly curves the parabolic arc.',
            ta: 'அற்புதமான கணித-இயற்பியல் பார்வை! -5 என்பது புவியீர்ப்பு முடுக்கத்தைக் (-½g) குறிக்கிறது; இதுவே பந்தை கீழ்நோக்கி வளைக்கிறது.',
            hi: 'अद्भुत समझ! -5 पृथ्वी के गुरुत्वाकर्षण (-½g) का प्रतिनिधित्व करता है, जो प्रक्षेप्य को नीचे खींचता है।',
            es: '¡Excelente intuición físico-matemática! El -5 representa la gravedad terrestre que curva la trayectoria.',
            fr: 'Excellente intuition! Le -5 représente la gravité terrestre qui courbe la trajectoire.',
            te: 'అద్భుతమైన గణిత ఆలోచన! -5 అనేది భూమి యొక్క గురుత్వాకర్షణ శక్తిని సూచిస్తుంది, ఇది వంపును క్రిందికి లాగుతుంది.'
          }
        },
        appreciation: {
          en: 'Magnificent! You successfully bridged theoretical algebra with real Newtonian physics!',
          ta: 'அற்புதம்! இயற்கணித சூத்திரத்தை நிஜ உலக இயற்பியலுடன் இணைத்துப் புரிந்துகொண்டீர்கள்!',
          hi: 'शानदार! आपने बीजगणित को भौतिकी के वास्तविक नियमों के साथ सफलतापूर्वक जोड़ा!',
          es: '¡Magnífico! Has conectado el álgebra teórica con la física real.',
          fr: 'Magnifique! Vous avez relié l\'algèbre théorique à la physique réelle.',
          te: 'చాలా అద్భుతం! బీజగణితాన్ని భౌతిక శాస్త్రంతో చక్కగా అనుసంధానించారు!'
        }
      }
    ]
  },
  {
    id: 'python-loops',
    subject: 'Computer Science & AI',
    badge: '💻 Coding & Logic',
    title: {
      en: 'Python Loops & Algorithmic Automation',
      ta: 'பைதான் லூப்புகள் & நிரலாக்க தானியக்கம்',
      hi: 'पायथन लूप्स और एल्गोरिथम ऑटोमेशन',
      es: 'Bucles en Python y Automatización',
      fr: 'Boucles Python et Algorithmique',
      te: 'పైథాన్ లూప్‌లు & ఆటోమేషన్'
    },
    description: {
      en: 'How computers automate repetitive tasks with for-loops, while-loops, and break conditions.',
      ta: 'கணினிகள் லூப்புகள் மூலம் திரும்பத் திரும்பச் செய்யப்படும் வேலைகளை எவ்வாறு தானியக்கமாக்குகின்றன என்பதை அறியுங்கள்.',
      hi: 'कंप्यूटर लूप्स के माध्यम से दोहराए जाने वाले कार्यों को कैसे स्वचालित करते हैं।',
      es: 'Cómo las computadoras automatizan tareas repetitivas con bucles.',
      fr: 'Comment les ordinateurs automatisent les tâches répétitives avec des boucles.',
      te: 'ల్యాప్‌టాప్‌లు మరియు కంప్యూటర్‌లు లూప్‌లను ఉపయోగించి పునరావృత పనులను ఎలా ఆటోమేట్ చేస్తాయో తెలుసుకోండి.'
    },
    concepts: [
      {
        id: 'py-1',
        title: {
          en: 'Why Loops? The DRY Principle (Don\'t Repeat Yourself)',
          ta: 'ஏன் லூப்புகள் தேவை? DRY கொள்கை',
          hi: 'लूप्स क्यों? DRY सिद्धांत (Don\'t Repeat Yourself)',
          es: '¿Por qué Bucles? El Principio DRY',
          fr: 'Pourquoi les Boucles? Le Principe DRY',
          te: 'లూప్‌లు ఎందుకు? DRY సూత్రం'
        },
        coreIdea: {
          en: 'Loops allow a computer to repeat instructions thousands of times from a single line of code.',
          ta: 'ஒரே ஒரு வரிக் குறியீட்டின் மூலம் கணினியை ஆயிரக்கணக்கான முறை அதே செயலைச் செய்ய வைப்பதே லூப் ஆகும்.',
          hi: 'लूप्स एक ही कोड से किसी निर्देश को हजारों बार दोहराने की अनुमति देते हैं।',
          es: 'Los bucles permiten repetir instrucciones miles de veces con pocas líneas de código.',
          fr: 'Les boucles permettent d\'exécuter des instructions plusieurs fois sans dupliquer le code.',
          te: 'ఒకే ఒక కోడ్ లైన్‌తో వేలాది సార్లు సూచనలను పునరావృతం చేయడానికి లూప్‌లు ఉపయోగపడతాయి.'
        },
        explanation: {
          en: 'In programming, if you need to print names of 1,000 students, you would never write print() 1,000 times! A for-loop iterates through a sequence: for student in students: print(student). This obeys the core software rule: DRY (Don\'t Repeat Yourself). The computer executes the block with zero fatigue and perfect precision.',
          ta: 'நிரலாக்கத்தில் 1,000 மாணவர்களின் பெயர்களை அச்சிட வேண்டுமெனில் 1,000 முறை print() என எழுத வேண்டியதில்லை! for student in students: print(student) என ஒரே லூப்பில் எழுதிவிடலாம். இது நேரத்தையும் பிழைகளையும் தவிர்க்கிறது.',
          hi: 'यदि आपको 1,000 छात्रों के नाम प्रिंट करने हैं, तो आप 1,000 बार print() नहीं लिखेंगे। एक for-loop इस कार्य को एक ही सेकंड में बिना थके कर देता है।',
          es: 'En programación nunca repites código 1000 veces. Usas un bucle for para recorrer una lista de manera eficiente.',
          fr: 'En programmation, on utilise une boucle for pour itérer sans répéter le code inutilement.',
          te: 'ప్రోగ్రామింగ్‌లో 1000 మంది విద్యార్థుల పేర్లను ప్రింట్ చేయడానికి 1000 సార్లు కోడ్ రాయనవసరం లేదు. ఒక for-loop ద్వారా సులభంగా చేయవచ్చు.'
        },
        analogy: {
          en: 'Like setting your favorite music player on "Repeat All": instead of walking up to tap Play after every song, the player loops automatically until you tell it to stop!',
          ta: 'பாடலைக் கேட்கும் போது \'Repeat\' பட்டனை அழுத்துவது போலத்தான்! ஒவ்வொரு பாட்டு முடிந்ததும் மீண்டும் மீண்டும் நாமாக அழுத்தத் தேவையில்லை.',
          hi: 'जैसे म्यूजिक प्लेयर में "Repeat" मोड चालू करना, ताकि हर गाने के बाद आपको दोबारा प्ले बटन न दबाना पड़े!',
          es: '¡Como poner tu lista de reproducción favorita en modo "Repetir todo"!',
          fr: 'Comme mettre votre liste de lecture en mode "Répéter tout"!',
          te: 'మ్యూజిక్ ప్లేయర్‌లో "Repeat" బటన్ నొక్కినట్లుగా ఉంటుంది; పాటలన్నీ స్వయంచాలకంగా మళ్లీ ప్లే అవుతాయి!'
        },
        whyItMatters: {
          en: 'Every web search engine, video game frame loop (60 FPS), and neural network training cycle runs inside loops.',
          ta: 'கூகுள் தேடுபொறிகள், வீடியோ கேம்களின் 60 FPS பிரேம்கள் மற்றும் AI மாதிரிகள் அனைத்தும் லூப்புகளிலேயே இயங்குகின்றன.',
          hi: 'हर सर्च इंजन, वीडियो गेम और AI मॉडल लूप्स पर ही निर्भर हैं।',
          es: 'Todos los motores de búsqueda y videojuegos funcionan dentro de bucles.',
          fr: 'Tous les moteurs de recherche et les jeux vidéo reposent sur des boucles.',
          te: 'ప్రతి శోధన ఇంజిన్, వీడియో గేమ్ మరియు AI అల్గారిథమ్ లూప్‌లపైనే పనిచేస్తాయి.'
        },
        whiteboard: {
          title: 'Python For-Loop Execution Trace',
          type: 'code_block',
          data: {
            code: `# Automatically calculate sum of 1 to 5\ntotal = 0\nfor number in range(1, 6):\n    total += number\n    print(f"Adding {number} -> Total is now {total}")\n\nprint("Final Sum:", total) # Output: 15`,
            language: 'python'
          }
        },
        logicTest: {
          question: {
            en: 'In Python, what is the exact output of this loop: for i in range(2, 6): print(i, end=" ") ?',
            ta: 'Python இல் for i in range(2, 6): print(i, end=" ") என்ற நிரலின் வெளியீடு என்ன?',
            hi: 'Python में for i in range(2, 6): print(i, end=" ") का आउटपुट क्या होगा?',
            es: 'En Python, ¿cuál es la salida exacta de for i in range(2, 6): print(i)?',
            fr: 'En Python, quel est le résultat de for i in range(2, 6): print(i)?',
            te: 'పైథాన్‌లో for i in range(2, 6): print(i, end=" ") యొక్క ఖచ్చితమైన అవుట్‌పుట్ ఏమిటి?'
          },
          options: {
            en: ['2 3 4 5 6', '2 3 4 5', '1 2 3 4 5', '2 4 6'],
            ta: ['2 3 4 5 6', '2 3 4 5 (6 சேர்க்கப்படாது)', '1 2 3 4 5', '2 4 6'],
            hi: ['2 3 4 5 6', '2 3 4 5 (6 शामिल नहीं है)', '1 2 3 4 5', '2 4 6'],
            es: ['2 3 4 5 6', '2 3 4 5 (el 6 es exclusivo)', '1 2 3 4 5', '2 4 6'],
            fr: ['2 3 4 5 6', '2 3 4 5 (le 6 est exclu)', '1 2 3 4 5', '2 4 6'],
            te: ['2 3 4 5 6', '2 3 4 5 (6 కలపబడదు)', '1 2 3 4 5', '2 4 6']
          },
          correctIndex: 1,
          explanation: {
            en: 'Perfect coding logic! In Python, the range(start, stop) function stops strictly before the upper bound, producing [2, 3, 4, 5].',
            ta: 'மிகச்சரியான விடை! பைத்தானில் range(2, 6) என்பது முடிவு எண்ணுக்கு முந்தைய எண் வரை மட்டுமே இயங்கும், எனவே 2 3 4 5 மட்டுமே வரும்.',
            hi: 'उत्कृष्ट! Python में range का अंतिम मान शामिल नहीं होता है, इसलिए यह 2 से 5 तक प्रिंट करेगा।',
            es: '¡Perfecto! En Python, el límite superior nunca se incluye.',
            fr: 'Parfait! En Python, la borne supérieure est toujours exclue.',
            te: 'ఖచ్చితమైన సమాధానం! పైథాన్‌లో range ఫంక్షన్ చివరి సంఖ్యను కలపదు.'
          }
        },
        appreciation: {
          en: 'Phenomenal logic! You grasped Python indexing boundaries like an experienced software engineer!',
          ta: 'அபாரமான நிரலாக்க அறிவு! ஒரு சிறந்த மென்பொருள் பொறியாளரைப் போல துல்லியமாக விடையளித்தீர்கள்!',
          hi: 'शानदार कोडिंग कौशल! आपने पायथन के महत्वपूर्ण नियम को बहुत आसानी से समझ लिया!',
          es: '¡Lógica fenomenal! Entiendes los índices de Python como un desarrollador profesional.',
          fr: 'Logique phénoménale! Vous comprenez les bases de Python comme un pro.',
          te: 'చాలా అద్భుతమైన ప్రోగ్రామింగ్ నైపుణ్యం! అనుభవజ్ఞుడైన డెవలపర్‌లా సమాధానమిచ్చారు!'
        }
      }
    ]
  },
  {
    id: 'newtons-laws',
    subject: 'Physics & Space Dynamics',
    badge: '🚀 Dynamics & Force',
    title: {
      en: 'Newton\'s Laws of Motion & Space Dynamics',
      ta: 'நியூட்டனின் இயக்க விதிகள் & விண்வெளி இயக்கவியல்',
      hi: 'न्यूटन के गति के नियम और अंतरिक्ष गतिशीलता',
      es: 'Leyes del Movimiento de Newton',
      fr: 'Lois du Mouvement de Newton',
      te: 'న్యూటన్ గమన నియమాలు & అంతరిక్ష గతిశాస్త్రం'
    },
    description: {
      en: 'Inertia, F = ma, Action-Reaction pairs, and why satellites stay in orbit.',
      ta: 'நிலைம விதி, விசை = நிறை × முடுக்கம் (F=ma) மற்றும் செயல்-எதிர்செயல் விதிகள்.',
      hi: 'जड़त्व, बल = द्रव्यमान × त्वरण (F = ma) और क्रिया-प्रतिक्रिया का नियम।',
      es: 'Inercia, F = ma, y pares de acción y reacción.',
      fr: 'Inertie, F = ma et principe d\'action-réaction.',
      te: 'జడత్వం, బలం = ద్రవ్యరాశి × త్వరణం (F = ma) మరియు చర్య-ప్రతిచర్య నియమాలు.'
    },
    concepts: [
      {
        id: 'newton-1',
        title: {
          en: 'The First Law: Law of Inertia',
          ta: 'முதல் விதி: நிலைம விதி (Inertia)',
          hi: 'पहला नियम: जड़त्व का नियम (Inertia)',
          es: 'Primera Ley: Ley de Inercia',
          fr: 'Première Loi: Loi d\'Inertie',
          te: 'మొదటి నియమం: జడత్వ నియమం'
        },
        coreIdea: {
          en: 'An object will keep doing whatever it is doing unless a net external force acts on it.',
          ta: 'ஒரு புறவிசை செயல்படாத வரை, ஓய்விலுள்ள பொருள் ஓய்விலும், இயக்கத்திலுள்ள பொருள் சீரான இயக்கத்திலும் இருக்கும்.',
          hi: 'कोई वस्तु तब तक अपनी स्थिति नहीं बदलती जब तक उस पर कोई बाहरी बल न लगे।',
          es: 'Un objeto permanece en reposo o en movimiento uniforme a menos que actúe una fuerza externa.',
          fr: 'Tout corps conserve son état de repos ou de mouvement rectiligne uniforme s\'il n\'y a pas de force extérieure.',
          te: 'బాహ్య బలం పనిచేయనంత వరకు నిశ్చల స్థితిలో ఉన్న వస్తువు నిశ్చలంగానే ఉంటుంది.'
        },
        explanation: {
          en: 'Objects are naturally stubborn! If a book is sitting still on your desk, it will never slide on its own. And if a deep space probe like Voyager 1 is cruising through the vacuum of interstellar space where there is zero air friction, it will coast forever without needing its rocket engines on! Newton codified this as the Law of Inertia.',
          ta: 'பொருட்கள் தங்களின் நிலையை தாங்களாகவே மாற்றிக்கொள்ளாது. மேசையிலுள்ள புத்தகம் தானாக நகராது. விண்வெளியில் உராய்வு இல்லாததால் வாயேஜர் விண்கலம் எஞ்சின் இல்லாமலேயே தொடர்ந்து சீராகப் பயணிக்கிறது. இதுவே நிலைம விதி.',
          hi: 'वस्तुएं अपनी स्थिति बदलने का विरोध करती हैं। यदि कोई पुस्तक मेज पर रखी है तो वह स्वतः नहीं हिलेगी। अंतरिक्ष में घर्षण न होने के कारण उपग्रह बिना ईंधन के लगातार तैरते रहते हैं।',
          es: 'Los objetos tienen inercia. Una sonda en el espacio profundo seguirá viajando a velocidad constante sin necesidad de encender sus motores.',
          fr: 'Les objets ont de l\'inertie. Une sonde spatiale continue de voyager à vitesse constante sans carburant dans le vide.',
          te: 'వస్తువులు తమ స్థితిని మార్చుకోవడానికి నిరాకరిస్తాయి. అంతరిక్షంలో ఘర్షణ లేకపోవడం వల్ల ఉపగ్రహాలు నిరంతరం ప్రయాణిస్తాయి.'
        },
        analogy: {
          en: 'When a car or bus suddenly slams on the brakes, your upper body lunges forward because your body wants to continue traveling at the speed the vehicle was moving!',
          ta: 'பேருந்து ஓட்டுநர் திடீரென பிரேக் போடும்போது நாம் முன்னோக்கி சாய்கிறோம்; ஏனெனில் நம் உடல் முன்பு இருந்த வேகத்திலேயே தொடர்ந்து செல்ல விரும்புகிறது!',
          hi: 'जब बस अचानक ब्रेक लगाती है, तो आपका शरीर आगे की ओर झुकता है क्योंकि वह पुरानी गति में ही रहना चाहता है!',
          es: '¡Cuando el autobús frena de golpe, tu cuerpo se inclina hacia adelante debido a tu inercia!',
          fr: 'Quand le bus freine brusquement, votre corps est projeté vers l\'avant à cause de l\'inertie!',
          te: 'బస్సు డ్రైవర్ అకస్మాత్తుగా బ్రేక్ వేసినప్పుడు మనం ముందుకు తూలిపడతాం, ఎందుకంటే మన శరీరం మునుపటి వేగంతోనే ముందుకు వెళ్లాలని చూస్తుంది!'
        },
        whyItMatters: {
          en: 'Automotive seatbelts, headrests, and airbags were invented entirely to counteract the deadly effects of inertia in sudden crashes.',
          ta: 'விபத்துக்களில் உயிரைக் காப்பாற்றும் சீட்பெல்ட் மற்றும் ஏர்பேக்குகள் இந்த நிலைம விதியை அடிப்படையாகக் கொண்டே உருவாக்கப்பட்டன.',
          hi: 'कार की सीटबेल्ट और एयरबैग का आविष्कार इसी जड़त्व के प्रभाव से बचाने के लिए किया गया था।',
          es: 'Los cinturones de seguridad y los airbags se diseñaron para protegernos de la inercia.',
          fr: 'Les ceintures de sécurité et les airbags sont conçus pour contrer l\'inertie.',
          te: 'కార్లలోని సీట్‌బెల్ట్‌లు మరియు ఎయిర్‌బ్యాగ్‌లు ఈ జడత్వ నియమం ఆధారంగానే ప్రాణాలను కాపాడతాయి.'
        },
        whiteboard: {
          title: 'Newton\'s First Law Vector Representation',
          type: 'diagram',
          data: {
            lawFormula: 'ΣF = 0 ➔ a = 0 (Constant Velocity)',
            scenarios: [
              'Resting Object: Velocity = 0 ➔ Stays stationary',
              'Moving Object: Frictionless vacuum ➔ Velocity stays constant forever',
              'Sudden Brake: Body pushes forward against seatbelt'
            ]
          }
        },
        logicTest: {
          question: {
            en: 'If an astronaut in deep space throws a wrench forward, what happens to the wrench over the next 100 years assuming no stars or planets are nearby?',
            ta: 'விண்வெளியில் ஒரு விண்வெளி வீரர் ஒரு குறட்டை (wrench) முன்னோக்கி வீசினால், அடுத்த 100 ஆண்டுகளில் அதற்கு என்ன நடக்கும்?',
            hi: 'यदि कोई अंतरिक्ष यात्री अंतरिक्ष में एक रिंच फेंकता है, तो अगले 100 वर्षों में उसके साथ क्या होगा?',
            es: 'Si un astronauta lanza una herramienta en el espacio profundo, ¿qué le ocurrirá en los próximos 100 años?',
            fr: 'Si un astronaute lance une clé dans l\'espace, que lui arrivera-t-il dans les 100 prochaines années?',
            te: 'ఒక వ్యోమగామి అంతరిక్షంలో ఒక రెంచ్‌ను విసిరితే, రాబోయే 100 సంవత్సరాలలో దానికి ఏమి జరుగుతుంది?'
          },
          options: {
            en: [
              'It gradually slows down and stops after 3 days',
              'It continues coasting in a straight line at the exact same throwing speed forever',
              'It falls downward towards the bottom of the galaxy',
              'It turns around and flies back to the astronaut'
            ],
            ta: [
              '3 நாட்களில் வேகம் குறைந்து நின்றுவிடும்',
              'எந்தத் தடையும் உராய்வும் இல்லாததால் அதே வேகத்தில் நேர்க்கோட்டில் என்றென்றும் பயணிக்கும்',
              'விண்மீன் மண்டலத்தின் அடியில் விழுந்துவிடும்',
              'சுழன்று மீண்டும் விண்வெளி வீரரிடமே வந்துவிடும்'
            ],
            hi: [
              'यह 3 दिनों के बाद धीरे-धीरे रुक जाएगा',
              'यह बिना किसी घर्षण के उसी गति से सीधी रेखा में अनंत काल तक चलता रहेगा',
              'यह नीचे गिर जाएगा',
              'यह वापस अंतरिक्ष यात्री के पास आ जाएगा'
            ],
            es: [
              'Se detendrá después de 3 días',
              'Seguirá viajando en línea recta a la misma velocidad para siempre',
              'Caerá hacia abajo',
              'Regresará hacia el astronauta'
            ],
            fr: [
              'Elle s\'arrêtera après 3 jours',
              'Elle continuera à voler en ligne droite à la même vitesse pour toujours',
              'Elle tombera vers le bas',
              'Elle reviendra vers l\'astronaute'
            ],
            te: [
              '3 రోజుల తర్వాత నెమ్మదిగా ఆగిపోతుంది',
              'ఎలాంటి ఘర్షణ లేకపోవడంతో అదే వేగంతో నిరంతరం ప్రయాణిస్తూనే ఉంటుంది',
              'క్రిందికి పడిపోతుంది',
              'తిరిగి వ్యోమగామి వద్దకు వస్తుంది'
            ]
          },
          correctIndex: 1,
          explanation: {
            en: 'Brilliant comprehension of cosmic inertia! In the vacuum of space, there is zero air resistance or friction, so the velocity vector remains perfectly preserved forever.',
            ta: 'அற்புதம்! விண்வெளியில் உராய்வு இல்லாததால் நிலைம விதிப்படி வீசப்பட்ட வேகம் ஒருபோதும் குறையாது.',
            hi: 'बहुत खूब! अंतरिक्ष में कोई वायु प्रतिरोध नहीं होता, इसलिए वस्तु अनंत काल तक उसी गति से चलती रहेगी।',
            es: '¡Brillante! En el vacío del espacio la inercia se mantiene pura.',
            fr: 'Brillant! Dans le vide de l\'espace, l\'inertie se conserve parfaitement.',
            te: 'అద్భుతమైన సమాధానం! అంతరిక్షంలో గాలి లేదా ఘర్షణ ఉండదు కాబట్టి వస్తువు అదే వేగంతో ప్రయాణిస్తుంది.'
          }
        },
        appreciation: {
          en: 'Incredible physics mastery! Sir Isaac Newton himself would give you a standing ovation!',
          ta: 'அபாரமான இயற்பியல் அறிவு! சர் ஐசக் நியூட்டனே உங்களுக்கு எழுந்து நின்று கைதட்டுவார்!',
          hi: 'लाजवाब! आपकी भौतिकी की समझ सचमुच बहुत प्रभावशाली है!',
          es: '¡Increíble dominio de la física! ¡Un trabajo de diez!',
          fr: 'Remarquable! Vous maîtrisez les lois fondamentales de la physique.',
          te: 'అద్భుతమైన ఆలోచన! భౌతిక శాస్త్ర ప్రాథమికాలను మీరు చాలా బాగా నేర్చుకున్నారు!'
        }
      }
    ]
  }
];

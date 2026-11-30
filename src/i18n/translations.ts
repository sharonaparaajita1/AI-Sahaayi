export type Language = 'en' | 'ta' | 'hi' | 'te' | 'ml' | 'kn';

export const LANGUAGE_OPTIONS: { code: Language; nativeName: string; englishName: string }[] = [
  { code: 'en', nativeName: 'English', englishName: 'English' },
  { code: 'ta', nativeName: 'தமிழ்', englishName: 'Tamil' },
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi' },
  { code: 'te', nativeName: 'తెలుగు', englishName: 'Telugu' },
  { code: 'ml', nativeName: 'മലയാളം', englishName: 'Malayalam' },
  { code: 'kn', nativeName: 'ಕನ್ನಡ', englishName: 'Kannada' },
];

export interface TranslationBundle {
  tagline: string;
  nav: {
    home: string;
    aiAssistant: string;
    planner: string;
    studentHub: string;
    modules: string;
    resources: string;
    saved: string;
    demos: string;
    trust: string;
    admin: string;
  };
  header: {
    launchAi: string;
    getStarted: string;
    signOut: string;
    guestMode: string;
    searchPlaceholder: string;
  };
  home: {
    badge: string;
    heroTitle: string;
    heroSubtitle: string;
    getStartedBtn: string;
    startSandboxBtn: string;
    exploreModulesBtn: string;
    sandboxTitle: string;
    sandboxDesc: string;
    analyzeBtn: string;
    analyzing: string;
    challengesHeading: string;
    solutionsHeading: string;
    categoriesHeading: string;
    faqHeading: string;
  };
  ai: {
    title: string;
    subtitle: string;
    placeholder: string;
    send: string;
    temporaryNotice: string;
    saveResponse: string;
    saved: string;
    saveToPlanner: string;
    copy: string;
    copied: string;
    regenerate: string;
    clearChat: string;
    voiceInput: string;
    listening: string;
    listenAloud: string;
    stopSpeaking: string;
    reportIssue: string;
    modelLabel: string;
  };
  planner: {
    title: string;
    subtitle: string;
    addTask: string;
    addGoal: string;
    timersTitle: string;
    start: string;
    pause: string;
    resume: string;
    reset: string;
    aiAssistantTitle: string;
    approvePlan: string;
  };
  breathing: {
    title: string;
    subtitle: string;
    inhale: string;
    hold: string;
    exhale: string;
    rest: string;
    start: string;
    pause: string;
    resume: string;
    restart: string;
    finish: string;
    safetyNote: string;
  };
  saved: {
    title: string;
    subtitle: string;
    empty: string;
    deleteBtn: string;
    openBtn: string;
    editBtn: string;
  };
  auth: {
    welcomeTitle: string;
    welcomeSubtitle: string;
    continueGoogle: string;
    continueGuest: string;
    signInEmail: string;
    registerEmail: string;
    forgotPassword: string;
    emailPlaceholder: string;
    passwordPlaceholder: string;
    namePlaceholder: string;
  };
  common: {
    callNow: string;
    copyNumber: string;
    copied: string;
    officialWebsite: string;
    save: string;
    cancel: string;
    delete: string;
    edit: string;
    loading: string;
    retry: string;
  };
  pages: {
    studentHubTitle: string;
    studentHubSubtitle: string;
    resourcesTitle: string;
    resourcesSubtitle: string;
    demosTitle: string;
    demosSubtitle: string;
    trustTitle: string;
    trustSubtitle: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationBundle> = {
  en: {
    tagline: 'Your AI Companion. Your Support. Your Growth.',
    nav: {
      home: 'Home',
      aiAssistant: 'AI Assistant',
      planner: 'OpenPlanner',
      studentHub: 'Student Hub',
      modules: 'Support Modules',
      resources: 'Verified Directory',
      saved: 'Saved Items',
      demos: 'Demo Experience',
      trust: 'Trust Manifesto',
      admin: 'Admin',
    },
    header: {
      launchAi: 'Launch AI Assistant',
      getStarted: 'Get Started',
      signOut: 'Sign Out',
      guestMode: 'Guest Mode',
      searchPlaceholder: 'Search modules, helplines (181, 1930, 14416), career tools, or prompts...',
    },
    home: {
      badge: 'AI SAHAAYI 2.0 • Women Empowerment & Student Support Platform',
      heroTitle: 'Your AI Companion. Your Support. Your Growth.',
      heroSubtitle:
        'An intelligent, multilingual companion helping women, students, and young professionals navigate academics, careers, emotional wellbeing, and digital safety with user-controlled privacy.',
      getStartedBtn: 'Get Started',
      startSandboxBtn: 'Try Intent Sandbox',
      exploreModulesBtn: 'Explore Support Categories',
      sandboxTitle: 'Interactive Intent & Triage Sandbox',
      sandboxDesc:
        'Type any academic, career, wellbeing, financial, or safety concern in English, Tamil, Hindi, Telugu, Malayalam, or Kannada.',
      analyzeBtn: 'Analyze Intent',
      analyzing: 'Analyzing...',
      challengesHeading: 'Real-World Challenges We Address',
      solutionsHeading: 'The AI Sahaayi 2.0 Ecosystem',
      categoriesHeading: 'Explore Support Categories',
      faqHeading: 'Frequently Asked Questions',
    },
    ai: {
      title: 'AI Sahaayi 2.0 Intelligent Assistant',
      subtitle:
        'Context-aware, multilingual dialogue with temporary privacy by default. Save only what you choose.',
      placeholder: 'Ask anything in English, தமிழ், हिन्दी, తెలుగు, മലയാളം, or ಕನ್ನಡ...',
      send: 'Send',
      temporaryNotice:
        'Temporary Session: Conversations are NOT permanently saved unless you explicitly click Save.',
      saveResponse: 'Save Response',
      saved: 'Saved',
      saveToPlanner: 'Save to Planner',
      copy: 'Copy',
      copied: 'Copied',
      regenerate: 'Regenerate',
      clearChat: 'Clear Chat',
      voiceInput: 'Voice Input',
      listening: 'Listening...',
      listenAloud: 'Listen',
      stopSpeaking: 'Stop',
      reportIssue: 'Report Issue',
      modelLabel: 'AI Model',
    },
    planner: {
      title: 'OpenPlanner — AI Productivity & Life System',
      subtitle:
        'Manage daily, weekly, and monthly plans, track goals, run focus timers, and ask the Planner AI to schedule tasks for you.',
      addTask: 'Add Task',
      addGoal: 'Add Goal',
      timersTitle: 'Focus & Study Timers',
      start: 'Start',
      pause: 'Pause',
      resume: 'Resume',
      reset: 'Reset',
      aiAssistantTitle: 'AI Planner Assistant',
      approvePlan: 'Add Approved Tasks to Planner',
    },
    breathing: {
      title: 'Guided Breathing & Grounding Studio',
      subtitle: 'Choose a calm breathing cadence to ease tension and regain steady focus.',
      inhale: 'INHALE',
      hold: 'HOLD',
      exhale: 'EXHALE',
      rest: 'REST',
      start: 'Start Session',
      pause: 'Pause',
      resume: 'Resume',
      restart: 'Restart',
      finish: 'Finish Session',
      safetyNote:
        'Stop immediately if you feel dizzy, lightheaded, or uncomfortable. This exercise is for relaxation only and is not a medical treatment.',
    },
    saved: {
      title: 'Saved Items Vault',
      subtitle:
        'Everything you explicitly chose to save — AI responses, career roadmaps, study plans, and verified resources.',
      empty: 'No saved items yet. Click "Save Response" or "Save" on any module, roadmap, or resource.',
      deleteBtn: 'Delete',
      openBtn: 'Open',
      editBtn: 'Edit',
    },
    auth: {
      welcomeTitle: 'Welcome to AI Sahaayi 2.0',
      welcomeSubtitle:
        'Sign in with Google or Email to sync your Saved Items and OpenPlanner across devices, or continue as a guest.',
      continueGoogle: 'Continue with Google',
      continueGuest: 'Continue as Guest',
      signInEmail: 'Sign In with Email',
      registerEmail: 'Create Email Account',
      forgotPassword: 'Forgot Password?',
      emailPlaceholder: 'you@example.com',
      passwordPlaceholder: 'Password (min 6 chars)',
      namePlaceholder: 'Your Name',
    },
    common: {
      callNow: 'Call Now',
      copyNumber: 'Copy Number',
      copied: 'Copied!',
      officialWebsite: 'Official Website',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      loading: 'Loading...',
      retry: 'Retry',
    },
    pages: {
      studentHubTitle: 'AI Sahaayi Student Hub',
      studentHubSubtitle:
        'Academics, career readiness, skill growth, verified scholarships & internships, and deadline productivity—all connected to OpenPlanner.',
      resourcesTitle: 'Verified Support & Helpline Directory',
      resourcesSubtitle:
        'Every contact includes attribution and verification date. Tap Call Now on mobile or copy any number safely.',
      demosTitle: 'AI Sahaayi 2.0 Interactive Demo Experience',
      demosSubtitle:
        'Choose any of the 5 realistic student & women support scenarios below to experience live multi-turn AI guidance, clarifying questions, OpenPlanner integration, and safety escalation.',
      trustTitle: 'Trust Manifesto & User Privacy Control Center',
      trustSubtitle:
        'Our commitments are grounded in actual platform architecture—temporary chats by default, explicit Save controls, transparent AI boundaries, and verifiable helplines.',
    },
  },
  ta: {
    tagline: 'உங்கள் AI தோழி. உங்கள் துணை. உங்கள் வளர்ச்சி.',
    nav: {
      home: 'முகப்பு',
      aiAssistant: 'AI உதவியாளர்',
      planner: 'செயல் திட்டம்',
      studentHub: 'மாணவர் மையம்',
      modules: 'ஆதரவு பிரிவுகள்',
      resources: 'உதவி எண்கள்',
      saved: 'சேமித்தவை',
      demos: 'மாதிரி அனுபவம்',
      trust: 'நம்பிக்கை & தனியுரிமை',
      admin: 'நிர்வாகம்',
    },
    header: {
      launchAi: 'AI உதவியாளரைத் தொடங்கு',
      getStarted: 'தொடங்குங்கள்',
      signOut: 'வெளியேறு',
      guestMode: 'விருந்தினர் நிலை',
      searchPlaceholder: 'உதவி எண்கள் (181, 1930, 14416), கல்வி, தொழில் கருவிகளைத் தேடுங்கள்...',
    },
    home: {
      badge: 'AI SAHAAYI 2.0 • மகளிர் மேம்பாடு மற்றும் மாணவர் ஆதரவு தளம்',
      heroTitle: 'உங்கள் AI தோழி. உங்கள் துணை. உங்கள் வளர்ச்சி.',
      heroSubtitle:
        'கல்வி, வேலைவாய்ப்பு, மனநலம் மற்றும் இணையப் பாதுகாப்பில் பெண்கள் மற்றும் மாணவிகளுக்கு வழிகாட்டும் பன்மொழி AI துணை.',
      getStartedBtn: 'தொடங்குங்கள்',
      startSandboxBtn: 'உடனடி சோதனை மையம்',
      exploreModulesBtn: 'ஆதரவு பிரிவுகளை ஆராய்க',
      sandboxTitle: 'நேரடி நோக்கப் பகுப்பாய்வு மையம்',
      sandboxDesc: 'உங்கள் கல்வி, தொழில், மனநலம் அல்லது பாதுகாப்பு கேள்வியை தமிழ் அல்லது பிற மொழிகளில் உள்ளிடவும்.',
      analyzeBtn: 'பகுப்பாய்வு செய்க',
      analyzing: 'பகுப்பாய்வு செய்கிறது...',
      challengesHeading: 'நாம் தீர்க்கும் நிஜ வாழ்க்கை சவால்கள்',
      solutionsHeading: 'AI சஹாயி 2.0 தளம்',
      categoriesHeading: 'ஆதரவு பிரிவுகளை ஆராய்க',
      faqHeading: 'அடிக்கடி கேட்கப்படும் கேள்விகள்',
    },
    ai: {
      title: 'AI சஹாயி 2.0 அறிவார்ந்த உதவியாளர்',
      subtitle: 'உரையாடல்கள் தானாக சேமிக்கப்படாது. நீங்கள் விரும்பினால் மட்டுமே சேமிக்கப்படும்.',
      placeholder: 'தமிழ், English அல்லது பிற மொழிகளில் உங்கள் கேள்வியை எழுதுங்கள்...',
      send: 'அனுப்பு',
      temporaryNotice: 'தற்காலிக அமர்வு: நீங்கள் "சேமி" என்பதைக் கிளிக் செய்தால் மட்டுமே உரையாடல் சேமிக்கப்படும்.',
      saveResponse: 'பதிலைச் சேமி',
      saved: 'சேமிக்கப்பட்டது',
      saveToPlanner: 'திட்டத்தில் சேர்',
      copy: 'நகலெடு',
      copied: 'நகலெடுக்கப்பட்டது',
      regenerate: 'மீண்டும் உருவாக்கு',
      clearChat: 'அமர்வை அழி',
      voiceInput: 'குரல் உள்ளீடு',
      listening: 'கேட்கிறது...',
      listenAloud: 'கேளுங்கள்',
      stopSpeaking: 'நிறுத்து',
      reportIssue: 'புகார் செய்',
      modelLabel: 'AI மாதிரி',
    },
    planner: {
      title: 'OpenPlanner — AI செயல் திட்டம் & நேர மேலாண்மை',
      subtitle: 'தினசரி, வாராந்திர மற்றும் மாதாந்திர திட்டங்கள், இலக்குகள் மற்றும் படிப்பு நேரக் கருவிகள்.',
      addTask: 'பணியைச் சேர்',
      addGoal: 'இலக்கைச் சேர்',
      timersTitle: 'கவன & படிப்பு நேரக்கணிப்பான்',
      start: 'தொடங்கு',
      pause: 'இடைநிறுத்து',
      resume: 'தொடர்',
      reset: 'மீட்டமை',
      aiAssistantTitle: 'AI திட்ட உதவியாளர்',
      approvePlan: 'அங்கீகரிக்கப்பட்ட பணிகளைச் சேர்',
    },
    breathing: {
      title: 'வழிகாட்டப்பட்ட மூச்சுப் பயிற்சி',
      subtitle: 'மன அழுத்தத்தைக் குறைத்து அமைதி பெற மெதுவான மூச்சுப் பயிற்சியைத் தொடங்குங்கள்.',
      inhale: 'உள்ளிழுக்கவும்',
      hold: 'நிறுத்தவும்',
      exhale: 'வெளியிடவும்',
      rest: 'ஓய்வெடுக்கவும்',
      start: 'பயிற்சியைத் தொடங்கு',
      pause: 'இடைநிறுத்து',
      resume: 'தொடர்',
      restart: 'மீண்டும் தொடங்கு',
      finish: 'முடிக்கவும்',
      safetyNote: 'தலைசுற்றல் அல்லது அசௌகரியம் ஏற்பட்டால் உடனே நிறுத்தவும். இது மருத்துவ சிகிச்சை அல்ல.',
    },
    saved: {
      title: 'சேமிக்கப்பட்டவை',
      subtitle: 'நீங்கள் விருப்பத்துடன் சேமித்த AI பதில்கள், தொழில் வழிகாட்டிகள் மற்றும் உதவி எண்கள்.',
      empty: 'சேமித்த தகவல்கள் எதுவும் இல்லை. தேவையான பதிலில் "சேமி" என்பதைக் கிளிக் செய்யவும்.',
      deleteBtn: 'நீக்கு',
      openBtn: 'திற',
      editBtn: 'திருத்து',
    },
    auth: {
      welcomeTitle: 'AI சஹாயி 2.0-க்கு வரவேற்கிறோம்',
      welcomeSubtitle: 'உங்கள் திட்டங்களையும் சேமித்த தகவல்களையும் ஒத்திசைக்க Google அல்லது மின்னஞ்சலில் உள்நுழையவும்.',
      continueGoogle: 'Google மூலம் தொடரவும்',
      continueGuest: 'விருந்தினராகத் தொடரவும்',
      signInEmail: 'மின்னஞ்சலில் உள்நுழைக',
      registerEmail: 'புதிய கணக்கு தொடங்குக',
      forgotPassword: 'கடவுச்சொல் மறந்ததா?',
      emailPlaceholder: 'you@example.com',
      passwordPlaceholder: 'கடவுச்சொல் (குறைந்தது 6 எழுத்துக்கள்)',
      namePlaceholder: 'உங்கள் பெயர்',
    },
    common: {
      callNow: 'இப்போது அழைக்கவும்',
      copyNumber: 'எண்ணை நகலெடு',
      copied: 'நகலெடுக்கப்பட்டது!',
      officialWebsite: 'அதிகாரப்பூர்வ இணையதளம்',
      save: 'சேமி',
      cancel: 'ரத்து',
      delete: 'நீக்கு',
      edit: 'திருத்து',
      loading: 'ஏற்றுகிறது...',
      retry: 'மீண்டும் முயல்க',
    },
    pages: {
      studentHubTitle: 'AI சஹாயி மாணவர் மையம்',
      studentHubSubtitle:
        'கல்வி, தொழில் தயார்நிலை, திறன் மேம்பாடு, அங்கீகரிக்கப்பட்ட கல்வி உதவித்தொகைகள் மற்றும் தேர்வு திட்டமிடல்—அனைத்தும் OpenPlanner உடன் இணைக்கப்பட்டுள்ளன.',
      resourcesTitle: 'சரிபார்க்கப்பட்ட உதவி & ஹெல்ப்லைன் பட்டியல்',
      resourcesSubtitle:
        'ஒவ்வொரு தொடர்பும் அதிகாரப்பூர்வ ஆதாரம் மற்றும் சரிபார்க்கப்பட்ட தேதியுடன் வழங்கப்படுகிறது.',
      demosTitle: 'AI சஹாயி 2.0 நேரடி மாதிரி அனுபவம்',
      demosSubtitle:
        'நேரடி AI வழிகாட்டுதல், செயல் திட்டம் மற்றும் பாதுகாப்பு உதவியை அனுபவிக்க 5 சூழ்நிலைகளில் ஒன்றைத் தேர்ந்தெடுக்கவும்.',
      trustTitle: 'நம்பிக்கை அறிக்கை & தனியுரிமை கட்டுப்பாட்டு மையம்',
      trustSubtitle:
        'தற்காலிக உரையாடல்கள், உங்கள் விருப்பத்தின் பேரில் மட்டுமே சேமிப்பு மற்றும் வெளிப்படையான AI வரம்புகள்.',
    },
  },
  hi: {
    tagline: 'आपकी AI साथी। आपका सहारा। आपकी प्रगति।',
    nav: {
      home: 'होम',
      aiAssistant: 'AI सहायक',
      planner: 'ओपनप्लानर',
      studentHub: 'स्टूडेंट हब',
      modules: 'सहायता श्रेणियाँ',
      resources: 'सत्यापित हेल्पलाइन',
      saved: 'सहेजे गए आइटम',
      demos: 'डेमो अनुभव',
      trust: 'विश्वास और गोपनीयता',
      admin: 'एडमिन',
    },
    header: {
      launchAi: 'AI सहायक खोलें',
      getStarted: 'शुरू करें',
      signOut: 'लॉग आउट',
      guestMode: 'अतिथि मोड',
      searchPlaceholder: 'हेल्पलाइन (181, 1930, 14416), करियर या मॉड्यूल खोजें...',
    },
    home: {
      badge: 'AI SAHAAYI 2.0 • महिला सशक्तिकरण और छात्र सहायता मंच',
      heroTitle: 'आपकी AI साथी। आपका सहारा। आपकी प्रगति।',
      heroSubtitle:
        'पढ़ाई, करियर, मानसिक स्वास्थ्य और डिजिटल सुरक्षा में महिलाओं और छात्रों की मदद करने वाला बहुभाषी AI साथी।',
      getStartedBtn: 'शुरू करें',
      startSandboxBtn: 'तुरंत जांचें',
      exploreModulesBtn: 'सहायता श्रेणियाँ देखें',
      sandboxTitle: 'इंटरैक्टिव समस्या विश्लेषण केंद्र',
      sandboxDesc: 'अपनी पढ़ाई, करियर, तनाव या सुरक्षा से जुड़ा सवाल हिंदी या किसी भी भाषा में लिखें।',
      analyzeBtn: 'विश्लेषण करें',
      analyzing: 'विश्लेषण हो रहा है...',
      challengesHeading: 'वास्तविक चुनौतियाँ जिनका हम समाधान करते हैं',
      solutionsHeading: 'AI सहायी 2.0 इकोसिस्टम',
      categoriesHeading: 'सहायता श्रेणियाँ देखें',
      faqHeading: 'अक्सर पूछे जाने वाले प्रश्न',
    },
    ai: {
      title: 'AI सहायी 2.0 बुद्धिमान सहायक',
      subtitle: 'आपकी चैट अपने आप सेव नहीं होती। केवल वही सेव होता है जिसे आप चुनते हैं।',
      placeholder: 'हिन्दी, English, தமிழ் या किसी भी भाषा में पूछें...',
      send: 'भेजें',
      temporaryNotice: 'अस्थायी सत्र: जब तक आप "सहेजें" नहीं चुनते, बातचीत स्थायी रूप से संग्रहीत नहीं होती।',
      saveResponse: 'उत्तर सहेजें',
      saved: 'सहेजा गया',
      saveToPlanner: 'प्लानर में जोड़ें',
      copy: 'कॉपी करें',
      copied: 'कॉपी हो गया',
      regenerate: 'फिर से लिखें',
      clearChat: 'चैट साफ़ करें',
      voiceInput: 'वॉयस इनपुट',
      listening: 'सुन रहा है...',
      listenAloud: 'सुनें',
      stopSpeaking: 'रोकें',
      reportIssue: 'समस्या रिपोर्ट करें',
      modelLabel: 'AI मॉडल',
    },
    planner: {
      title: 'ओपनप्लानर — AI उत्पादकता प्रणाली',
      subtitle: 'दैनिक, साप्ताहिक और मासिक योजना बनाएं, लक्ष्य ट्रैक करें और स्टडी टाइमर चलाएं।',
      addTask: 'कार्य जोड़ें',
      addGoal: 'लक्ष्य जोड़ें',
      timersTitle: 'फोकस और स्टडी टाइमर',
      start: 'शुरू करें',
      pause: 'रोकें',
      resume: 'जारी रखें',
      reset: 'रीसेट',
      aiAssistantTitle: 'AI प्लानर सहायक',
      approvePlan: 'स्वीकृत कार्य प्लानर में जोड़ें',
    },
    breathing: {
      title: 'निर्देशित श्वास और शांति अभ्यास',
      subtitle: 'तनाव कम करने और मन शांत रखने के लिए निर्देशित श्वास अभ्यास चुनें।',
      inhale: 'साँस लें',
      hold: 'रोकें',
      exhale: 'साँस छोड़ें',
      rest: 'विश्राम',
      start: 'अभ्यास शुरू करें',
      pause: 'रोकें',
      resume: 'जारी रखें',
      restart: 'पुनः शुरू करें',
      finish: 'सत्र समाप्त करें',
      safetyNote: 'चक्कर या असहजता महसूस होने पर तुरंत रुकें। यह चिकित्सा उपचार नहीं है।',
    },
    saved: {
      title: 'सहेजे गए आइटम',
      subtitle: 'आपके द्वारा सहेजे गए AI उत्तर, करियर रोडमैप, अध्ययन योजनाएं और हेल्पलाइन।',
      empty: 'अभी तक कोई आइटम सहेजा नहीं गया है।',
      deleteBtn: 'हटाएं',
      openBtn: 'खोलें',
      editBtn: 'संपादित करें',
    },
    auth: {
      welcomeTitle: 'AI सहायी 2.0 में आपका स्वागत है',
      welcomeSubtitle: 'अपनी योजनाएं और सहेजे गए आइटम सिंक करने के लिए Google या ईमेल से साइन इन करें।',
      continueGoogle: 'Google से जारी रखें',
      continueGuest: 'अतिथि के रूप में जारी रखें',
      signInEmail: 'ईमेल से साइन इन करें',
      registerEmail: 'नया खाता बनाएं',
      forgotPassword: 'पासवर्ड भूल गए?',
      emailPlaceholder: 'you@example.com',
      passwordPlaceholder: 'पासवर्ड (कम से कम 6 अक्षर)',
      namePlaceholder: 'आपका नाम',
    },
    common: {
      callNow: 'अभी कॉल करें',
      copyNumber: 'नंबर कॉपी करें',
      copied: 'कॉपी हो गया!',
      officialWebsite: 'आधिकारिक वेबसाइट',
      save: 'सहेजें',
      cancel: 'रद्द करें',
      delete: 'हटाएं',
      edit: 'संपादित करें',
      loading: 'लोड हो रहा है...',
      retry: 'पुनः प्रयास करें',
    },
    pages: {
      studentHubTitle: 'AI सहायी स्टूडेंट हब',
      studentHubSubtitle:
        'पढ़ाई, करियर तैयारी, कौशल विकास, सत्यापित छात्रवृत्ति और परीक्षा योजना—सब ओपनप्लानर से जुड़ा हुआ।',
      resourcesTitle: 'सत्यापित सहायता और हेल्पलाइन निर्देशिका',
      resourcesSubtitle:
        'प्रत्येक संपर्क आधिकारिक स्रोत और सत्यापन तिथि के साथ दिया गया है। तुरंत कॉल या कॉपी करें।',
      demosTitle: 'AI सहायी 2.0 इंटरैक्टिव डेमो अनुभव',
      demosSubtitle:
        'लाइव AI मार्गदर्शन, स्पष्ट प्रश्न और ओपनप्लानर एकीकरण देखने के लिए 5 में से कोई भी परिदृश्य चुनें।',
      trustTitle: 'विश्वास घोषणापत्र और गोपनीयता नियंत्रण केंद्र',
      trustSubtitle:
        'अस्थायी चैट, केवल आपकी सहमति से सेव, पारदर्शी AI सीमाएं और सत्यापित हेल्पलाइन।',
    },
  },
  te: {
    tagline: 'మీ AI సహాయకురాలు. మీ మద్దతు. మీ అభివృద్ధి.',
    nav: {
      home: 'హోమ్',
      aiAssistant: 'AI సహాయకుడు',
      planner: 'ఓపెన్‌ప్లానర్',
      studentHub: 'స్టూడెంట్ హబ్',
      modules: 'మద్దతు విభాగాలు',
      resources: 'ధృవీకరించిన సహాయం',
      saved: 'సేవ్ చేసినవి',
      demos: 'డెమో అనుభవం',
      trust: 'నమ్మకం & గోప్యత',
      admin: 'అడ్మిన్',
    },
    header: {
      launchAi: 'AI సహాయకుడిని ప్రారంభించండి',
      getStarted: 'ప్రారంభించండి',
      signOut: 'సైన్ అవుట్',
      guestMode: 'అతిథి మోడ్',
      searchPlaceholder: 'హెల్ప్‌లైన్లు (181, 1930, 14416), కెరీర్ సాధనాలు వెతకండి...',
    },
    home: {
      badge: 'AI SAHAAYI 2.0 • మహిళా సాధికారత & విద్యార్థి సహాయ వేదిక',
      heroTitle: 'మీ AI సహాయకురాలు. మీ మద్దతు. మీ అభివృద్ధి.',
      heroSubtitle:
        'చదువు, కెరీర్, మానసిక ఆరోగ్యం మరియు డిజిటల్ భద్రతలో మహిళలు మరియు విద్యార్థులకు మార్గనిర్దేశం చేసే బహుభాషా AI సహచరి.',
      getStartedBtn: 'ప్రారంభించండి',
      startSandboxBtn: 'తక్షణ విశ్లేషణ',
      exploreModulesBtn: 'మద్దతు విభాగాలను చూడండి',
      sandboxTitle: 'ఇంటరాక్టివ్ ఇంటెంట్ & ట్రయాజ్ కేంద్రం',
      sandboxDesc: 'మీ ప్రశ్నను తెలుగు లేదా ఇతర భాషలలో టైప్ చేయండి.',
      analyzeBtn: 'విశ్లేషించండి',
      analyzing: 'విశ్లేషిస్తోంది...',
      challengesHeading: 'మేము పరిష్కరించే నిజమైన సవాళ్లు',
      solutionsHeading: 'AI సహాయి 2.0 వ్యవస్థ',
      categoriesHeading: 'మద్దతు విభాగాలను అన్వేషించండి',
      faqHeading: 'తరచుగా అడిగే ప్రశ్నలు',
    },
    ai: {
      title: 'AI సహాయి 2.0 తెలివైన సహాయకుడు',
      subtitle: 'సంభాషణలు తాత్కాలికం. మీరు సేవ్ నొక్కినవి మాత్రమే భద్రపరచబడతాయి.',
      placeholder: 'తెలుగు, English లేదా ఇతర భాషలలో అడగండి...',
      send: 'పంపండి',
      temporaryNotice: 'తాత్కాలిక సెషన్: మీరు "సేవ్" క్లిక్ చేస్తే తప్ప చాట్ నిల్వ చేయబడదు.',
      saveResponse: 'సమాధానం సేవ్ చేయండి',
      saved: 'సేవ్ చేయబడింది',
      saveToPlanner: 'ప్లానర్‌లో చేర్చండి',
      copy: 'కాపీ',
      copied: 'కాపీ అయింది',
      regenerate: 'మళ్లీ వ్రాయండి',
      clearChat: 'చాట్ క్లియర్ చేయండి',
      voiceInput: 'వాయిస్ ఇన్‌పుట్',
      listening: 'వింటోంది...',
      listenAloud: 'వినండి',
      stopSpeaking: 'ఆపండి',
      reportIssue: 'సమస్యను నివేదించండి',
      modelLabel: 'AI మోడల్',
    },
    planner: {
      title: 'ఓపెన్‌ప్లానర్ — AI ఉత్పాదకత వ్యవస్థ',
      subtitle: 'రోజువారీ, వారపు ప్రణాళికలు, లక్ష్యాలు మరియు ఫోకస్ టైమర్లు.',
      addTask: 'పని జోడించు',
      addGoal: 'లక్ష్యం జోడించు',
      timersTitle: 'ఫోకస్ & స్టడీ టైమర్లు',
      start: 'ప్రారంభించు',
      pause: 'ఆపు',
      resume: 'కొనసాగించు',
      reset: 'రీసెట్',
      aiAssistantTitle: 'AI ప్లానర్ సహాయకుడు',
      approvePlan: 'ఆమోదించిన పనులను ప్లానర్‌లో చేర్చండి',
    },
    breathing: {
      title: 'శ్వాస వ్యాయామ కేంద్రం',
      subtitle: 'ఒత్తిడిని తగ్గించుకోవడానికి ప్రశాంతమైన శ్వాస అభ్యాసాన్ని ఎంచుకోండి.',
      inhale: 'శ్వాస తీసుకోండి',
      hold: 'ఆపండి',
      exhale: 'శ్వాస వదలండి',
      rest: 'విశ్రాంతి',
      start: 'ప్రారంభించండి',
      pause: 'ఆపు',
      resume: 'కొనసాగించు',
      restart: 'మళ్లీ ప్రారంభించు',
      finish: 'సెషన్ ముగించు',
      safetyNote: 'తలతిరగడం లేదా అసౌకర్యంగా ఉంటే వెంటనే ఆపండి. ఇది వైద్య చికిత్స కాదు.',
    },
    saved: {
      title: 'సేవ్ చేసిన అంశాలు',
      subtitle: 'మీరు సేవ్ చేసిన AI సమాధానాలు, కెరీర్ రోడ్‌మ్యాప్‌లు మరియు హెల్ప్‌లైన్లు.',
      empty: 'ఇంకా సేవ్ చేసిన అంశాలు లేవు.',
      deleteBtn: 'తొలగించు',
      openBtn: 'తెరువు',
      editBtn: 'సవరించు',
    },
    auth: {
      welcomeTitle: 'AI సహాయి 2.0కి స్వాగతం',
      welcomeSubtitle: 'మీ ప్రణాళికలను సింక్ చేయడానికి Google లేదా ఇమెయిల్‌తో సైన్ ఇన్ చేయండి.',
      continueGoogle: 'Google తో కొనసాగండి',
      continueGuest: 'అతిథిగా కొనసాగండి',
      signInEmail: 'ఇమెయిల్‌తో సైన్ ఇన్',
      registerEmail: 'ఖాతా సృష్టించండి',
      forgotPassword: 'పాస్‌వర్డ్ మర్చిపోయారా?',
      emailPlaceholder: 'you@example.com',
      passwordPlaceholder: 'పాస్‌వర్డ్ (కనీసం 6 అక్షరాలు)',
      namePlaceholder: 'మీ పేరు',
    },
    common: {
      callNow: 'ఇప్పుడే కాల్ చేయండి',
      copyNumber: 'నంబర్ కాపీ చేయండి',
      copied: 'కాపీ అయింది!',
      officialWebsite: 'అధికారిక వెబ్‌సైట్',
      save: 'సేవ్',
      cancel: 'రద్దు',
      delete: 'తొలగించు',
      edit: 'సవరించు',
      loading: 'లోడ్ అవుతోంది...',
      retry: 'మళ్లీ ప్రయత్నించండి',
    },
    pages: {
      studentHubTitle: 'AI సహాయి స్టూడెంట్ హబ్',
      studentHubSubtitle:
        'చదువు, కెరీర్ సిద్ధత, నైపుణ్య అభివృద్ధి, ధృవీకరించిన స్కాలర్‌షిప్‌లు మరియు పరీక్షా ప్రణాళిక.',
      resourcesTitle: 'ధృవీకరించిన సహాయం & హెల్ప్‌లైన్ డైరెక్టరీ',
      resourcesSubtitle:
        'ప్రతి నంబర్ అధికారిక ఆధారం మరియు ధృవీకరణ తేదీతో అందుబాటులో ఉంటుంది.',
      demosTitle: 'AI సహాయి 2.0 ఇంటరాక్టివ్ డెమో అనుభవం',
      demosSubtitle:
        'లైవ్ AI మార్గదర్శకత్వం మరియు ఓపెన్‌ప్లానర్ అనుసంధానాన్ని పరీక్షించడానికి 5 దృశ్యాలలో ఒకదాన్ని ఎంచుకోండి.',
      trustTitle: 'విశ్వాస ప్రకటన & గోప్యతా నియంత్రణ కేంద్రం',
      trustSubtitle:
        'తాత్కాలిక సంభాషణలు, మీరు ఎంచుకున్నవి మాత్రమే సేవ్ చేయడం మరియు పారదర్శక AI పరిమితులు.',
    },
  },
  ml: {
    tagline: 'നിങ്ങളുടെ AI കൂട്ടുകാരി. നിങ്ങളുടെ പിന്തുണ. നിങ്ങളുടെ വളർച്ച.',
    nav: {
      home: 'ഹോം',
      aiAssistant: 'AI സഹായി',
      planner: 'ഓപ്പൺപ്ലാനർ',
      studentHub: 'സ്റ്റുഡന്റ് ഹബ്',
      modules: 'സഹായ വിഭാഗങ്ങൾ',
      resources: 'ഹെൽപ്പ്‌ലൈനുകൾ',
      saved: 'സേവ് ചെയ്തവ',
      demos: 'ഡെമോ അനുഭവം',
      trust: 'വിശ്വാസവും സ്വകാര്യതയും',
      admin: 'അഡ്മിൻ',
    },
    header: {
      launchAi: 'AI സഹായി തുറക്കുക',
      getStarted: 'തുടങ്ങുക',
      signOut: 'സൈൻ ഔട്ട്',
      guestMode: 'ഗസ്റ്റ് മോഡ്',
      searchPlaceholder: 'ഹെൽപ്പ്‌ലൈനുകൾ (181, 1930, 14416), കരിയർ ടൂളുകൾ തിരയുക...',
    },
    home: {
      badge: 'AI SAHAAYI 2.0 • വനിതാ ശാക്തീകരണവും വിദ്യാർത്ഥി പിന്തുണയും',
      heroTitle: 'നിങ്ങളുടെ AI കൂട്ടുകാരി. നിങ്ങളുടെ പിന്തുണ. നിങ്ങളുടെ വളർച്ച.',
      heroSubtitle:
        'പഠനം, കരിയർ, മാനസികാരോഗ്യം, ഡിജിറ്റൽ സുരക്ഷ എന്നിവയിൽ സ്ത്രീകൾക്കും വിദ്യാർത്ഥികൾക്കും വഴികാട്ടുന്ന ബഹുഭാഷാ AI സഹായി.',
      getStartedBtn: 'തുടങ്ങുക',
      startSandboxBtn: 'തൽക്ഷണ പരിശോധന',
      exploreModulesBtn: 'വിഭാഗങ്ങൾ കാണുക',
      sandboxTitle: 'ഇന്ററാക്ടീവ് ഉദ്ദേശ്യ വിശകലന കേന്ദ്രം',
      sandboxDesc: 'നിങ്ങളുടെ ചോദ്യം മലയാളത്തിലോ ഇംഗ്ലീഷിലോ ടൈപ്പ് ചെയ്യുക.',
      analyzeBtn: 'വിശകലനം ചെയ്യുക',
      analyzing: 'വിശകലനം ചെയ്യുന്നു...',
      challengesHeading: 'നാം പരിഹരിക്കുന്ന വെല്ലുവിളികൾ',
      solutionsHeading: 'AI സഹായി 2.0 സംവിധാനം',
      categoriesHeading: 'സഹായ വിഭാഗങ്ങൾ',
      faqHeading: 'പതിവായി ചോദിക്കുന്ന ചോദ്യങ്ങൾ',
    },
    ai: {
      title: 'AI സഹായി 2.0 അസിസ്റ്റന്റ്',
      subtitle: 'സംഭാഷണങ്ങൾ താൽക്കാലികമാണ്. നിങ്ങൾ സേവ് ചെയ്യാൻ തിരഞ്ഞെടുത്തവ മാത്രം സൂക്ഷിക്കുന്നു.',
      placeholder: 'മലയാളം, English അല്ലെങ്കിൽ മറ്റു ഭാഷകളിൽ ചോദിക്കുക...',
      send: 'അയയ്ക്കുക',
      temporaryNotice: 'താൽക്കാലിക സെഷൻ: "സേവ്" ക്ലിക്ക് ചെയ്യാതെ സംഭാഷണം സ്ഥിരമായി സൂക്ഷിക്കില്ല.',
      saveResponse: 'സേവ് ചെയ്യുക',
      saved: 'സേവ് ചെയ്തു',
      saveToPlanner: 'പ്ലാനറിൽ ചേർക്കുക',
      copy: 'കോപ്പി',
      copied: 'കോപ്പി ചെയ്തു',
      regenerate: 'വീണ്ടും തയ്യാറാക്കുക',
      clearChat: 'ചാറ്റ് മായ്ക്കുക',
      voiceInput: 'വോയ്‌സ് ഇൻപുട്ട്',
      listening: 'കേൾക്കുന്നു...',
      listenAloud: 'കേൾക്കുക',
      stopSpeaking: 'നിർത്തുക',
      reportIssue: 'റിപ്പോർട്ട് ചെയ്യുക',
      modelLabel: 'AI മോഡൽ',
    },
    planner: {
      title: 'ഓപ്പൺപ്ലാനർ — AI പ്രൊഡക്ടിവിറ്റി സിസ്റ്റം',
      subtitle: 'ദിവസേനയുള്ളതും ആഴ്ചതോറുമുള്ളതുമായ പ്ലാനുകൾ, ലക്ഷ്യങ്ങൾ, ഫോക്കസ് ടൈമറുകൾ.',
      addTask: 'ടാസ്ക് ചേർക്കുക',
      addGoal: 'ലക്ഷ്യം ചേർക്കുക',
      timersTitle: 'ഫോക്കസ് & സ്റ്റഡി ടൈമറുകൾ',
      start: 'തുടങ്ങുക',
      pause: 'നിർത്തുക',
      resume: 'തുടരുക',
      reset: 'റീസെറ്റ്',
      aiAssistantTitle: 'AI പ്ലാനർ സഹായി',
      approvePlan: 'പ്ലാനറിൽ ചേർക്കുക',
    },
    breathing: {
      title: 'ശ്വസന വ്യായാമ സ്റ്റുഡിയോ',
      subtitle: 'മനസ്സ് ശാന്തമാക്കാൻ ലളിതമായ ശ്വസന വ്യായാമം തിരഞ്ഞെടുക്കുക.',
      inhale: 'ശ്വാസം എടുക്കുക',
      hold: 'പിടിച്ചുനിർത്തുക',
      exhale: 'ശ്വാസം വിടുക',
      rest: 'വിശ്രമിക്കുക',
      start: 'ആരംഭിക്കുക',
      pause: 'താൽക്കാലികമായി നിർത്തുക',
      resume: 'തുടരുക',
      restart: 'വീണ്ടും തുടങ്ങുക',
      finish: 'അവസാനിപ്പിക്കുക',
      safetyNote: 'തലകറക്കമോ അസ്വസ്ഥതയോ തോന്നിയാൽ ഉടൻ നിർത്തുക. ഇതൊരു വൈദ്യചികിത്സയല്ല.',
    },
    saved: {
      title: 'സേവ് ചെയ്തവ',
      subtitle: 'നിങ്ങൾ സേവ് ചെയ്ത AI മറുപടികൾ, കരിയർ പ്ലാനുകൾ, ഹെൽപ്പ്‌ലൈനുകൾ.',
      empty: 'സേവ് ചെയ്തവ ഒന്നുമില്ല.',
      deleteBtn: 'നീക്കം ചെയ്യുക',
      openBtn: 'തുറക്കുക',
      editBtn: 'തിരുത്തുക',
    },
    auth: {
      welcomeTitle: 'AI സഹായി 2.0-ലേക്ക് സ്വാഗതം',
      welcomeSubtitle: 'നിങ്ങളുടെ പ്ലാനുകൾ സിങ്ക് ചെയ്യാൻ Google അല്ലെങ്കിൽ ഇമെയിൽ വഴി സൈൻ ഇൻ ചെയ്യുക.',
      continueGoogle: 'Google വഴി തുടരുക',
      continueGuest: 'അതിഥിയായി തുടരുക',
      signInEmail: 'ഇമെയിൽ സൈൻ ഇൻ',
      registerEmail: 'അക്കൗണ്ട് നിർമ്മിക്കുക',
      forgotPassword: 'പാസ്‌വേഡ് മറന്നോ?',
      emailPlaceholder: 'you@example.com',
      passwordPlaceholder: 'പാസ്‌വേഡ് (കുറഞ്ഞത് 6 അക്ഷരം)',
      namePlaceholder: 'നിങ്ങളുടെ പേര്',
    },
    common: {
      callNow: 'ഇപ്പോൾ വിളിക്കുക',
      copyNumber: 'നമ്പർ കോപ്പി ചെയ്യുക',
      copied: 'കോപ്പി ചെയ്തു!',
      officialWebsite: 'ഔദ്യോഗിക വെബ്‌സൈറ്റ്',
      save: 'സേവ്',
      cancel: 'റദ്ദാക്കുക',
      delete: 'നീക്കം ചെയ്യുക',
      edit: 'തിരുത്തുക',
      loading: 'ലോഡ് ചെയ്യുന്നു...',
      retry: 'വീണ്ടും ശ്രമിക്കുക',
    },
    pages: {
      studentHubTitle: 'AI സഹായി സ്റ്റുഡന്റ് ഹബ്',
      studentHubSubtitle:
        'പഠനം, കരിയർ തയ്യാറെടുപ്പ്, നൈപുണ്യ വികസനം, സ്കോളർഷിപ്പുകൾ, പരീക്ഷാ ആസൂത്രണം എന്നിവയെല്ലാം ഓപ്പൺപ്ലാനറുമായി ബന്ധിപ്പിച്ചിരിക്കുന്നു.',
      resourcesTitle: 'പരിശോധിച്ച ഹെൽപ്പ്‌ലൈനുകളും സഹായ കേന്ദ്രങ്ങളും',
      resourcesSubtitle:
        'ഓരോ നമ്പറും ഔദ്യോഗിക ഉറവിടവും പരിശോധിച്ച തീയതിയും സഹിതം നൽകിയിരിക്കുന്നു.',
      demosTitle: 'AI സഹായി 2.0 ഇന്ററാക്ടീവ് ഡെമോ അനുഭവം',
      demosSubtitle:
        'തത്സമയ AI മാർഗ്ഗനിർദ്ദേശവും സുരക്ഷാ സഹായവും പരീക്ഷിക്കാൻ 5 സാഹചര്യങ്ങളിൽ ഒന്ന് തിരഞ്ഞെടുക്കുക.',
      trustTitle: 'വിശ്വാസ പ്രമാണവും സ്വകാര്യതാ നിയന്ത്രണ കേന്ദ്രവും',
      trustSubtitle:
        'താൽക്കാലിക ചാറ്റുകൾ, നിങ്ങളുടെ അനുമതിയോടെ മാത്രം സേവ് ചെയ്യൽ, സുതാര്യമായ AI പരിധികൾ.',
    },
  },
  kn: {
    tagline: 'ನಿಮ್ಮ AI ಸಂಗಾತಿ. ನಿಮ್ಮ ಬೆಂಬಲ. ನಿಮ್ಮ ಬೆಳವಣಿಗೆ.',
    nav: {
      home: 'ಮುಖಪುಟ',
      aiAssistant: 'AI ಸಹಾಯಕ',
      planner: 'ಓಪನ್‌ಪ್ಲಾನರ್',
      studentHub: 'ವಿದ್ಯಾರ್ಥಿ ಕೇಂದ್ರ',
      modules: 'ಬೆಂಬಲ ವಿಭಾಗಗಳು',
      resources: 'ಸಹಾಯವಾಣಿಗಳು',
      saved: 'ಉಳಿಸಿದವುಗಳು',
      demos: 'ಡೆಮೊ ಅನುಭವ',
      trust: 'ನಂಬಿಕೆ ಮತ್ತು ಗೌಪ್ಯತೆ',
      admin: 'ನಿರ್ವಹಣೆ',
    },
    header: {
      launchAi: 'AI ಸಹಾಯಕ ತೆರೆಯಿರಿ',
      getStarted: 'ಪ್ರಾರಂಭಿಸಿ',
      signOut: 'ಸೈನ್ ಔಟ್',
      guestMode: 'ಅತಿಥಿ ಮೋಡ್',
      searchPlaceholder: 'ಸಹಾಯವಾಣಿ (181, 1930, 14416), ವೃತ್ತಿ ಮಾರ್ಗದರ್ಶನ ಹುಡುಕಿ...',
    },
    home: {
      badge: 'AI SAHAAYI 2.0 • ಮಹಿಳಾ ಸಬಲೀಕರಣ ಮತ್ತು ವಿದ್ಯಾರ್ಥಿ ಬೆಂಬಲ ವೇದಿಕೆ',
      heroTitle: 'ನಿಮ್ಮ AI ಸಂಗಾತಿ. ನಿಮ್ಮ ಬೆಂಬಲ. ನಿಮ್ಮ ಬೆಳವಣಿಗೆ.',
      heroSubtitle:
        'ಶಿಕ್ಷಣ, ವೃತ್ತಿ, ಮಾನಸಿಕ ಆರೋಗ್ಯ ಮತ್ತು ಡಿಜಿಟಲ್ ಸುರಕ್ಷತೆಯಲ್ಲಿ ಮಹಿಳೆಯರು ಮತ್ತು ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ಮಾರ್ಗದರ್ಶನ ನೀಡುವ ಬಹುಭಾಷಾ AI ಸಂಗಾತಿ.',
      getStartedBtn: 'ಪ್ರಾರಂಭಿಸಿ',
      startSandboxBtn: 'ತ್ವರಿತ ವಿಶ್ಲೇಷಣೆ',
      exploreModulesBtn: 'ವಿಭಾಗಗಳನ್ನು ನೋಡಿ',
      sandboxTitle: 'ಸಂವಾದಾತ್ಮಕ ಉದ್ದೇಶ ವಿಶ್ಲೇಷಣಾ ಕೇಂದ್ರ',
      sandboxDesc: 'ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಕನ್ನಡ ಅಥವಾ ಇತರ ಭಾಷೆಗಳಲ್ಲಿ ಬರೆಯಿರಿ.',
      analyzeBtn: 'ವಿಶ್ಲೇಷಿಸಿ',
      analyzing: 'ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ...',
      challengesHeading: 'ನಾವು ಪರಿಹರಿಸುವ ನೈಜ ಸವಾಲುಗಳು',
      solutionsHeading: 'AI ಸಹಾಯಿ 2.0 ವ್ಯವಸ್ಥೆ',
      categoriesHeading: 'ಬೆಂಬಲ ವಿಭಾಗಗಳನ್ನು ಅನ್ವೇಷಿಸಿ',
      faqHeading: 'ಪದೇ ಪದೇ ಕೇಳಲಾಗುವ ಪ್ರಶ್ನೆಗಳು',
    },
    ai: {
      title: 'AI ಸಹಾಯಿ 2.0 ಬುದ್ಧಿವಂತ ಸಹಾಯಕ',
      subtitle: 'ಸಂಭಾಷಣೆಗಳು ತಾತ್ಕಾಲಿಕವಾಗಿರುತ್ತವೆ. ನೀವು ಉಳಿಸು ಒತ್ತಿದಾಗ ಮಾತ್ರ ಸಂಗ್ರಹಿಸಲಾಗುತ್ತದೆ.',
      placeholder: 'ಕನ್ನಡ, English ಅಥವಾ ಇತರ ಭಾಷೆಗಳಲ್ಲಿ ಕೇಳಿ...',
      send: 'ಕಳುಹಿಸಿ',
      temporaryNotice: 'ತಾತ್ಕಾಲಿಕ ಸೆಷನ್: ನೀವು "ಉಳಿಸು" ಕ್ಲಿಕ್ ಮಾಡದ ಹೊರತು ಚಾಟ್ ಶಾಶ್ವತವಾಗಿ ಉಳಿಯುವುದಿಲ್ಲ.',
      saveResponse: 'ಉತ್ತರ ಉಳಿಸಿ',
      saved: 'ಉಳಿಸಲಾಗಿದೆ',
      saveToPlanner: 'ಪ್ಲಾನರ್‌ಗೆ ಸೇರಿಸಿ',
      copy: 'ನಕಲಿಸಿ',
      copied: 'ನಕಲಿಸಲಾಗಿದೆ',
      regenerate: 'ಮತ್ತೆ ರಚಿಸಿ',
      clearChat: 'ಚಾಟ್ ಅಳಿಸಿ',
      voiceInput: 'ಧ್ವನಿ ಇನ್‌ಪುಟ್',
      listening: 'ಆಲಿಸುತ್ತಿದೆ...',
      listenAloud: 'ಕೇಳಿ',
      stopSpeaking: 'ನಿಲ್ಲಿಸಿ',
      reportIssue: 'ಸಮಸ್ಯೆ ವರದಿ ಮಾಡಿ',
      modelLabel: 'AI ಮಾದರಿ',
    },
    planner: {
      title: 'ಓಪನ್‌ಪ್ಲಾನರ್ — AI ಉತ್ಪಾದಕತೆ ವ್ಯವಸ್ಥೆ',
      subtitle: 'ದೈನಂದಿನ, ಸಾಪ್ತಾಹಿಕ ಯೋಜನೆಗಳು, ಗುರಿಗಳು ಮತ್ತು ಫೋಕಸ್ ಟೈಮರ್‌ಗಳು.',
      addTask: 'ಕಾರ್ಯ ಸೇರಿಸಿ',
      addGoal: 'ಗುರಿ ಸೇರಿಸಿ',
      timersTitle: 'ಫೋಕಸ್ ಮತ್ತು ಅಧ್ಯಯನ ಟೈಮರ್‌ಗಳು',
      start: 'ಪ್ರಾರಂಭಿಸಿ',
      pause: 'ವಿರಾಮ',
      resume: 'ಮುಂದುವರಿಸಿ',
      reset: 'ಮರುಹೊಂದಿಸಿ',
      aiAssistantTitle: 'AI ಪ್ಲಾನರ್ ಸಹಾಯಕ',
      approvePlan: 'ಅನುಮೋದಿಸಿದ ಕಾರ್ಯಗಳನ್ನು ಸೇರಿಸಿ',
    },
    breathing: {
      title: 'ಮಾರ್ಗದರ್ಶಿತ ಉಸಿರಾಟದ ಅಭ್ಯಾಸ',
      subtitle: 'ಒತ್ತಡ ಕಡಿಮೆ ಮಾಡಲು ಶಾಂತ ಉಸಿರಾಟದ ಅಭ್ಯಾಸವನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
      inhale: 'ಉಸಿರು ತೆಗೆದುಕೊಳ್ಳಿ',
      hold: 'ಹಿಡಿದಿಡಿ',
      exhale: 'ಉಸಿರು ಬಿಡಿ',
      rest: 'ವಿಶ್ರಾಂತಿ',
      start: 'ಪ್ರಾರಂಭಿಸಿ',
      pause: 'ವಿರಾಮ',
      resume: 'ಮುಂದುವರಿಸಿ',
      restart: 'ಮತ್ತೆ ಪ್ರಾರಂಭಿಸಿ',
      finish: 'ಮುಕ್ತಾಯಗೊಳಿಸಿ',
      safetyNote: 'ತಲೆತಿರುಗುವಿಕೆ ಅಥವಾ ಅಸ್ವಸ್ಥತೆ ಅನಿಸಿದರೆ ತಕ್ಷಣ ನಿಲ್ಲಿಸಿ. ಇದು ವೈದ್ಯಕೀಯ ಚಿಕಿತ್ಸೆಯಲ್ಲ.',
    },
    saved: {
      title: 'ಉಳಿಸಿದ ವಸ್ತುಗಳು',
      subtitle: 'ನೀವು ಉಳಿಸಿದ AI ಉತ್ತರಗಳು, ವೃತ್ತಿ ಯೋಜನೆಗಳು ಮತ್ತು ಸಹಾಯವಾಣಿಗಳು.',
      empty: 'ಇನ್ನೂ ಯಾವುದೇ ವಸ್ತುಗಳನ್ನು ಉಳಿಸಲಾಗಿಲ್ಲ.',
      deleteBtn: 'ಅಳಿಸಿ',
      openBtn: 'ತೆರೆಯಿರಿ',
      editBtn: 'ತಿದ್ದುಪಡಿ',
    },
    auth: {
      welcomeTitle: 'AI ಸಹಾಯಿ 2.0 ಗೆ ಸ್ವಾಗತ',
      welcomeSubtitle: 'ನಿಮ್ಮ ಯೋಜನೆಗಳನ್ನು ಸಿಂಕ್ ಮಾಡಲು Google ಅಥವಾ ಇಮೇಲ್ ಮೂಲಕ ಸೈನ್ ಇನ್ ಮಾಡಿ.',
      continueGoogle: 'Google ನೊಂದಿಗೆ ಮುಂದುವರಿಸಿ',
      continueGuest: 'ಅತಿಥಿಯಾಗಿ ಮುಂದುವರಿಸಿ',
      signInEmail: 'ಇಮೇಲ್ ಮೂಲಕ ಸೈನ್ ಇನ್',
      registerEmail: 'ಖಾತೆ ರಚಿಸಿ',
      forgotPassword: 'ಪಾಸ್‌ವರ್ಡ್ ಮರೆತಿರಾ?',
      emailPlaceholder: 'you@example.com',
      passwordPlaceholder: 'ಪಾಸ್‌ವರ್ಡ್ (ಕನಿಷ್ಠ 6 ಅಕ್ಷರಗಳು)',
      namePlaceholder: 'ನಿಮ್ಮ ಹೆಸರು',
    },
    common: {
      callNow: 'ಈಗಲೇ ಕರೆ ಮಾಡಿ',
      copyNumber: 'ಸಂಖ್ಯೆ ನಕಲಿಸಿ',
      copied: 'ನಕಲಿಸಲಾಗಿದೆ!',
      officialWebsite: 'ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್',
      save: 'ಉಳಿಸಿ',
      cancel: 'ರದ್ದುಮಾಡಿ',
      delete: 'ಅಳಿಸಿ',
      edit: 'ತಿದ್ದುಪಡಿ',
      loading: 'ಲೋಡ್ ಆಗುತ್ತಿದೆ...',
      retry: 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ',
    },
    pages: {
      studentHubTitle: 'AI ಸಹಾಯಿ ವಿದ್ಯಾರ್ಥಿ ಕೇಂದ್ರ',
      studentHubSubtitle:
        'ಶಿಕ್ಷಣ, ವೃತ್ತಿ ಸಿದ್ಧತೆ, ಕೌಶಲ್ಯ ಅಭಿವೃದ್ಧಿ, ವಿದ್ಯಾರ್ಥಿವೇತನ ಮತ್ತು ಪರೀಕ್ಷಾ ಯೋಜನೆ—ಎಲ್ಲವೂ ಓಪನ್‌ಪ್ಲಾನರ್‌ಗೆ ಸಂಪರ್ಕಗೊಂಡಿದೆ.',
      resourcesTitle: 'ದೃಢೀಕೃತ ಸಹಾಯ ಮತ್ತು ಸಹಾಯವಾಣಿ ಪಟ್ಟಿ',
      resourcesSubtitle:
        'ಪ್ರತಿ ಸಂಪರ್ಕವೂ ಅಧಿಕೃತ ಮೂಲ ಮತ್ತು ಪರಿಶೀಲಿಸಿದ ದಿನಾಂಕದೊಂದಿಗೆ ಲಭ್ಯವಿದೆ.',
      demosTitle: 'AI ಸಹಾಯಿ 2.0 ಸಂವಾದಾತ್ಮಕ ಡೆಮೊ ಅನುಭವ',
      demosSubtitle:
        'ನೇರ AI ಮಾರ್ಗದರ್ಶನ ಮತ್ತು ಓಪನ್‌ಪ್ಲಾನರ್ ಏಕೀಕರಣವನ್ನು ಪರೀಕ್ಷಿಸಲು 5 ಸನ್ನಿವೇಶಗಳಲ್ಲಿ ಒಂದನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
      trustTitle: 'ನಂಬಿಕೆ ಘೋಷಣೆ ಮತ್ತು ಗೌಪ್ಯತಾ ನಿಯಂತ್ರಣ ಕೇಂದ್ರ',
      trustSubtitle:
        'ತಾತ್ಕಾಲಿಕ ಚಾಟ್‌ಗಳು, ನಿಮ್ಮ ಆಯ್ಕೆಯಿಂದ ಮಾತ್ರ ಉಳಿಸುವಿಕೆ ಮತ್ತು ಪಾರದರ್ಶಕ AI ಮಿತಿಗಳು.',
    },
  },
};

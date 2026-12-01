import { Language } from './translations';

export interface ExtendedTextBundle {
  unifiedNav: {
    allModulesBtn: string;
    groups: {
      core: string;
      safety_health: string;
      empowerment: string;
      tools: string;
    };
    home: string;
    aiAssistant: string;
    academicAssistance: string;
    careerGuidance: string;
    womensSafety: string;
    safeJourney: string;
    womensHealth: string;
    akkaDidi: string;
    beautyStudio: string;
    independenceJourney: string;
    moneySurvival: string;
    roleModelMatcher: string;
    herreportAi: string;
    moodWellbeing: string;
    voiceAssistant: string;
    settingsLanguage: string;
    openPlanner: string;
    studentHub: string;
    verifiedDirectory: string;
    savedVault: string;
    demoExperience: string;
    trustManifesto: string;
    adminConsole: string;
  };
  breadcrumbs: {
    back: string;
    home: string;
    unsavedTitle: string;
    unsavedBody: string;
    stayAndSave: string;
    leaveAnyway: string;
    activeJourneyBadge: string;
  };
  authExtra: {
    orEmail: string;
    signInTab: string;
    registerTab: string;
    recoveryTab: string;
    showPassword: string;
    hidePassword: string;
    confirmPasswordPlaceholder: string;
    passwordHint: string;
    passwordMismatch: string;
    passwordMinLength: string;
    sendRecovery: string;
    processing: string;
    chatsTemporaryHint: string;
    accountCreatedInfo: string;
    recoverySentInfo: string;
  };
  permissions: {
    micTitle: string;
    micExplain: string;
    locTitle: string;
    locExplain: string;
    camTitle: string;
    camExplain: string;
    allowAndContinue: string;
    cancel: string;
    soundGlobal: string;
    voiceOutput: string;
    speechRate: string;
    statusGranted: string;
    statusDenied: string;
    statusPrompt: string;
    statusUnsupported: string;
    testLocation: string;
    testMic: string;
  };
  homeExtra: {
    exploreAll14: string;
    exploreAll14Desc: string;
    challengesLabel: string;
    solutionsLabel: string;
    categoriesLabel: string;
    trustLabel: string;
    trustTitle: string;
    trustDesc: string;
    openTrustBtn: string;
    highlights: [string, string, string];
    challenges: { title: string; desc: string; impact: string }[];
    faq: { id: string; question: string; answer: string }[];
  };
  safeJourney: {
    badge: string;
    title: string;
    subtitle: string;
    startLocation: string;
    destination: string;
    useGps: string;
    travelMode: string;
    modes: Record<'bus' | 'auto' | 'cab' | 'walking' | 'other', string>;
    durationMin: string;
    consentLabel: string;
    startTimer: string;
    reachedSafely: string;
    cancelJourney: string;
    manualSos: string;
    timerRemaining: string;
    overdueBanner: string;
    sosBanner: string;
    contactsTitle: string;
    addContact: string;
    contactName: string;
    contactPhone: string;
    contactEmail: string;
    contactRelation: string;
    dispatchHonestyTitle: string;
    dispatchHonestyNote: string;
    browserLimitationTitle: string;
    browserLimitationNote: string;
    shareSms: string;
    shareWhatsApp: string;
    shareEmail: string;
    copyAlert: string;
  };
  womensHealth: {
    badge: string;
    title: string;
    subtitle: string;
    tabs: {
      cycle: string;
      pcos: string;
      pregnancy: string;
    };
    devicePrivacyNote: string;
    medicalDisclaimer: string;
    logPeriodStart: string;
    cycleDay: string;
    nextPredicted: string;
    moodCorrelationTitle: string;
    connectMoodBtn: string;
    exportCalendarBtn: string;
    clearHealthData: string;
  };
  akkaDidi: {
    badge: string;
    title: string;
    subtitle: string;
    chatTitle: string;
    chatSubtitle: string;
    safetyBanner: string;
    starters: string[];
  };
  beautyStudio: {
    badge: string;
    title: string;
    subtitle: string;
    medicalDisclaimer: string;
    authenticityDisclaimer: string;
    photoConsentLabel: string;
    tabs: {
      skin: string;
      makeup: string;
      hairBody: string;
      ingredients: string;
      tech: string;
      shopping: string;
      engagement: string;
      assistant: string;
    };
  };
  independence: {
    badge: string;
    title: string;
    subtitle: string;
    checklistTitle: string;
    checklistProgress: string;
    guidesTitle: string;
    toolsTitle: string;
    guides: {
      renting: string;
      banking: string;
      utilities: string;
      household: string;
      emergency: string;
    };
    tools: {
      bill: string;
      rental: string;
      budget: string;
      stepGuide: string;
      scam: string;
    };
  };
  herReport: {
    tagline: string;
    title: string;
    subtitle: string;
    getHelpNow: string;
    quickExit: string;
    portalHonesty: string;
    legalDisclaimer: string;
    tabs: {
      actionPlan: string;
      evidence: string;
      socialGuides: string;
      govPortal: string;
      complaintDraft: string;
      nextStep: string;
      history: string;
    };
    stepButtons: {
      markCompleted: string;
      completed: string;
      explainStep: string;
      whatNext: string;
      immediateHelp: string;
    };
  };
  voicePage: {
    badge: string;
    title: string;
    subtitle: string;
    tapToSpeak: string;
    listeningNow: string;
    speakReplyAuto: string;
    browserNote: string;
  };
  settingsPage: {
    badge: string;
    title: string;
    subtitle: string;
    languageSection: string;
    audioSection: string;
    permissionsSection: string;
    privacySection: string;
  };
  moneySurvival: {
    badge: string;
    title: string;
    subtitle: string;
    heroQuestion: string;
    resetExample: string;
    analyzeAiBtn: string;
    analyzingBtn: string;
    disclaimer: string;
  };
  roleModelMatcher: {
    badge: string;
    title: string;
    subtitle: string;
    matchBtn: string;
    matchingBtn: string;
    groundingNotice: string;
  };
}

const EN_EXTENDED: ExtendedTextBundle = {
  unifiedNav: {
    allModulesBtn: 'All 16 Modules',
    groups: {
      core: 'Core Support & Academics',
      safety_health: 'Safety, Health & Legal Rights',
      empowerment: 'Personal Growth & Independence',
      tools: 'Wellbeing, Voice & Preferences',
    },
    home: 'Home Dashboard',
    aiAssistant: 'AI Companion',
    academicAssistance: 'Academic Assistance',
    careerGuidance: 'Career Guidance',
    womensSafety: "Women's Safety",
    safeJourney: 'Safe Journey Companion',
    womensHealth: "Women's Health",
    akkaDidi: 'Ask an Akka / Didi',
    beautyStudio: 'AI Beauty Studio',
    independenceJourney: 'My Independence Journey',
    moneySurvival: 'Money Survival Simulator',
    roleModelMatcher: 'Role-Model Matcher',
    herreportAi: 'HERReport AI',
    moodWellbeing: 'Mood & Well-being',
    voiceAssistant: 'Voice Assistant',
    settingsLanguage: 'Settings & Language',
    openPlanner: 'OpenPlanner',
    studentHub: 'Student Hub',
    verifiedDirectory: 'Verified Directory',
    savedVault: 'Saved Items Vault',
    demoExperience: 'Demo Scenarios',
    trustManifesto: 'Trust Manifesto',
    adminConsole: 'Admin Console',
  },
  breadcrumbs: {
    back: 'Back',
    home: 'Home',
    unsavedTitle: 'You have unsaved changes',
    unsavedBody:
      'You have an active draft or unsaved input on this page. Do you want to stay here or leave?',
    stayAndSave: 'Stay on Page',
    leaveAnyway: 'Leave Page',
    activeJourneyBadge: 'Safe Journey Active',
  },
  authExtra: {
    orEmail: 'or use email',
    signInTab: 'Sign In',
    registerTab: 'Register',
    recoveryTab: 'Reset Password',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    confirmPasswordPlaceholder: 'Confirm Password',
    passwordHint: 'Use at least 6 characters.',
    passwordMismatch: 'Passwords do not match. Please check and try again.',
    passwordMinLength: 'Password must be at least 6 characters long.',
    sendRecovery: 'Send Recovery Email',
    processing: 'Processing...',
    chatsTemporaryHint: 'Chats stay temporary by default',
    accountCreatedInfo:
      'Account created! A verification email was sent to your inbox—please verify to enable cloud sync.',
    recoverySentInfo: 'Password recovery email sent! Check your inbox.',
  },
  permissions: {
    micTitle: 'Microphone Access Explanation',
    micExplain:
      'AI Sahaayi only uses your microphone when you press the Voice Input button so you can speak your question instead of typing. Audio is never recorded secretly or stored on our servers.',
    locTitle: 'Location Permission Explanation',
    locExplain:
      'Your GPS location is only read when you tap "Use Current GPS" in Safe Journey Companion or Verified Directory, so you can share accurate coordinates with trusted contacts.',
    camTitle: 'Camera & Photo Privacy Explanation',
    camExplain:
      'Photos you choose in AI Beauty Studio or Independence Bill/Lease Reader are used strictly for your requested one-time analysis and are never saved on AI Sahaayi servers.',
    allowAndContinue: 'I Understand — Continue',
    cancel: 'Not Now',
    soundGlobal: 'Global Sound & Chimes',
    voiceOutput: 'Spoken AI Voice Output (TTS)',
    speechRate: 'Voice Speed',
    statusGranted: 'Allowed',
    statusDenied: 'Blocked in Browser',
    statusPrompt: 'Will Ask Permission',
    statusUnsupported: 'Not Supported',
    testLocation: 'Check Location Permission',
    testMic: 'Check Microphone Permission',
  },
  homeExtra: {
    exploreAll14: 'Complete AI Sahaayi 2.0 Suite (16 Sections)',
    exploreAll14Desc:
      'Jump directly to any module—safety companions, health & cycle tracking, Ask an Akka/Didi, Beauty Studio, Independence Journey, Money Survival Simulator, Role-Model Matcher, HERReport AI, voice studio, and language settings.',
    challengesLabel: 'The Real-World Context',
    solutionsLabel: 'Platform Architecture',
    categoriesLabel: 'Specialized Domain Modules',
    trustLabel: 'Trust & Transparency',
    trustTitle: 'Privacy-First & User-Controlled by Architecture',
    trustDesc:
      'Conversations stay temporary in browser memory by default. AI Sahaayi only saves items when you explicitly choose Save, keeps sensitive cycle & evidence encrypted locally, and never exposes AI API keys.',
    openTrustBtn: 'Open Trust Manifesto',
    highlights: [
      '6 Languages + Auto AI Fluency',
      'Temporary Chats • Explicit Save Only',
      'Verified Helplines & Safe Journey',
    ],
    challenges: [
      {
        title: 'Lack of Accessible Personal Guidance',
        desc: 'Counselling queues and limited office hours create friction when women and students need stigma-free guidance right away.',
        impact: 'Resolved with 24×7 empathetic AI triage & Ask an Akka/Didi',
      },
      {
        title: 'Unvetted & Fragmented Resources',
        desc: 'Generic web searches often surface expired numbers or commercial ads instead of official public helplines.',
        impact: 'Resolved with human-verified directory & Call Now links',
      },
      {
        title: 'Regional Language & Script Barriers',
        desc: 'Most tools are English-only, creating barriers for Tamil, Hindi, Telugu, Malayalam, and Kannada speakers.',
        impact: 'Resolved with full 6-language UI + multilingual AI & voice',
      },
      {
        title: 'Academic Overload & Career Confusion',
        desc: 'Balancing exams, skill gaps, resumes, and placements without a clear roadmap leads to burnout.',
        impact: 'Resolved with 10-part Career Blueprint & OpenPlanner AI',
      },
      {
        title: 'Online Harassment & Travel Safety Risks',
        desc: 'Commutes, cyberbullying, and blackmail require calm check-in timers, evidence preservation, and cybercrime.gov.in steps.',
        impact: 'Resolved with Safe Journey Companion & HERReport AI',
      },
      {
        title: 'Privacy Anxiety Around Sensitive Topics',
        desc: 'Users hesitate to seek help on health, beauty, finances, or harassment when apps silently log private data.',
        impact: 'Resolved with local device defaults & client-side encryption',
      },
    ],
    faq: [
      {
        id: 'faq-1',
        question: 'What is AI Sahaayi 2.0?',
        answer:
          'AI Sahaayi 2.0 is a comprehensive multilingual support platform for women, students, and young professionals—combining AI assistance, Safe Journey check-in timers, Women’s Health, Ask an Akka/Didi, AI Beauty Studio, My Independence Journey, HERReport AI, OpenPlanner, and verified helplines.',
      },
      {
        id: 'faq-2',
        question: 'Are my AI conversations or health cycle logs uploaded automatically?',
        answer:
          'No. AI conversations stay temporary in active browser memory unless you explicitly click Save, and Menstrual Cycle / HERReport evidence stay on your device by default with client-side encryption options.',
      },
      {
        id: 'faq-3',
        question: 'Which languages does AI Sahaayi 2.0 support?',
        answer:
          'The full interface, AI responses, and voice features support English, Tamil (தமிழ்), Hindi (हिन्दी), Telugu (తెలుగు), Malayalam (മലയാളം), and Kannada (ಕನ್ನಡ).',
      },
      {
        id: 'faq-4',
        question: 'Does AI Sahaayi automatically submit cyber complaints or silently send SMS alerts?',
        answer:
          'No. For complete honesty and user control, HERReport AI prepares your plan and draft for you to review and submit on cybercrime.gov.in, and Safe Journey alerts use explicit consent and show honest delivery status (offering SMS/WhatsApp/Email share actions when no external SMS gateway is configured).',
      },
      {
        id: 'faq-5',
        question: 'Can AI Sahaayi diagnose medical or skin conditions?',
        answer:
          'No. Women’s Health predictions and AI Beauty Studio guides are strictly educational and informational—never medical diagnoses. Always consult qualified doctors, dermatologists, or call 112 / 181 / 14416 in emergencies.',
      },
    ],
  },
  safeJourney: {
    badge: 'Women Safety • Live Check-In Timer',
    title: 'Safe Journey Companion',
    subtitle:
      'Set your route, travel mode, and check-in timer, track live browser coordinates with explicit consent, and notify trusted contacts if you are overdue or trigger SOS.',
    startLocation: 'Starting Location',
    destination: 'Destination',
    useGps: 'Use Current GPS',
    travelMode: 'Travel Mode',
    modes: {
      bus: 'Bus',
      auto: 'Auto-Rickshaw',
      cab: 'Cab / Taxi',
      walking: 'Walking',
      other: 'Other',
    },
    durationMin: 'Expected Duration (minutes)',
    consentLabel:
      'I explicitly consent to include my route details and live browser GPS coordinates in shareable alert messages for my selected contacts.',
    startTimer: 'Start Safe Journey Timer',
    reachedSafely: 'I Reached Safely',
    cancelJourney: 'Stop / Cancel Journey',
    manualSos: 'SOS — Alert Now',
    timerRemaining: 'Check-In Time Remaining',
    overdueBanner:
      'Check-in deadline missed! Send your alert immediately below or mark yourself safe.',
    sosBanner:
      'SOS Triggered! Use the direct send options below or tap 112 / 181 to reach emergency services.',
    contactsTitle: 'Trusted Emergency Contacts',
    addContact: 'Add Contact',
    contactName: 'Contact Name',
    contactPhone: 'Phone Number',
    contactEmail: 'Email (Optional)',
    contactRelation: 'Relationship (e.g., Mother, Sister, Friend)',
    dispatchHonestyTitle: 'Alert Dispatch Status & Honesty Notice',
    dispatchHonestyNote:
      'Automatic background SMS/WhatsApp sending requires a configured server messaging provider. When external webhook delivery is not configured, AI Sahaayi never pretends an SMS was sent—it provides one-tap SMS, WhatsApp, Email, and Copy buttons so you can confirm real delivery on your device.',
    browserLimitationTitle: 'Browser & Device Tracking Limitations',
    browserLimitationNote:
      'Web browsers cannot reliably track GPS or fire background alarms if you lock your phone, close the tab, or switch off screen power-saving limits. Keep this tab open during travel and share live location via your trusted messaging app for uninterrupted background tracking.',
    shareSms: 'Send via SMS App',
    shareWhatsApp: 'Share via WhatsApp',
    shareEmail: 'Send via Email',
    copyAlert: 'Copy Alert Message',
  },
  womensHealth: {
    badge: 'Privacy-First • Stored Locally on Your Device',
    title: "Women's Health & Wellness Hub",
    subtitle:
      'Menstrual cycle tracking & PMS mood patterns, PCOS/PCOD education, and pregnancy & postpartum support.',
    tabs: {
      cycle: 'Cycle & Period Tracker',
      pcos: 'PCOS / PCOD & Hormonal Health',
      pregnancy: 'Pregnancy & Postpartum Support',
    },
    devicePrivacyNote:
      'Your cycle dates, flow, and symptom logs are stored strictly on this device by default—never auto-uploaded.',
    medicalDisclaimer:
      'Cycle predictions and wellness guides are statistical estimates for personal awareness—NOT medical diagnoses or contraception. Consult a gynecologist for persistent pain, missed cycles, or abnormal bleeding.',
    logPeriodStart: 'Log Period / Symptoms',
    cycleDay: 'Current Cycle Day',
    nextPredicted: 'Next Estimated Period',
    moodCorrelationTitle: 'Connected with Mood & Well-being Tracker',
    connectMoodBtn: 'Sync Note to Mood Journal',
    exportCalendarBtn: 'Download Reminder (.ics)',
    clearHealthData: 'Delete Local Health Data',
  },
  akkaDidi: {
    badge: 'Warm Elder-Sister Support • Tamil, Hindi, English & More',
    title: 'Ask an Akka / Didi',
    subtitle:
      'Talk freely like you would with a caring elder sister—about studies, hostel life, friendships, family expectations, confidence, or career crossroads, without judgment.',
    chatTitle: 'Your Supportive Akka / Didi Companion',
    chatSubtitle:
      'Warm, culturally grounded encouragement in your language. Emergency situations automatically surface 112 / 181 / 14416.',
    safetyBanner:
      'If you ever feel unsafe, abused, or in severe distress, please reach out immediately to human support: 112 (Emergency), 181 (Women Helpline), or 14416 (Tele-MANAS).',
    starters: [
      'Akka, I feel scared about speaking up in class and my hostel roommates ignore me.',
      'Didi, my family is pressuring me about marriage before I finish my degree—how do I talk calmly?',
      'அக்கா, தேர்வு தோல்வி பயமும் குடும்ப எதிர்பார்ப்பும் மனதை ரொம்ப பாரமாக்குகிறது.',
      'दीदी, मैं नई नौकरी और शहर को लेकर बहुत घबराई हुई हूँ, खुद पर भरोसा कैसे बढ़ाऊँ?',
    ],
  },
  beautyStudio: {
    badge: 'Educational Personal Care • Privacy & Consent First',
    title: 'AI Beauty & Personal Care Studio',
    subtitle:
      'Consented skin & haircare routines, virtual shade/placement studio, ingredient decoder, routine cost optimizer, myth quizzes, and 24×7 multilingual beauty assistant.',
    medicalDisclaimer:
      'Educational Guidance Only: Ordinary image or text analysis CANNOT diagnose medical skin or hair conditions (such as infections, severe acne, eczema, or melanoma). Consult a qualified dermatologist for medical concerns.',
    authenticityDisclaimer:
      'Transparency Notice: AI Sahaayi never fabricates product ingredients, customer reviews, or physical batch authenticity. Verify sealed packaging and brand batch codes directly with official retailers.',
    photoConsentLabel:
      'I give explicit permission to analyze this uploaded photo once for cosmetic educational guidance (never stored on server).',
    tabs: {
      skin: 'A. Skin Analysis & Care',
      makeup: 'B. Makeup & Shade Studio',
      hairBody: 'C. Hair & Body Care',
      ingredients: 'D. Ingredient & Label Intelligence',
      tech: 'E. Formulation & Cost Lab',
      shopping: 'F. Smart Shopping & Profile',
      engagement: 'G. Streaks, Quiz & Journal',
      assistant: 'H. 24×7 Beauty AI Chat',
    },
  },
  independence: {
    badge: 'Adulting & Life Skills • 0/8 Checklist + 5 AI Tools',
    title: 'My Independence Journey',
    subtitle:
      'Practical confidence for renting your first home, managing money & bills, household routines, emergency preparedness, and avoiding scams.',
    checklistTitle: 'Independent Living Readiness Checklist',
    checklistProgress: 'Completed',
    guidesTitle: 'Essential Real-Life Guides (A–E)',
    toolsTitle: '5 AI-Powered Independence Tools',
    guides: {
      renting: 'A. Renting a House / PG',
      banking: 'B. Banking & Money',
      utilities: 'C. Utility Bills',
      household: 'D. Household Management',
      emergency: 'E. Emergency Preparedness',
    },
    tools: {
      bill: '1. Bill Explainer',
      rental: '2. Rental Agreement Reader',
      budget: '3. Budget Planner',
      stepGuide: '4. Step-by-Step Guide',
      scam: '5. Scam Alert Analyzer',
    },
  },
  herReport: {
    tagline: 'Your Digital Safety. Your Rights. Your Voice.',
    title: 'HERReport AI — Cyber Harassment Action & Reporting Assistant',
    subtitle:
      'Calm, step-by-step action guidance, local encrypted evidence organization, social platform reporting steps, official cybercrime.gov.in walkthrough, and factual complaint drafting.',
    getHelpNow: 'Get Help Now (112 / 181 / 1930)',
    quickExit: 'Quick Exit',
    portalHonesty:
      'Important Notice: AI Sahaayi helps you organize evidence, draft complaints, and follow official instructions—it does NOT automatically submit reports to police or cybercrime.gov.in on your behalf.',
    legalDisclaimer:
      'Educational & organizational support only—not formal legal representation. Free legal aid is available via NALSA Helpline 15100.',
    tabs: {
      actionPlan: 'Step-by-Step AI Plan',
      evidence: 'Private Evidence & Timeline',
      socialGuides: 'Social Platform Guides',
      govPortal: 'cybercrime.gov.in Guide',
      complaintDraft: 'AI Complaint Draft',
      nextStep: 'Next-Step Navigator',
      history: 'Private Case History',
    },
    stepButtons: {
      markCompleted: 'Mark as Completed',
      completed: 'Completed',
      explainStep: 'Explain This Step',
      whatNext: 'What Should I Do Next?',
      immediateHelp: 'I Need Immediate Help',
    },
  },
  voicePage: {
    badge: 'Hands-Free Multilingual Voice Companion',
    title: 'AI Sahaayi Voice Assistant',
    subtitle:
      'Speak naturally in English, Tamil, Hindi, Telugu, Malayalam, or Kannada and hear calm spoken guidance with explicit microphone & audio controls.',
    tapToSpeak: 'Tap Microphone to Speak',
    listeningNow: 'Listening — Speak Clearly...',
    speakReplyAuto: 'Auto-Speak AI Replies',
    browserNote:
      'Voice recognition uses your browser speech engine. Best supported in Chrome/Edge; you can always type below if microphone access is unavailable.',
  },
  settingsPage: {
    badge: 'Preferences, Permissions & Privacy Controls',
    title: 'Settings, Language & Permissions',
    subtitle:
      'Control your global language across all 16 sections, manage audio/TTS playback, inspect microphone/location/camera permissions, and clear local device data.',
    languageSection: '1. Interface & AI Language (6 Languages)',
    audioSection: '2. Sound & Voice Output Settings',
    permissionsSection: '3. Device Permission Status & Explanations',
    privacySection: '4. On-Device Privacy & Encryption Management',
  },
  moneySurvival: {
    badge: 'Financial Independence • Educational Survival Simulator',
    title: 'Emergency Money Survival Simulator',
    subtitle:
      'Discover how many days or months your accessible savings can cover essential expenses if your income stops today—complete with a Survival Timeline, What-If Scenarios, and AI Recovery Roadmap.',
    heroQuestion: '“If your income stops today, how long can you take care of yourself financially?”',
    resetExample: 'Reset Example Values',
    analyzeAiBtn: 'Generate AI Financial Strategy & Recovery Roadmap',
    analyzingBtn: 'Analyzing Commitments & Scenarios...',
    disclaimer:
      'Educational Simulation Notice: Estimates assume no new income, constant monthly essential spending, and no unexpected emergencies. Real finances depend on due dates, withdrawal lock-ins, and inflation—this is educational guidance, not certified financial advice.',
  },
  roleModelMatcher: {
    badge: 'Someone Like Me • Grounded Career & Life Journeys',
    title: '“Someone Like Me” Role-Model Matcher',
    subtitle:
      'Enter your starting background—small town, first-generation college student, preferred language, or career break—and discover real documented journeys of women who started from comparable paths.',
    matchBtn: 'Find Role Models Like Me',
    matchingBtn: 'Matching Comparable Journeys...',
    groundingNotice:
      'Grounded Real Stories: Features documented public women leaders and professionals whose starting points align with yours, paired with a practical 30-day confidence plan.',
  },
};

const TA_EXTENDED: ExtendedTextBundle = {
  ...EN_EXTENDED,
  unifiedNav: {
    allModulesBtn: 'அனைத்து 16 பிரிவுகள்',
    groups: {
      core: 'முதன்மை ஆதரவு & கல்வி',
      safety_health: 'பாதுகாப்பு, நலம் & சட்ட உரிமைகள்',
      empowerment: 'சுயவளர்ச்சி & சுதந்திர வாழ்க்கை',
      tools: 'மனநலம், குரல் & அமைப்புகள்',
    },
    home: 'முகப்பு',
    aiAssistant: 'AI தோழி',
    academicAssistance: 'கல்வி உதவி',
    careerGuidance: 'தொழில் வழிகாட்டல்',
    womensSafety: 'மகளிர் பாதுகாப்பு',
    safeJourney: 'பாதுகாப்பான பயணத் தோழி',
    womensHealth: 'மகளிர் நலம்',
    akkaDidi: 'அக்கா / தீதியிடம் கேளுங்கள்',
    beautyStudio: 'AI அழகு & பராமரிப்பு',
    independenceJourney: 'என் சுதந்திரப் பயணம்',
    moneySurvival: 'அவசர நிதி நிலைத்தன்மை சிமுலேட்டர்',
    roleModelMatcher: 'என்னைப் போன்ற முன்னோடிகள்',
    herreportAi: 'HERReport AI (சைபர் புகார்)',
    moodWellbeing: 'மனநிலை & நல்வாழ்வு',
    voiceAssistant: 'குரல் உதவியாளர்',
    settingsLanguage: 'அமைப்புகள் & மொழி',
    openPlanner: 'OpenPlanner',
    studentHub: 'மாணவர் மையம்',
    verifiedDirectory: 'சரிபார்க்கப்பட்ட உதவி எண்கள்',
    savedVault: 'சேமித்தவை',
    demoExperience: 'மாதிரி அனுபவம்',
    trustManifesto: 'நம்பிக்கை & தனியுரிமை',
    adminConsole: 'நிர்வாகம்',
  },
  breadcrumbs: {
    back: 'பின்செல்',
    home: 'முகப்பு',
    unsavedTitle: 'சேமிக்கப்படாத மாற்றங்கள் உள்ளன',
    unsavedBody:
      'இந்தப் பக்கத்தில் நீங்கள் இன்னும் சேமிக்காத தகவல்கள் உள்ளன. பக்கத்தில் இருக்கவா அல்லது வெளியேறவா?',
    stayAndSave: 'பக்கத்தில் இருக்க',
    leaveAnyway: 'வெளியேறு',
    activeJourneyBadge: 'பாதுகாப்புப் பயணம் இயங்குகிறது',
  },
  authExtra: {
    orEmail: 'அல்லது மின்னஞ்சல் மூலம்',
    signInTab: 'உள்நுழை',
    registerTab: 'பதிவு செய்',
    recoveryTab: 'கடவுச்சொல் மீட்டெடுப்பு',
    showPassword: 'கடவுச்சொல்லைக் காட்டு',
    hidePassword: 'கடவுச்சொல்லை மறை',
    confirmPasswordPlaceholder: 'கடவுச்சொல்லை உறுதிப்படுத்துங்கள்',
    passwordHint: 'குறைந்தது 6 எழுத்துகள் இருக்க வேண்டும்.',
    passwordMismatch: 'கடவுச்சொற்கள் பொருந்தவில்லை. மீண்டும் சரிபார்க்கவும்.',
    passwordMinLength: 'கடவுச்சொல் குறைந்தது 6 எழுத்துகள் இருக்க வேண்டும்.',
    sendRecovery: 'மீட்டெடுப்பு மின்னஞ்சல் அனுப்பு',
    processing: 'செயலாக்குகிறது...',
    chatsTemporaryHint: 'உரையாடல்கள் தற்காலிகமானவை',
    accountCreatedInfo:
      'கணக்கு உருவாக்கப்பட்டது! மின்னஞ்சல் சரிபார்ப்பு இணைப்பைக் கிளிக் செய்யவும்.',
    recoverySentInfo: 'கடவுச்சொல் மீட்டெடுப்பு மின்னஞ்சல் அனுப்பப்பட்டது!',
  },
  permissions: {
    micTitle: 'மைக்ரோஃபோன் அனுமதி விளக்கம்',
    micExplain:
      'நீங்கள் "குரல் உள்ளீடு" பொத்தானை அழுத்தும்போது மட்டுமே உங்கள் குரலை உரையாக மாற்ற மைக்ரோஃபோன் பயன்படும். ரகசியமாக எதுவும் பதிவு செய்யப்படாது.',
    locTitle: 'இருப்பிட (Location) அனுமதி விளக்கம்',
    locExplain:
      'நீங்கள் பாதுகாப்பான பயணத் தோழியில் "தற்போதைய GPS பயன்படுத்து" எனக் கிளிக் செய்யும்போது மட்டுமே உங்கள் இருப்பிடம் படிக்கப்படும்.',
    camTitle: 'கேமரா & புகைப்பட தனியுரிமை விளக்கம்',
    camExplain:
      'AI அழகு ஸ்டுடியோ அல்லது பில்/வாடகை ஒப்பந்த வாசிப்பியில் நீங்கள் பதிவேற்றும் படங்கள் ஒருமுறை பகுப்பாய்விற்கு மட்டுமே பயன்படும்; சேவையகத்தில் சேமிக்கப்படாது.',
    allowAndContinue: 'புரிந்தது — தொடரவும்',
    cancel: 'இப்போது வேண்டாம்',
    soundGlobal: 'அனைத்து ஒலிகள் & மணிகள்',
    voiceOutput: 'AI குரல் வாசிப்பு (TTS)',
    speechRate: 'குரல் வேகம்',
    statusGranted: 'அனுமதி வழங்கப்பட்டது',
    statusDenied: 'உலாவியில் தடுக்கப்பட்டது',
    statusPrompt: 'அனுமதி கேட்கப்படும்',
    statusUnsupported: 'ஆதரவு இல்லை',
    testLocation: 'இருப்பிட அனுமதி சோதிக்க',
    testMic: 'மைக்ரோஃபோன் அனுமதி சோதிக்க',
  },
  homeExtra: {
    ...EN_EXTENDED.homeExtra,
    exploreAll14: 'AI சஹாயி 2.0 முழுத் தொகுப்பு (16 பிரிவுகள்)',
    exploreAll14Desc:
      'பாதுகாப்புப் பயணம், மகளிர் நலம், அக்கா/தீதி துணை, அழகு ஸ்டுடியோ, சுதந்திரப் பயணம், HERReport AI மற்றும் குரல் உதவியாளருக்கு நேரடியாகச் செல்லுங்கள்.',
    challengesLabel: 'நிஜ வாழ்க்கை சூழல்',
    solutionsLabel: 'தள கட்டமைப்பு',
    categoriesLabel: 'சிறப்பு ஆதரவு பிரிவுகள்',
    trustLabel: 'நம்பிக்கை & வெளிப்படைத்தன்மை',
    trustTitle: 'தனியுரிமை முதன்மை & பயனர் கட்டுப்பாடு',
    trustDesc:
      'உரையாடல்கள் தற்காலிகமானவை. நீங்கள் "சேமி" எனத் தேர்ந்தெடுத்தால் மட்டுமே சேமிக்கப்படும்.',
    openTrustBtn: 'நம்பிக்கை அறிக்கையைத் திற',
    highlights: [
      '6 மொழிகள் + தானியங்கி AI',
      'தற்காலிக உரையாடல் • உங்கள் கட்டுப்பாட்டில் சேமிப்பு',
      'சரிபார்க்கப்பட்ட உதவி எண்கள்',
    ],
  },
  safeJourney: {
    ...EN_EXTENDED.safeJourney,
    badge: 'மகளிர் பாதுகாப்பு • நேரடி பயணக் கண்காணிப்பு',
    title: 'பாதுகாப்பான பயணத் தோழி',
    subtitle:
      'உங்கள் புறப்படும் இடம், சேரும் இடம், பயண முறை மற்றும் நேரத்தை அமைத்து நம்பகமானவர்களுடன் பாதுகாப்பாகப் பகிருங்கள்.',
    startLocation: 'புறப்படும் இடம்',
    destination: 'சேரும் இடம்',
    useGps: 'தற்போதைய GPS பயன்படுத்து',
    travelMode: 'பயண முறை',
    modes: {
      bus: 'பேருந்து (Bus)',
      auto: 'ஆட்டோ',
      cab: 'கார் / டாக்ஸி',
      walking: 'நடைபயணம்',
      other: 'மற்றவை',
    },
    durationMin: 'எதிர்பார்க்கப்படும் நேரம் (நிமிடங்கள்)',
    consentLabel:
      'என் பயண விவரங்களையும் நேரடி GPS இருப்பிடத்தையும் நான் தேர்ந்தெடுத்த நம்பகமான நபர்களுடன் பகிர சம்மதிக்கிறேன்.',
    startTimer: 'பாதுகாப்பு நேரத்தைத் தொடங்கு',
    reachedSafely: 'பாதுகாப்பாக அடைந்துவிட்டேன்',
    cancelJourney: 'பயணத்தை நிறுத்து / ரத்து செய்',
    manualSos: 'SOS — உடனடி எச்சரிக்கை',
    timerRemaining: 'மீதமுள்ள நேரம்',
    overdueBanner: 'சரிபார்ப்பு நேரம் முடிந்துவிட்டது! கீழே உள்ள வழிகளில் உடனே தகவல் அனுப்புங்கள்.',
    sosBanner: 'SOS இயக்கப்பட்டது! உடனே SMS/WhatsApp அனுப்புங்கள் அல்லது 112 / 181 அழைக்கவும்.',
    contactsTitle: 'நம்பகமான அவசரத் தொடர்புகள்',
    addContact: 'தொடர்பைச் சேர்',
    shareSms: 'SMS மூலம் அனுப்பு',
    shareWhatsApp: 'WhatsApp மூலம் பகிர்',
    shareEmail: 'மின்னஞ்சல் அனுப்பு',
    copyAlert: 'செய்தியை நகலெடு',
  },
  womensHealth: {
    ...EN_EXTENDED.womensHealth,
    badge: 'தனியுரிமை பாதுகாப்பு • உங்கள் சாதனத்தில் மட்டுமே சேமிக்கப்படும்',
    title: 'மகளிர் நலம் மற்றும் ஆரோக்கிய மையம்',
    subtitle:
      'மாதவிடாய் சுழற்சி கண்காணிப்பு, PCOS/PCOD விழிப்புணர்வு, மற்றும் கர்ப்பகால / பிரசவத்திற்குப் பிந்தைய ஆதரவு.',
    tabs: {
      cycle: 'மாதவிடாய் & சுழற்சி கண்காணிப்பு',
      pcos: 'PCOS / PCOD & ஹார்மோன் நலம்',
      pregnancy: 'கர்ப்பம் & பிரசவத்திற்குப் பின்',
    },
    logPeriodStart: 'நாள் & அறிகுறிகளைப் பதிவு செய்',
    cycleDay: 'தற்போதைய சுழற்சி நாள்',
    nextPredicted: 'அடுத்த கணிக்கப்பட்ட தேதி',
    moodCorrelationTitle: 'மனநிலை & நல்வாழ்வு குறிப்பேட்டுடன் இணைப்பு',
    connectMoodBtn: 'மனநிலை குறிப்பில் சேர்',
    exportCalendarBtn: 'நினைவூட்டல் (.ics) பதிவிறக்கு',
    clearHealthData: 'சாதனத் தரவை அழி',
  },
  akkaDidi: {
    ...EN_EXTENDED.akkaDidi,
    badge: 'அன்பான அக்கா / தீதி ஆதரவு • தமிழ், हिन्दी, English',
    title: 'அக்கா / தீதியிடம் கேளுங்கள்',
    subtitle:
      'படிப்பு, விடுதி வாழ்க்கை, நட்பு, குடும்ப எதிர்பார்ப்பு, தன்னம்பிக்கை மற்றும் வேலை தொடர்பான மனப்பாரங்களை தயக்கமின்றி பகிருங்கள்.',
    chatTitle: 'உங்கள் அன்பான அக்கா / தீதி தோழி',
    chatSubtitle: 'தீர்ப்பில்லாத, அக்கறையான வழிகாட்டுதல். அவசர நிலைகளில் 112 / 181 / 14416 காட்டப்படும்.',
  },
  beautyStudio: {
    ...EN_EXTENDED.beautyStudio,
    badge: 'கல்வி & சுயபராமரிப்பு • அனுமதியுடன் கூடிய தனியுரிமை',
    title: 'AI அழகு & தனிப்பட்ட பராமரிப்பு ஸ்டுடியோ',
    subtitle:
      'தோல் & முடி பராமரிப்பு, மேக்கப் வழிகாட்டி, மூலப்பொருள் விளக்கம், செலவுச் சிக்கனத் திட்டம் மற்றும் 24×7 AI அழகு உதவியாளர்.',
    tabs: {
      skin: 'A. தோல் பகுப்பாய்வு & பராமரிப்பு',
      makeup: 'B. மேக்கப் & நிறத் தேர்வு',
      hairBody: 'C. முடி & உடல் பராமரிப்பு',
      ingredients: 'D. மூலப்பொருள் & லேபிள் அறிவு',
      tech: 'E. ஃபார்முலா & செலவு ஆய்வகம்',
      shopping: 'F. ஸ்மார்ட் ஷாப்பிங் & பட்டியல்',
      engagement: 'G. வினாடி வினா & நாட்குறிப்பு',
      assistant: 'H. 24×7 AI அழகு உதவியாளர்',
    },
  },
  independence: {
    ...EN_EXTENDED.independence,
    badge: 'தன்னம்பிக்கை வாழ்க்கை • 0/8 சரிபார்ப்பு + 5 AI கருவிகள்',
    title: 'என் சுதந்திரப் பயணம்',
    subtitle:
      'வாடகை வீடு, வங்கி & பண மேலாண்மை, மின்/நீர் பில்கள், வீட்டுப் பராமரிப்பு மற்றும் மோசடிப் பாதுகாப்பு.',
    checklistTitle: 'சுதந்திர வாழ்க்கை ஆயத்தப் பட்டியல்',
    checklistProgress: 'நிறைவுற்றவை',
    guidesTitle: 'அத்தியாவசிய வழிகாட்டிகள் (A–E)',
    toolsTitle: '5 AI வாழ்க்கைத் திறன் கருவிகள்',
    guides: {
      renting: 'A. வீடு / PG வாடகை',
      banking: 'B. வங்கி & பணம்',
      utilities: 'C. பயன்பாட்டு பில்கள்',
      household: 'D. வீட்டு மேலாண்மை',
      emergency: 'E. அவசர ஆயத்தம்',
    },
    tools: {
      bill: '1. பில் விளக்கி (Bill Explainer)',
      rental: '2. வாடகை ஒப்பந்த வாசிப்பி',
      budget: '3. மாதாந்திர பட்ஜெட் திட்டம்',
      stepGuide: '4. படிப்படியான வழிகாட்டி',
      scam: '5. மோசடி எச்சரிக்கை ஆய்வு',
    },
  },
  herReport: {
    ...EN_EXTENDED.herReport,
    tagline: 'உங்கள் டிஜிட்டல் பாதுகாப்பு. உங்கள் உரிமைகள். உங்கள் குரல்.',
    title: 'HERReport AI — சைபர் தொல்லை நடவடிக்கை & புகார் உதவியாளர்',
    subtitle:
      'ஒரு நேரத்தில் ஒரு படி வழிகாட்டுதல், மறைகுறியாக்கப்பட்ட ஆதார சேகரிப்பு, சமூக ஊடக புகார் வழிகள் மற்றும் cybercrime.gov.in வழிகாட்டி.',
    getHelpNow: 'இப்போதே உதவி பெறுங்கள் (112 / 181 / 1930)',
    quickExit: 'விரைவு வெளியேற்றம்',
    tabs: {
      actionPlan: 'படிப்படியான AI திட்டம்',
      evidence: 'தனிப்பட்ட ஆதாரம் & காலவரிசை',
      socialGuides: 'சமூக ஊடக வழிகாட்டி',
      govPortal: 'cybercrime.gov.in வழிகாட்டி',
      complaintDraft: 'AI புகார் வரைவு',
      nextStep: 'அடுத்த படி வழிகாட்டி',
      history: 'தனிப்பட்ட வழக்கு வரலாறு',
    },
    stepButtons: {
      markCompleted: 'முடிந்ததாகக் குறி',
      completed: 'நிறைவடைந்தது',
      explainStep: 'இந்தப் படியை விளக்கு',
      whatNext: 'அடுத்து நான் என்ன செய்ய வேண்டும்?',
      immediateHelp: 'எனக்கு உடனடி உதவி தேவை',
    },
  },
  voicePage: {
    ...EN_EXTENDED.voicePage,
    badge: 'குரல் வழி பன்மொழி AI துணை',
    title: 'AI சஹாயி குரல் உதவியாளர்',
    subtitle: 'தமிழ், English, हिन्दी உள்ளிட்ட மொழிகளில் பேசி நேரடி குரல் வழிகாட்டுதலைப் பெறுங்கள்.',
    tapToSpeak: 'பேச மைக்ரோஃபோனை அழுத்தவும்',
    listeningNow: 'கேட்கிறது — தெளிவாகப் பேசுங்கள்...',
    speakReplyAuto: 'AI பதிலை தானாக வாசிக்கவும்',
  },
  settingsPage: {
    ...EN_EXTENDED.settingsPage,
    badge: 'விருப்பங்கள், அனுமதிகள் & தனியுரிமை',
    title: 'அமைப்புகள், மொழி மற்றும் அனுமதிகள்',
    subtitle:
      'மொழித் தேர்வு, ஒலி/குரல் அமைப்புகள், மைக்ரோஃபோன்/இருப்பிடம்/கேமரா அனுமதிகள் மற்றும் சாதனத் தரவு மேலாண்மை.',
    languageSection: '1. தளம் மற்றும் AI மொழி (6 மொழிகள்)',
    audioSection: '2. ஒலி மற்றும் குரல் வெளியீடு அமைப்புகள்',
    permissionsSection: '3. சாதன அனுமதி நிலை மற்றும் விளக்கங்கள்',
    privacySection: '4. சாதன தனியுரிமை மற்றும் தரவு அழிப்பு',
  },
  moneySurvival: {
    ...EN_EXTENDED.moneySurvival,
    badge: 'நிதி சுதந்திரம் • அவசர சேமிப்பு கணிப்பான்',
    title: 'அவசர நிதி நிலைத்தன்மை சிமுலேட்டர்',
    subtitle:
      'உங்கள் வருமானம் இன்று நின்றுவிட்டால், கையில் உள்ள சேமிப்பைக் கொண்டு எத்தனை மாதங்கள் அல்லது நாட்கள் அடிப்படைச் செலவுகளைச் சமாளிக்க முடியும் என்பதை அறியுங்கள்.',
    heroQuestion: '“உங்கள் வருமானம் இன்று நின்றால், எவ்வளவு காலம் நிதி ரீதியாக உங்களை நீங்களே கவனித்துக் கொள்ள முடியும்?”',
    resetExample: 'மாதிரி எண்களை மீட்டமை',
    analyzeAiBtn: 'AI நிதி உத்தி & மீட்புத் திட்டத்தைப் பெறுங்கள்',
    analyzingBtn: 'செலவுகள் & சூழ்நிலைகள் பகுப்பாய்வு செய்கிறது...',
  },
  roleModelMatcher: {
    ...EN_EXTENDED.roleModelMatcher,
    badge: 'என்னைப் போன்றவர் • உண்மை வாழ்க்கைப் பயணங்கள்',
    title: '“என்னைப் போன்றவர்” முன்னோடி வழிகாட்டி',
    subtitle:
      'உங்கள் ஊர், முதல் தலைமுறைப் பட்டதாரி நிலை, மொழி மற்றும் விருப்பத் துறையைப் பகிருங்கள் — உங்களைப் போன்ற தொடக்கத்திலிருந்து உயர்ந்த பெண்களின் நிஜப் பயணங்களைப் பாருங்கள்.',
    matchBtn: 'என்னைப் போன்ற முன்னோடிகளைக் காட்டு',
    matchingBtn: 'பயணங்களைத் தேடுகிறது...',
  },
};

const HI_EXTENDED: ExtendedTextBundle = {
  ...EN_EXTENDED,
  unifiedNav: {
    allModulesBtn: 'सभी 16 अनुभाग',
    groups: {
      core: 'मुख्य सहायता एवं शिक्षा',
      safety_health: 'सुरक्षा, स्वास्थ्य एवं अधिकार',
      empowerment: 'आत्मनिर्भरता एवं व्यक्तिगत विकास',
      tools: 'मानसिक स्वास्थ्य, वॉयस एवं सेटिंग्स',
    },
    home: 'होम डैशबोर्ड',
    aiAssistant: 'AI साथी',
    academicAssistance: 'शैक्षणिक सहायता',
    careerGuidance: 'करियर मार्गदर्शन',
    womensSafety: 'महिला सुरक्षा',
    safeJourney: 'सेफ जर्नी साथी',
    womensHealth: 'महिला स्वास्थ्य',
    akkaDidi: 'अक्का / दीदी से पूछें',
    beautyStudio: 'AI ब्यूटी स्टूडियो',
    independenceJourney: 'मेरी आत्मनिर्भर यात्रा',
    moneySurvival: 'इमरजेंसी मनी सर्वाइवल सिम्युलेटर',
    roleModelMatcher: 'मेरे जैसी रोल-मॉडल',
    herreportAi: 'HERReport AI (साइबर सहायता)',
    moodWellbeing: 'मूड और कल्याण',
    voiceAssistant: 'वॉयस असिस्टेंट',
    settingsLanguage: 'सेटिंग्स और भाषा',
    openPlanner: 'ओपनप्लानर',
    studentHub: 'स्टूडेंट हब',
    verifiedDirectory: 'सत्यापित हेल्पलाइन',
    savedVault: 'सहेजे गए आइटम',
    demoExperience: 'डेमो अनुभव',
    trustManifesto: 'विश्वास और गोपनीयता',
    adminConsole: 'एडमिन पैनल',
  },
  breadcrumbs: {
    back: 'वापस',
    home: 'होम',
    unsavedTitle: 'असहेजे बदलाव मौजूद हैं',
    unsavedBody: 'इस पृष्ठ पर आपका अनसेव्ड डेटा है। क्या आप यहीं रहना चाहेंगे या बाहर जाना चाहेंगे?',
    stayAndSave: 'पृष्ठ पर रुकें',
    leaveAnyway: 'बाहर जाएं',
    activeJourneyBadge: 'सुरक्षित यात्रा सक्रिय',
  },
  authExtra: {
    orEmail: 'या ईमेल से',
    signInTab: 'साइन इन',
    registerTab: 'रजिस्टर करें',
    recoveryTab: 'पासवर्ड रीसेट',
    showPassword: 'पासवर्ड दिखाएं',
    hidePassword: 'पासवर्ड छुपाएं',
    confirmPasswordPlaceholder: 'पासवर्ड की पुष्टि करें',
    passwordHint: 'कम से कम 6 अक्षर होने चाहिए।',
    passwordMismatch: 'पासवर्ड मेल नहीं खाते। कृपया जांचें।',
    passwordMinLength: 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।',
    sendRecovery: 'रिकवरी ईमेल भेजें',
    processing: 'प्रक्रिया जारी...',
    chatsTemporaryHint: 'चैट डिफ़ॉल्ट रूप से अस्थायी रहती हैं',
    accountCreatedInfo: 'खाता बन गया! क्लाउड सिंक के लिए कृपया ईमेल सत्यापित करें।',
    recoverySentInfo: 'पासवर्ड रिकवरी ईमेल भेजा गया!',
  },
  permissions: {
    micTitle: 'माइक्रोफ़ोन अनुमति स्पष्टीकरण',
    micExplain:
      'AI सहायी आपका माइक्रोफ़ोन केवल तब उपयोग करता है जब आप वॉयस बटन दबाते हैं। ऑडियो कभी भी गुप्त रूप से रिकॉर्ड या संग्रहीत नहीं किया जाता।',
    locTitle: 'लोकेशन अनुमति स्पष्टीकरण',
    locExplain:
      'आपकी GPS लोकेशन केवल तब पढ़ी जाती है जब आप सेफ जर्नी में "वर्तमान GPS का उपयोग करें" चुनते हैं।',
    camTitle: 'कैमरा और फ़ोटो गोपनीयता',
    camExplain:
      'ब्यूटी स्टूडियो या बिल/रेंटल रीडर में अपलोड की गई फ़ोटो केवल एक बार विश्लेषण के लिए उपयोग होती है और सर्वर पर सेव नहीं होती।',
    allowAndContinue: 'मैं समझ गई — आगे बढ़ें',
    cancel: 'अभी नहीं',
    soundGlobal: 'ग्लोबल साउंड और चाइम्स',
    voiceOutput: 'AI वॉयस आउटपुट (TTS)',
    speechRate: 'आवाज़ की गति',
    statusGranted: 'अनुमति प्राप्त',
    statusDenied: 'ब्राउज़र में अवरुद्ध',
    statusPrompt: 'अनुमति पूछेगा',
    statusUnsupported: 'समर्थित नहीं',
    testLocation: 'लोकेशन अनुमति जांचें',
    testMic: 'माइक्रोफ़ोन अनुमति जांचें',
  },
  homeExtra: {
    ...EN_EXTENDED.homeExtra,
    exploreAll14: 'संपूर्ण AI सहायी 2.0 सूट (16 अनुभाग)',
    exploreAll14Desc:
      'सेफ जर्नी, महिला स्वास्थ्य, अक्का/दीदी, ब्यूटी स्टूडियो, आत्मनिर्भर यात्रा, HERReport AI, वॉयस असिस्टेंट और सेटिंग्स खोलें।',
    challengesLabel: 'वास्तविक संदर्भ',
    solutionsLabel: 'प्लेटफ़ॉर्म संरचना',
    categoriesLabel: 'विशेष सहायता श्रेणियाँ',
    trustLabel: 'विश्वास और पारदर्शिता',
    trustTitle: 'गोपनीयता-प्रथम और उपयोगकर्ता नियंत्रण',
    trustDesc: 'बातचीत अस्थायी रहती है और संवेदनशील डेटा आपके डिवाइस पर सुरक्षित रहता है।',
    openTrustBtn: 'विश्वास घोषणापत्र खोलें',
    highlights: [
      '6 भाषाएँ + स्वचालित AI',
      'अस्थायी चैट • केवल आपकी अनुमति से सेव',
      'सत्यापित हेल्पलाइन और सेफ जर्नी',
    ],
  },
  safeJourney: {
    ...EN_EXTENDED.safeJourney,
    badge: 'महिला सुरक्षा • लाइव चेक-इन टाइमर',
    title: 'सेफ जर्नी साथी',
    subtitle:
      'अपना मार्ग, यात्रा माध्यम और समय सेट करें, सहमति से GPS साझा करें, और आपात स्थिति में विश्वसनीय संपर्कों को सूचित करें।',
    startLocation: 'प्रारंभिक स्थान',
    destination: 'गंतव्य स्थान',
    useGps: 'वर्तमान GPS उपयोग करें',
    travelMode: 'यात्रा का माध्यम',
    modes: {
      bus: 'बस (Bus)',
      auto: 'ऑटो-रिक्शा',
      cab: 'कैब / टैक्सी',
      walking: 'पैदल',
      other: 'अन्य',
    },
    durationMin: 'अनुमानित समय (मिनट)',
    consentLabel:
      'मैं अपने चुने हुए संपर्कों के लिए अलर्ट संदेश में अपने मार्ग और GPS निर्देशांक शामिल करने की स्पष्ट सहमति देती हूँ।',
    startTimer: 'सेफ जर्नी टाइमर शुरू करें',
    reachedSafely: 'मैं सुरक्षित पहुँच गई',
    cancelJourney: 'यात्रा रोकें / रद्द करें',
    manualSos: 'SOS — अभी अलर्ट करें',
    timerRemaining: 'शेष चेक-इन समय',
    overdueBanner: 'चेक-इन समय समाप्त हो गया! नीचे दिए विकल्पों से तुरंत अलर्ट भेजें।',
    sosBanner: 'SOS सक्रिय! तुरंत SMS/WhatsApp भेजें या 112 / 181 पर कॉल करें।',
    contactsTitle: 'विश्वसनीय आपातकालीन संपर्क',
    addContact: 'संपर्क जोड़ें',
    shareSms: 'SMS से भेजें',
    shareWhatsApp: 'WhatsApp से साझा करें',
    shareEmail: 'ईमेल भेजें',
    copyAlert: 'अलर्ट कॉपी करें',
  },
  womensHealth: {
    ...EN_EXTENDED.womensHealth,
    badge: 'गोपनीयता-प्रथम • केवल आपके डिवाइस पर सुरक्षित',
    title: 'महिला स्वास्थ्य एवं कल्याण केंद्र',
    subtitle: 'मासिक धर्म ट्रैकर, PMS पैटर्न, PCOS/PCOD जागरूकता, और गर्भावस्था व प्रसवोत्तर सहायता।',
    tabs: {
      cycle: 'पीरियड और साइकिल ट्रैकर',
      pcos: 'PCOS / PCOD और हार्मोन स्वास्थ्य',
      pregnancy: 'गर्भावस्था और प्रसवोत्तर सहायता',
    },
    logPeriodStart: 'पीरियड / लक्षण दर्ज करें',
    cycleDay: 'वर्तमान चक्र दिन',
    nextPredicted: 'अगला अनुमानित समय',
    moodCorrelationTitle: 'मूड और कल्याण ट्रैकर से जुड़ा हुआ',
    connectMoodBtn: 'मूड जर्नल में सहेजें',
    exportCalendarBtn: 'रिमाइंडर (.ics) डाउनलोड करें',
    clearHealthData: 'स्थानीय स्वास्थ्य डेटा हटाएं',
  },
  akkaDidi: {
    ...EN_EXTENDED.akkaDidi,
    badge: 'प्यारी बड़ी बहन जैसा सहारा • हिन्दी, தமிழ், English',
    title: 'अक्का / दीदी से पूछें',
    subtitle:
      'पढ़ाई, हॉस्टल, परिवार, आत्मविश्वास या करियर के किसी भी सवाल पर बिना किसी झिझक या निर्णय के अपनी बड़ी बहन की तरह बात करें।',
    chatTitle: 'आपकी सहयोगी दीदी / अक्का साथी',
    chatSubtitle: 'स्नेहपूर्ण, सांस्कृतिक रूप से समझदार मार्गदर्शन। आपात स्थिति में 112 / 181 / 14416 दिखेगा।',
  },
  beautyStudio: {
    ...EN_EXTENDED.beautyStudio,
    badge: 'शैक्षिक व्यक्तिगत देखभाल • सहमति और गोपनीयता प्रथम',
    title: 'AI ब्यूटी और पर्सनल केयर स्टूडियो',
    subtitle:
      'सहमति-आधारित स्किन और हेयर रूटीन, वर्चुअल मेकअप शेड गाइड, सामग्री डिकोडर, बजट ऑप्टिमाइज़र और 24×7 ब्यूटी असिस्टेंट।',
    tabs: {
      skin: 'A. स्किन विश्लेषण और देखभाल',
      makeup: 'B. मेकअप और शेड स्टूडियो',
      hairBody: 'C. बाल और शरीर देखभाल',
      ingredients: 'D. उत्पाद व सामग्री जांच',
      tech: 'E. फ़ॉर्मूला और लागत लैब',
      shopping: 'F. स्मार्ट शॉपिंग और प्रोफ़ाइल',
      engagement: 'G. क्विज़, स्ट्रीक और जर्नल',
      assistant: 'H. 24×7 ब्यूटी AI चैट',
    },
  },
  independence: {
    ...EN_EXTENDED.independence,
    badge: 'आत्मनिर्भर जीवन कौशल • 0/8 चेकलिस्ट + 5 AI टूल्स',
    title: 'मेरी आत्मनिर्भर यात्रा',
    subtitle:
      'पहली बार घर/PG किराए पर लेना, बैंकिंग और पैसा, यूटिलिटी बिल, घरेलू प्रबंधन, आपात तैयारी और स्कैम सुरक्षा।',
    checklistTitle: 'आत्मनिर्भर जीवन तैयारी चेकलिस्ट',
    checklistProgress: 'पूर्ण',
    guidesTitle: 'आवश्यक जीवन गाइड (A–E)',
    toolsTitle: '5 AI-सक्षम आत्मनिर्भरता टूल्स',
    guides: {
      renting: 'A. घर / PG किराए पर लेना',
      banking: 'B. बैंकिंग और पैसा',
      utilities: 'C. बिजली/पानी के बिल',
      household: 'D. घरेलू प्रबंधन',
      emergency: 'E. आपातकालीन तैयारी',
    },
    tools: {
      bill: '1. बिल एक्सप्लेनर',
      rental: '2. रेंटल एग्रीमेंट रीडर',
      budget: '3. मासिक बजट प्लानर',
      stepGuide: '4. चरण-दर-चरण गाइड',
      scam: '5. स्कैम अलर्ट विश्लेषक',
    },
  },
  herReport: {
    ...EN_EXTENDED.herReport,
    tagline: 'आपकी डिजिटल सुरक्षा। आपके अधिकार। आपकी आवाज़।',
    title: 'HERReport AI — महिला साइबर उत्पीड़न सहायता और रिपोर्टिंग असिस्टेंट',
    subtitle:
      'एक समय में एक कदम AI योजना, एन्क्रिप्टेड निजी साक्ष्य संग्रह, सोशल मीडिया रिपोर्ट गाइड, cybercrime.gov.in चरण और शिकायत ड्राफ्ट।',
    getHelpNow: 'अभी मदद पाएं (112 / 181 / 1930)',
    quickExit: 'त्वरित निकास (Quick Exit)',
    tabs: {
      actionPlan: 'चरण-दर-चरण AI योजना',
      evidence: 'निजी साक्ष्य और टाइमलाइन',
      socialGuides: 'सोशल मीडिया गाइड',
      govPortal: 'cybercrime.gov.in गाइड',
      complaintDraft: 'AI शिकायत ड्राफ्ट',
      nextStep: 'अगला कदम नेविगेटर',
      history: 'निजी केस इतिहास',
    },
    stepButtons: {
      markCompleted: 'पूर्ण चिह्नित करें',
      completed: 'पूर्ण',
      explainStep: 'इस चरण को समझाएं',
      whatNext: 'आगे क्या करना चाहिए?',
      immediateHelp: 'मुझे तुरंत मदद चाहिए',
    },
  },
  voicePage: {
    ...EN_EXTENDED.voicePage,
    badge: 'हैंड्स-फ्री बहुभाषी वॉयस साथी',
    title: 'AI सहायी वॉयस असिस्टेंट',
    subtitle: 'हिंदी, தமிழ், English और अन्य भाषाओं में बोलकर तुरंत उत्तर सुनें।',
    tapToSpeak: 'बोलने के लिए माइक दबाएं',
    listeningNow: 'सुन रहा है — स्पष्ट बोलें...',
    speakReplyAuto: 'AI उत्तर स्वतः बोलकर सुनाएं',
  },
  settingsPage: {
    ...EN_EXTENDED.settingsPage,
    badge: 'प्राथमिकताएं, अनुमतियां और गोपनीयता',
    title: 'सेटिंग्स, भाषा और अनुमतियां',
    subtitle: 'सभी 16 अनुभागों की भाषा, ध्वनि/वॉयस आउटपुट, और डिवाइस अनुमतियां प्रबंधित करें।',
    languageSection: '1. इंटरफ़ेस और AI भाषा (6 भाषाएं)',
    audioSection: '2. साउंड और वॉयस आउटपुट सेटिंग्स',
    permissionsSection: '3. डिवाइस अनुमति स्थिति और स्पष्टीकरण',
    privacySection: '4. ऑन-डिवाइस गोपनीयता प्रबंधन',
  },
  moneySurvival: {
    ...EN_EXTENDED.moneySurvival,
    badge: 'आर्थिक आत्मनिर्भरता • शैक्षिक सर्वाइवल सिम्युलेटर',
    title: 'इमरजेंसी मनी सर्वाइवल सिम्युलेटर',
    subtitle:
      'जानें कि यदि आज आपकी आय रुक जाए तो आपकी उपलब्ध बचत कितने दिनों या महीनों तक आवश्यक खर्च पूरे कर सकती है।',
    heroQuestion: '“यदि आज आपकी आय बंद हो जाए, तो आप आर्थिक रूप से कितने समय तक खुद को संभाल सकती हैं?”',
    resetExample: 'उदाहरण मान रीसेट करें',
    analyzeAiBtn: 'AI रणनीति और रिकवरी रोडमैप बनाएं',
    analyzingBtn: 'वित्तीय विश्लेषण हो रहा है...',
  },
  roleModelMatcher: {
    ...EN_EXTENDED.roleModelMatcher,
    badge: 'मेरे जैसी प्रेरक महिलाएं • वास्तविक जीवन यात्राएं',
    title: '“मेरे जैसी” रोल-मॉडल मैचर',
    subtitle:
      'अपना शहर, पहली पीढ़ी की स्नातक पृष्ठभूमि, भाषा और क्षेत्र बताएं — और जानें कि आपके जैसी शुरुआत वाली महिलाओं ने कैसे प्रगति की।',
    matchBtn: 'मेरे जैसी रोल-मॉडल खोजें',
    matchingBtn: 'प्रेरक कहानियां खोजी जा रही हैं...',
  },
};

const TE_EXTENDED: ExtendedTextBundle = {
  ...EN_EXTENDED,
  unifiedNav: {
    ...EN_EXTENDED.unifiedNav,
    allModulesBtn: 'అన్ని 16 విభాగాలు',
    groups: {
      core: 'ప్రధాన సహాయం & విద్య',
      safety_health: 'భద్రత, ఆరోగ్యం & హక్కులు',
      empowerment: 'వ్యక్తిగత వృద్ధి & స్వయం సమృద్ధి',
      tools: 'మానసిక ఆరోగ్యం, వాయిస్ & సెట్టింగ్స్',
    },
    home: 'హోమ్',
    aiAssistant: 'AI సహాయకుడు',
    academicAssistance: 'విద్యా సహాయం',
    careerGuidance: 'కెరీర్ మార్గదర్శకం',
    womensSafety: 'మహిళా భద్రత',
    safeJourney: 'సురక్షిత ప్రయాణ సహచరి',
    womensHealth: 'మహిళా ఆరోగ్యం',
    akkaDidi: 'అక్క / దీదీని అడగండి',
    beautyStudio: 'AI బ్యూటీ స్టూడియో',
    independenceJourney: 'నా స్వతంత్ర ప్రయాణం',
    moneySurvival: 'అత్యవసర డబ్బు సర్వైవల్ సిమ్యులేటర్',
    roleModelMatcher: 'నాలాంటి రోల్-మోడల్స్',
    herreportAi: 'HERReport AI',
    moodWellbeing: 'మానసిక ఆరోగ్యం',
    voiceAssistant: 'వాయిస్ అసిస్టెంట్',
    settingsLanguage: 'సెట్టింగ్స్ & భాష',
    openPlanner: 'ఓపెన్‌ప్లానర్',
    studentHub: 'స్టూడెంట్ హబ్',
    verifiedDirectory: 'ధృవీకరించిన సహాయం',
    savedVault: 'సేవ్ చేసినవి',
    demoExperience: 'డెమో అనుభవం',
    trustManifesto: 'నమ్మకం & గోప్యత',
    adminConsole: 'అడ్మిన్',
  },
  breadcrumbs: {
    ...EN_EXTENDED.breadcrumbs,
    back: 'వెనుకకు',
    home: 'హోమ్',
    unsavedTitle: 'సేవ్ చేయని మార్పులు ఉన్నాయి',
    unsavedBody: 'ఈ పేజీలో సేవ్ చేయని సమాచారం ఉంది. ఇక్కడే ఉండాలా లేక వెళ్లాలా?',
    stayAndSave: 'ఇక్కడే ఉండండి',
    leaveAnyway: 'వదిలి వెళ్ళండి',
    activeJourneyBadge: 'సురక్షిత ప్రయాణం సక్రియంగా ఉంది',
  },
  authExtra: {
    ...EN_EXTENDED.authExtra,
    orEmail: 'లేదా ఇమెయిల్‌తో',
    signInTab: 'సైన్ ఇన్',
    registerTab: 'నమోదు',
    recoveryTab: 'పాస్‌వర్డ్ రీసెట్',
    showPassword: 'పాస్‌వర్డ్ చూపు',
    hidePassword: 'పాస్‌వర్డ్ దాచు',
    confirmPasswordPlaceholder: 'పాస్‌వర్డ్ నిర్ధారించండి',
  },
  permissions: {
    ...EN_EXTENDED.permissions,
    micTitle: 'మైక్రోఫోన్ అనుమతి వివరణ',
    locTitle: 'లొకేషన్ అనుమతి వివరణ',
    camTitle: 'కెమెరా & ఫోటో గోప్యత',
    allowAndContinue: 'అర్థమైంది — కొనసాగండి',
    cancel: 'ఇప్పుడు కాదు',
  },
  safeJourney: {
    ...EN_EXTENDED.safeJourney,
    title: 'సురక్షిత ప్రయాణ సహచరి',
    startLocation: 'ప్రారంభ స్థలం',
    destination: 'గమ్యస్థానం',
    useGps: 'ప్రస్తుత GPS ఉపయోగించు',
    startTimer: 'సేఫ్టీ టైమర్ ప్రారంభించు',
    reachedSafely: 'నేను సురక్షితంగా చేరుకున్నాను',
    cancelJourney: 'ప్రయాణం ఆపండి / రద్దు చేయండి',
    manualSos: 'SOS — ఇప్పుడే అలర్ట్ చేయండి',
  },
  womensHealth: {
    ...EN_EXTENDED.womensHealth,
    title: 'మహిళా ఆరోగ్య & సంక్షేమ కేంద్రం',
    tabs: {
      cycle: 'పీరియడ్ & సైకిల్ ట్రాకర్',
      pcos: 'PCOS / PCOD & హార్మోన్ ఆరోగ్యం',
      pregnancy: 'గర్భధారణ & ప్రసవానంతర సహాయం',
    },
  },
  akkaDidi: {
    ...EN_EXTENDED.akkaDidi,
    title: 'అక్క / దీదీని అడగండి',
  },
  beautyStudio: {
    ...EN_EXTENDED.beautyStudio,
    title: 'AI బ్యూటీ & పర్సనల్ కేర్ స్టూడియో',
  },
  independence: {
    ...EN_EXTENDED.independence,
    title: 'నా స్వతంత్ర ప్రయాణం',
  },
  herReport: {
    ...EN_EXTENDED.herReport,
    tagline: 'మీ డిజిటల్ భద్రత. మీ హక్కులు. మీ గొంతు.',
    title: 'HERReport AI — సైబర్ వేధింపుల సహాయకారి',
    getHelpNow: 'ఇప్పుడే సహాయం పొందండి (112 / 181 / 1930)',
    quickExit: 'త్వరిత నిష్క్రమణ',
  },
  voicePage: {
    ...EN_EXTENDED.voicePage,
    title: 'AI సహాయి వాయిస్ అసిస్టెంట్',
    tapToSpeak: 'మాట్లాడటానికి మైక్ నొక్కండి',
  },
  settingsPage: {
    ...EN_EXTENDED.settingsPage,
    title: 'సెట్టింగ్స్, భాష & అనుమతులు',
  },
  moneySurvival: {
    ...EN_EXTENDED.moneySurvival,
    title: 'అత్యవసర డబ్బు సర్వైవల్ సిమ్యులేటర్',
  },
  roleModelMatcher: {
    ...EN_EXTENDED.roleModelMatcher,
    title: '“నాలాంటి” రోల్-మోడల్ మ్యాచర్',
  },
};

const ML_EXTENDED: ExtendedTextBundle = {
  ...EN_EXTENDED,
  unifiedNav: {
    ...EN_EXTENDED.unifiedNav,
    allModulesBtn: 'എല്ലാ 16 വിഭാഗങ്ങളും',
    groups: {
      core: 'പ്രധാന പിന്തുണയും പഠനവും',
      safety_health: 'സുരക്ഷ, ആരോഗ്യം, അവകാശങ്ങൾ',
      empowerment: 'വ്യക്തിഗത വളർച്ചയും സ്വാതന്ത്ര്യവും',
      tools: 'മാനസികാരോഗ്യം, വോയ്‌സ്, ക്രമീകരണങ്ങൾ',
    },
    home: 'ഹോം',
    aiAssistant: 'AI സഹായി',
    academicAssistance: 'പഠന സഹായം',
    careerGuidance: 'കരിയർ മാർഗ്ഗനിർദ്ദേശം',
    womensSafety: 'വനിതാ സുരക്ഷ',
    safeJourney: 'സേഫ് ജേർണി കമ്പാനിയൻ',
    womensHealth: 'സ്ത്രീകളുടെ ആരോഗ്യം',
    akkaDidi: 'അക്ക / ദീദിയോട് ചോദിക്കുക',
    beautyStudio: 'AI ബ്യൂട്ടി സ്റ്റുഡിയോ',
    independenceJourney: 'എന്റെ സ്വാതന്ത്ര്യ യാത്ര',
    moneySurvival: 'എമർജൻസി മണി സർവൈവൽ',
    roleModelMatcher: 'എന്നെപ്പോലുള്ള റോൾ-മോഡലുകൾ',
    herreportAi: 'HERReport AI',
    moodWellbeing: 'മാനസിക ആരോഗ്യം',
    voiceAssistant: 'വോയ്‌സ് അസിസ്റ്റന്റ്',
    settingsLanguage: 'സെറ്റിംഗ്സും ഭാഷയും',
    openPlanner: 'ഓപ്പൺപ്ലാനർ',
    studentHub: 'സ്റ്റുഡന്റ് ഹബ്',
    verifiedDirectory: 'ഹെൽപ്പ്‌ലൈനുകൾ',
    savedVault: 'സേവ് ചെയ്തവ',
    demoExperience: 'ഡെമോ അനുഭവം',
    trustManifesto: 'വിശ്വാസവും സ്വകാര്യതയും',
    adminConsole: 'അഡ്മിൻ',
  },
  breadcrumbs: {
    ...EN_EXTENDED.breadcrumbs,
    back: 'പിന്നിലേക്ക്',
    home: 'ഹോം',
    unsavedTitle: 'സേവ് ചെയ്യാത്ത മാറ്റങ്ങൾ ഉണ്ട്',
    unsavedBody: 'ഈ പേജിൽ സേവ് ചെയ്യാത്ത വിവരങ്ങളുണ്ട്. ഇവിടെ തുടരണോ അതോ പുറത്തുപോകണോ?',
    stayAndSave: 'ഇവിടെ തുടരുക',
    leaveAnyway: 'പുറത്തുപോകുക',
    activeJourneyBadge: 'സേഫ് ജേർണി സജീവമാണ്',
  },
  authExtra: {
    ...EN_EXTENDED.authExtra,
    orEmail: 'അല്ലെങ്കിൽ ഇമെയിൽ വഴി',
    signInTab: 'സൈൻ ഇൻ',
    registerTab: 'രജിസ്റ്റർ',
    recoveryTab: 'പാസ്‌വേഡ് റീസെറ്റ്',
    showPassword: 'പാസ്‌വേഡ് കാണിക്കുക',
    hidePassword: 'പാസ്‌വേഡ് മറയ്ക്കുക',
    confirmPasswordPlaceholder: 'പാസ്‌വേഡ് സ്ഥിരീകരിക്കുക',
  },
  permissions: {
    ...EN_EXTENDED.permissions,
    micTitle: 'മൈക്രോഫോൺ അനുമതി വിശദീകരണം',
    locTitle: 'ലൊക്കേഷൻ അനുമതി വിശദീകരണം',
    camTitle: 'ക്യാമറയും ഫോട്ടോ സ്വകാര്യതയും',
    allowAndContinue: 'മനസ്സിലായി — തുടരുക',
    cancel: 'ഇപ്പോൾ വേണ്ട',
  },
  safeJourney: {
    ...EN_EXTENDED.safeJourney,
    title: 'സേഫ് ജേർണി കമ്പാനിയൻ',
    startLocation: 'പുറപ്പെടുന്ന സ്ഥലം',
    destination: 'ലക്ഷ്യസ്ഥാനം',
    useGps: 'നിലവിലെ GPS ഉപയോഗിക്കുക',
    startTimer: 'സേഫ്റ്റി ടൈമർ തുടങ്ങുക',
    reachedSafely: 'ഞാൻ സുരക്ഷിതമായി എത്തി',
    cancelJourney: 'യാത്ര നിർത്തുക / റദ്ദാക്കുക',
    manualSos: 'SOS — ഉടൻ അറിയിക്കുക',
  },
  womensHealth: {
    ...EN_EXTENDED.womensHealth,
    title: 'സ്ത്രീകളുടെ ആരോഗ്യ & ക്ഷേമ കേന്ദ്രം',
    tabs: {
      cycle: 'പീരിയഡ് & സൈക്കിൾ ട്രാക്കർ',
      pcos: 'PCOS / PCOD & ഹോർമോൺ ആരോഗ്യം',
      pregnancy: 'ഗർഭകാല & പ്രസവാനന്തര പിന്തുണ',
    },
  },
  akkaDidi: {
    ...EN_EXTENDED.akkaDidi,
    title: 'അക്ക / ദീദിയോട് ചോദിക്കുക',
  },
  beautyStudio: {
    ...EN_EXTENDED.beautyStudio,
    title: 'AI ബ്യൂട്ടി & പേഴ്സണൽ കെയർ സ്റ്റുഡിയോ',
  },
  independence: {
    ...EN_EXTENDED.independence,
    title: 'എന്റെ സ്വാതന്ത്ര്യ യാത്ര',
  },
  herReport: {
    ...EN_EXTENDED.herReport,
    tagline: 'നിങ്ങളുടെ ഡിജിറ്റൽ സുരക്ഷ. നിങ്ങളുടെ അവകാശങ്ങൾ. നിങ്ങളുടെ ശബ്ദം.',
    title: 'HERReport AI — സൈബർ സുരക്ഷാ സഹായി',
    getHelpNow: 'ഉടൻ സഹായം തേടുക (112 / 181 / 1930)',
    quickExit: 'വേഗത്തിൽ പുറത്തുപോകുക',
  },
  voicePage: {
    ...EN_EXTENDED.voicePage,
    title: 'AI സഹായി വോയ്‌സ് അസിസ്റ്റന്റ്',
    tapToSpeak: 'സംസാരിക്കാൻ മൈക്ക് ടാപ്പ് ചെയ്യുക',
  },
  settingsPage: {
    ...EN_EXTENDED.settingsPage,
    title: 'സെറ്റിംഗ്സ്, ഭാഷ & അനുമതികൾ',
  },
  moneySurvival: {
    ...EN_EXTENDED.moneySurvival,
    title: 'എമർജൻസി മണി സർവൈവൽ സിമുലേറ്റർ',
  },
  roleModelMatcher: {
    ...EN_EXTENDED.roleModelMatcher,
    title: '“എന്നെപ്പോലുള്ള” റോൾ-മോഡൽ മാച്ചർ',
  },
};

const KN_EXTENDED: ExtendedTextBundle = {
  ...EN_EXTENDED,
  unifiedNav: {
    ...EN_EXTENDED.unifiedNav,
    allModulesBtn: 'ಎಲ್ಲಾ 16 ವಿಭಾಗಗಳು',
    groups: {
      core: 'ಮುಖ್ಯ ಬೆಂಬಲ ಮತ್ತು ಶಿಕ್ಷಣ',
      safety_health: 'ಸುರಕ್ಷತೆ, ಆರೋಗ್ಯ ಮತ್ತು ಹಕ್ಕುಗಳು',
      empowerment: 'ವೈಯಕ್ತಿಕ ಬೆಳವಣಿಗೆ ಮತ್ತು ಸ್ವಾವಲಂಬನೆ',
      tools: 'ಮನಸ್ಥಿತಿ, ಧ್ವನಿ ಮತ್ತು ಸೆಟ್ಟಿಂಗ್ಸ್',
    },
    home: 'ಮುಖಪುಟ',
    aiAssistant: 'AI ಸಂಗಾತಿ',
    academicAssistance: 'ಶೈಕ್ಷಣಿಕ ನೆರವು',
    careerGuidance: 'ವೃತ್ತಿ ಮಾರ್ಗದರ್ಶನ',
    womensSafety: 'ಮಹಿಳಾ ಸುರಕ್ಷತೆ',
    safeJourney: 'ಸೇಫ್ ಜರ್ನಿ ಸಂಗಾತಿ',
    womensHealth: 'ಮಹಿಳಾ ಆರೋಗ್ಯ',
    akkaDidi: 'ಅಕ್ಕ / ದೀದಿ ಬಳಿ ಕೇಳಿ',
    beautyStudio: 'AI ಬ್ಯೂಟಿ ಸ್ಟುಡಿಯೋ',
    independenceJourney: 'ನನ್ನ ಸ್ವಾವಲಂಬನೆ ಪಯಣ',
    moneySurvival: 'ತುರ್ತು ಹಣಕಾಸು ಬದುಕುಳಿಯುವಿಕೆ ಸಿಮ್ಯುಲೇಟರ್',
    roleModelMatcher: 'ನನ್ನಂತಹ ರೋಲ್-ಮಾಡೆಲ್‌ಗಳು',
    herreportAi: 'HERReport AI',
    moodWellbeing: 'ಮನಸ್ಥಿತಿ ಮತ್ತು ಆರೋಗ್ಯ',
    voiceAssistant: 'ಧ್ವನಿ ಸಹಾಯಕ',
    settingsLanguage: 'ಸೆಟ್ಟಿಂಗ್ಸ್ ಮತ್ತು ಭಾಷೆ',
    openPlanner: 'ಓಪನ್‌ಪ್ಲಾನರ್',
    studentHub: 'ಸ್ಟೂಡೆಂಟ್ ಹಬ್',
    verifiedDirectory: 'ದೃಢೀಕೃತ ಸಹಾಯವಾಣಿಗಳು',
    savedVault: 'ಉಳಿಸಿದವುಗಳು',
    demoExperience: 'ಡೆಮೊ ಅನುಭವ',
    trustManifesto: 'ನಂಬಿಕೆ ಮತ್ತು ಗೌಪ್ಯತೆ',
    adminConsole: 'ನಿರ್ವಹಣೆ',
  },
  breadcrumbs: {
    ...EN_EXTENDED.breadcrumbs,
    back: 'ಹಿಂದೆ',
    home: 'ಮುಖಪುಟ',
    unsavedTitle: 'ಉಳಿಸದ ಬದಲಾವಣೆಗಳಿವೆ',
    unsavedBody: 'ಈ ಪುಟದಲ್ಲಿ ಉಳಿಸದ ಮಾಹಿತಿ ಇದೆ. ಇಲ್ಲೇ ಇರಬೇಕೆ ಅಥವಾ ಹೊರಡಬೇಕೆ?',
    stayAndSave: 'ಇಲ್ಲಿಯೇ ಇರಿ',
    leaveAnyway: 'ಹೊರಡಿ',
    activeJourneyBadge: 'ಸೇಫ್ ಜರ್ನಿ ಸಕ್ರಿಯವಾಗಿದೆ',
  },
  authExtra: {
    ...EN_EXTENDED.authExtra,
    orEmail: 'ಅಥವಾ ಇಮೇಲ್ ಬಳಸಿ',
    signInTab: 'ಸೈನ್ ಇನ್',
    registerTab: 'ನೋಂದಣಿ',
    recoveryTab: 'ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಸಿ',
    showPassword: 'ಪಾಸ್‌ವರ್ಡ್ ತೋರಿಸಿ',
    hidePassword: 'ಪಾಸ್‌ವರ್ಡ್ ಮರೆಮಾಡಿ',
    confirmPasswordPlaceholder: 'ಪಾಸ್‌ವರ್ಡ್ ದೃಢೀಕರಿಸಿ',
  },
  permissions: {
    ...EN_EXTENDED.permissions,
    micTitle: 'ಮೈಕ್ರೊಫೋನ್ ಅನುಮತಿ ವಿವರಣೆ',
    locTitle: 'ಸ್ಥಳದ ಅನುಮತಿ ವಿವರಣೆ',
    camTitle: 'ಕ್ಯಾಮೆರಾ ಮತ್ತು ಫೋಟೋ ಗೌಪ್ಯತೆ',
    allowAndContinue: 'ಅರ್ಥವಾಯಿತು — ಮುಂದುವರಿಸಿ',
    cancel: 'ಈಗ ಬೇಡ',
  },
  safeJourney: {
    ...EN_EXTENDED.safeJourney,
    title: 'ಸೇಫ್ ಜರ್ನಿ ಸಂಗಾತಿ',
    startLocation: 'ಪ್ರಾರಂಭದ ಸ್ಥಳ',
    destination: 'ಗಮ್ಯಸ್ಥಾನ',
    useGps: 'ಪ್ರಸ್ತುತ GPS ಬಳಸಿ',
    startTimer: 'ಸುರಕ್ಷತಾ ಟೈಮರ್ ಪ್ರಾರಂಭಿಸಿ',
    reachedSafely: 'ನಾನು ಸುರಕ್ಷಿತವಾಗಿ ತಲುಪಿದ್ದೇನೆ',
    cancelJourney: 'ಪ್ರಯಾಣ ನಿಲ್ಲಿಸಿ / ರದ್ದುಮಾಡಿ',
    manualSos: 'SOS — ಈಗಲೇ ಎಚ್ಚರಿಸಿ',
  },
  womensHealth: {
    ...EN_EXTENDED.womensHealth,
    title: 'ಮಹಿಳಾ ಆರೋಗ್ಯ ಮತ್ತು ಕ್ಷೇಮ ಕೇಂದ್ರ',
    tabs: {
      cycle: 'ಪಿರಿಯಡ್ ಮತ್ತು ಸೈಕಲ್ ಟ್ರ್ಯಾಕರ್',
      pcos: 'PCOS / PCOD ಮತ್ತು ಹಾರ್ಮೋನ್ ಆರೋಗ್ಯ',
      pregnancy: 'ಗರ್ಭಧಾರಣೆ ಮತ್ತು ಪ್ರಸವೋತ್ತರ ಬೆಂಬಲ',
    },
  },
  akkaDidi: {
    ...EN_EXTENDED.akkaDidi,
    title: 'ಅಕ್ಕ / ದೀದಿ ಬಳಿ ಕೇಳಿ',
  },
  beautyStudio: {
    ...EN_EXTENDED.beautyStudio,
    title: 'AI ಬ್ಯೂಟಿ ಮತ್ತು ವೈಯಕ್ತಿಕ ಆರೈಕೆ ಸ್ಟುಡಿಯೋ',
  },
  independence: {
    ...EN_EXTENDED.independence,
    title: 'ನನ್ನ ಸ್ವಾವಲಂಬನೆ ಪಯಣ',
  },
  herReport: {
    ...EN_EXTENDED.herReport,
    tagline: 'ನಿಮ್ಮ ಡಿಜಿಟಲ್ ಸುರಕ್ಷತೆ. ನಿಮ್ಮ ಹಕ್ಕುಗಳು. ನಿಮ್ಮ ಧ್ವನಿ.',
    title: 'HERReport AI — ಸೈಬರ್ ಕಿರುಕುಳ ಸಹಾಯ ಕೇಂದ್ರ',
    getHelpNow: 'ಈಗಲೇ ಸಹಾಯ ಪಡೆಯಿರಿ (112 / 181 / 1930)',
    quickExit: 'ತ್ವರಿತ ನಿರ್ಗಮನ',
  },
  voicePage: {
    ...EN_EXTENDED.voicePage,
    title: 'AI ಸಹಾಯಿ ಧ್ವನಿ ಸಹಾಯಕ',
    tapToSpeak: 'ಮಾತನಾಡಲು ಮೈಕ್ ಒತ್ತಿರಿ',
  },
  settingsPage: {
    ...EN_EXTENDED.settingsPage,
    title: 'ಸೆಟ್ಟಿಂಗ್ಸ್, ಭಾಷೆ ಮತ್ತು ಅನುಮತಿಗಳು',
  },
  moneySurvival: {
    ...EN_EXTENDED.moneySurvival,
    title: 'ತುರ್ತು ಹಣಕಾಸು ಬದುಕುಳಿಯುವಿಕೆ ಸಿಮ್ಯುಲೇಟರ್',
  },
  roleModelMatcher: {
    ...EN_EXTENDED.roleModelMatcher,
    title: '“ನನ್ನಂತಹ” ರೋಲ್-ಮಾಡೆಲ್ ಮ್ಯಾಚರ್',
  },
};

export const EXTENDED_TRANSLATIONS: Record<Language, ExtendedTextBundle> = {
  en: EN_EXTENDED,
  ta: TA_EXTENDED,
  hi: HI_EXTENDED,
  te: TE_EXTENDED,
  ml: ML_EXTENDED,
  kn: KN_EXTENDED,
};

export function getExtText(lang: Language): ExtendedTextBundle {
  return EXTENDED_TRANSLATIONS[lang] || EN_EXTENDED;
}

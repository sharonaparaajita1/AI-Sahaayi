import { Language } from '../i18n/translations';

export type PageId =
  | 'home'
  | 'ai-assistant'
  | 'academic-assistance'
  | 'career-guidance'
  | 'womens-safety'
  | 'safe-journey'
  | 'womens-health'
  | 'akka-didi'
  | 'beauty-studio'
  | 'independence-journey'
  | 'money-survival'
  | 'role-model-matcher'
  | 'herreport-ai'
  | 'mood-wellbeing'
  | 'voice-assistant'
  | 'settings-language'
  | 'interactive-planner'
  | 'student-hub'
  | 'modules-and-student-hub'
  | 'verified-resources'
  | 'saved-items'
  | 'demo-scenarios'
  | 'admin-and-trust'
  | 'admin-dashboard';

export type CategoryKey =
  | 'academics'
  | 'career'
  | 'wellbeing'
  | 'safety'
  | 'financial'
  | 'leadership';

export type AiModelId = 'gemini-4-hydrogen' | 'gemini-3.1-flash-lite';

export interface UnifiedNavItem {
  id: PageId;
  group: 'core' | 'safety_health' | 'empowerment' | 'tools';
  icon: string;
  navKey:
    | 'home'
    | 'aiAssistant'
    | 'academicAssistance'
    | 'careerGuidance'
    | 'womensSafety'
    | 'safeJourney'
    | 'womensHealth'
    | 'akkaDidi'
    | 'beautyStudio'
    | 'independenceJourney'
    | 'moneySurvival'
    | 'roleModelMatcher'
    | 'herreportAi'
    | 'moodWellbeing'
    | 'voiceAssistant'
    | 'settingsLanguage';
}

export const UNIFIED_NAV_ITEMS: UnifiedNavItem[] = [
  { id: 'home', group: 'core', icon: 'home', navKey: 'home' },
  { id: 'ai-assistant', group: 'core', icon: 'auto_awesome', navKey: 'aiAssistant' },
  { id: 'academic-assistance', group: 'core', icon: 'school', navKey: 'academicAssistance' },
  { id: 'career-guidance', group: 'core', icon: 'rocket_launch', navKey: 'careerGuidance' },
  { id: 'role-model-matcher', group: 'core', icon: 'diversity_3', navKey: 'roleModelMatcher' },
  { id: 'womens-safety', group: 'safety_health', icon: 'shield', navKey: 'womensSafety' },
  { id: 'safe-journey', group: 'safety_health', icon: 'navigation', navKey: 'safeJourney' },
  { id: 'herreport-ai', group: 'safety_health', icon: 'gavel', navKey: 'herreportAi' },
  { id: 'womens-health', group: 'safety_health', icon: 'favorite', navKey: 'womensHealth' },
  { id: 'akka-didi', group: 'empowerment', icon: 'diversity_1', navKey: 'akkaDidi' },
  { id: 'beauty-studio', group: 'empowerment', icon: 'face_retouching_natural', navKey: 'beautyStudio' },
  { id: 'independence-journey', group: 'empowerment', icon: 'home_work', navKey: 'independenceJourney' },
  { id: 'money-survival', group: 'empowerment', icon: 'savings', navKey: 'moneySurvival' },
  { id: 'mood-wellbeing', group: 'tools', icon: 'mindfulness', navKey: 'moodWellbeing' },
  { id: 'voice-assistant', group: 'tools', icon: 'mic', navKey: 'voiceAssistant' },
  { id: 'settings-language', group: 'tools', icon: 'tune', navKey: 'settingsLanguage' },
];

export interface TrustedContact {
  id: string;
  name: string;
  phone: string;
  email?: string;
  relationship: string;
}

export interface SafeJourneyAlertState {
  active: boolean;
  journeyId: string;
  origin: string;
  destination: string;
  travelMode: 'bus' | 'auto' | 'cab' | 'walking' | 'other';
  expectedMinutes: number;
  startedAt: string;
  deadlineAt: number;
  secondsLeft: number;
  status: 'active' | 'overdue' | 'sos' | 'completed' | 'cancelled';
  shareConsent: boolean;
  selectedContactIds: string[];
  coords?: { lat: number; lng: number; accuracy: number; capturedAt: string } | null;
}

export interface PlannerTask {
  id: string;
  title: string;
  description?: string;
  category: string;
  priority: 'Urgent & Important' | 'Important & Scheduled' | 'Quick Win' | 'Routine';
  dueDate?: string;
  dueTime?: string;
  recurring?: 'none' | 'daily' | 'weekly' | 'monthly';
  completed: boolean;
  source?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PlannerGoal {
  id: string;
  title: string;
  category: string;
  targetDate?: string;
  progress: number;
  createdAt: string;
  updatedAt: string;
}

export interface FocusSession {
  id: string;
  mode: string;
  durationSeconds: number;
  label: string;
  completedAt: string;
}

export interface SavedItem {
  id: string;
  title: string;
  category: string;
  itemType: 'ai_response' | 'roadmap' | 'study_plan' | 'resource' | 'breathing_preset' | 'note';
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface VerifiedResource {
  id: string;
  name: string;
  nameTa?: string;
  category:
    | 'Emergency & Crisis'
    | 'Women Support'
    | 'Cyber Safety'
    | 'Mental Wellbeing'
    | 'Student Support'
    | 'Legal & Govt'
    | 'Grants & Startups';
  contact: string;
  actionType: 'tel' | 'url' | 'desk';
  website?: string;
  email?: string;
  whatsapp?: string;
  hours: string;
  location: string;
  description: string;
  verifiedBy: string;
  lastVerified: string;
}

export interface SupportModuleSpec {
  id: CategoryKey;
  code: string;
  title: string;
  icon: string;
  accentBg: string;
  problemsAddressed: string;
  subfeatures: string[];
  starterPrompts: string[];
  guides: {
    title: string;
    duration: string;
    steps: string[];
  }[];
}

export interface DemoScenarioSpec {
  id: string;
  domain: 'demo_career' | 'demo_academic' | 'demo_harassment' | 'demo_stress' | 'demo_placement';
  number: string;
  title: string;
  persona: string;
  summary: string;
  initialPrompt: string;
  capabilities: string[];
  categoryKey: CategoryKey;
}

export const BRAND_LOGO_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrA__mEaeB_I8wyBFGBTJfQ43ITFjet6ashS3U1FNsoAPEvdi7Vd-sIkiS2mEKsnnrMydMFAZik_Ti0T-zPCgXMQaz0AUWYvzF5xlnz3M4FCEPvihoJLNycW8kQ-WyRy1YXpw4a3h9LLwxd-J7tUlJSjSkcCbO7kUmXlLzWkP8NPgUrm01dob_CJFtpRq-JcM6oVeMiMXzYI-1aJYN7T9KZT0TV9ITFfH02wL6a5ZkUJ';

export const DEFAULT_VERIFIED_RESOURCES: VerifiedResource[] = [
  {
    id: 'res-women-helpline',
    name: 'Women Helpline (All India)',
    nameTa: 'தேசிய பெண்கள் உதவி எண்',
    category: 'Women Support',
    contact: '181',
    actionType: 'tel',
    website: 'https://wcd.nic.in',
    hours: '24×7 Toll-Free',
    location: 'Pan-India (including Tamil Nadu)',
    description:
      '24-hour toll-free telecom service providing immediate crisis support, shelter referral, and legal aid connection for women in distress.',
    verifiedBy: 'Ministry of Women & Child Development, Govt. of India',
    lastVerified: '2026-11-01',
  },
  {
    id: 'res-emergency-112',
    name: 'Emergency Response Support System (ERSS)',
    nameTa: 'தேசிய அவசர உதவி எண் (112)',
    category: 'Emergency & Crisis',
    contact: '112',
    actionType: 'tel',
    website: 'https://112.gov.in',
    hours: '24×7 Immediate Dispatch',
    location: 'Pan-India',
    description: 'Single national emergency number connecting police, fire, medical, and women safety dispatch.',
    verifiedBy: 'Ministry of Home Affairs, Govt. of India',
    lastVerified: '2026-11-01',
  },
  {
    id: 'res-cyber-1930',
    name: 'National Cyber Crime Helpline',
    nameTa: 'தேசிய சைபர் குற்ற உதவி எண்',
    category: 'Cyber Safety',
    contact: '1930',
    actionType: 'tel',
    website: 'https://cybercrime.gov.in',
    hours: '24×7 Rapid Reporting',
    location: 'Pan-India',
    description:
      'Report financial cyber fraud, online harassment, impersonation, deepfakes, or blackmail immediately.',
    verifiedBy: 'Indian Cyber Crime Coordination Centre (I4C)',
    lastVerified: '2026-11-01',
  },
  {
    id: 'res-ncrp-portal',
    name: 'National Cyber Crime Reporting Portal',
    nameTa: 'தேசிய சைபர் புகார் இணையதளம்',
    category: 'Cyber Safety',
    contact: 'https://cybercrime.gov.in',
    actionType: 'url',
    website: 'https://cybercrime.gov.in',
    hours: 'Online 24×7 (Anonymous Women/Child Option)',
    location: 'Pan-India',
    description:
      'Official Government of India portal to lodge complaints regarding cyberbullying, stalking, fake profiles, and non-consensual content.',
    verifiedBy: 'Ministry of Home Affairs, Govt. of India',
    lastVerified: '2026-11-01',
  },
  {
    id: 'res-tele-manas',
    name: 'Tele-MANAS Mental Health Helpline',
    nameTa: 'டெலி-மானஸ் மனநல ஆலோசனை எண்',
    category: 'Mental Wellbeing',
    contact: '14416',
    actionType: 'tel',
    website: 'https://telemanas.mohfw.gov.in',
    hours: '24×7 Free & Multilingual',
    location: 'Pan-India (Tamil, Hindi, English & Regional Languages)',
    description:
      'Free, confidential tele-mental health support staffed by trained counsellors and clinical professionals.',
    verifiedBy: 'Ministry of Health & Family Welfare, Govt. of India',
    lastVerified: '2026-11-01',
  },
  {
    id: 'res-women-police-1091',
    name: 'Women Police Helpline',
    nameTa: 'மகளிர் காவல் உதவி எண்',
    category: 'Emergency & Crisis',
    contact: '1091',
    actionType: 'tel',
    hours: '24×7 Toll-Free',
    location: 'State Police Networks across India',
    description: 'Dedicated police helpline for women experiencing stalking, harassment, or personal safety threats.',
    verifiedBy: 'State Police Departments',
    lastVerified: '2026-11-01',
  },
  {
    id: 'res-ncw-helpline',
    name: 'National Commission for Women (NCW) 24×7 Helpline',
    category: 'Women Support',
    contact: '7827170170',
    actionType: 'tel',
    website: 'https://ncwapps.nic.in',
    hours: '24×7 Support',
    location: 'Pan-India',
    description:
      'Official NCW helpline providing complaint registration, legal guidance, and police coordination for women facing violence or harassment.',
    verifiedBy: 'National Commission for Women (ncw.nic.in)',
    lastVerified: '2026-11-01',
  },
  {
    id: 'res-nalsa-legal',
    name: 'NALSA Free Legal Aid Helpline',
    category: 'Legal & Govt',
    contact: '15100',
    actionType: 'tel',
    website: 'https://nalsa.gov.in',
    hours: 'Mon–Sat Office Hours & Emergency Legal Aid',
    location: 'Pan-India',
    description:
      'National Legal Services Authority providing free legal advice and representation to women, students, and eligible citizens.',
    verifiedBy: 'National Legal Services Authority, India',
    lastVerified: '2026-11-01',
  },
  {
    id: 'res-nsp-scholarships',
    name: 'National Scholarship Portal (NSP)',
    category: 'Student Support',
    contact: 'https://scholarships.gov.in',
    actionType: 'url',
    website: 'https://scholarships.gov.in',
    hours: 'Online Portal 24×7',
    location: 'Pan-India',
    description: 'Official central portal for merit, minority, AICTE Pragati (for women), and state student scholarships.',
    verifiedBy: 'Govt. of India',
    lastVerified: '2026-11-01',
  },
  {
    id: 'res-startuptn',
    name: 'StartupTN Women Entrepreneurship Cell (TANSEED)',
    category: 'Grants & Startups',
    contact: 'https://startuptn.in',
    actionType: 'url',
    website: 'https://startuptn.in',
    hours: 'Mon–Fri, 10:00 AM – 6:00 PM',
    location: 'Tamil Nadu',
    description: 'Seed grants, incubation mentorship, and dedicated programs supporting women founders in Tamil Nadu.',
    verifiedBy: 'StartupTN, Govt. of Tamil Nadu',
    lastVerified: '2026-11-01',
  },
  {
    id: 'res-ethiraj-icc',
    name: 'Campus Grievance & Internal Complaints Cell (ICC)',
    category: 'Student Support',
    contact: 'Campus Admin & Student Support Wing',
    actionType: 'desk',
    hours: 'Mon–Sat, 9:00 AM – 4:30 PM',
    location: 'College Campus',
    description: 'Confidential institutional desk for academic grievances, campus dignity, and internal safety support.',
    verifiedBy: 'Institutional Student Welfare Framework',
    lastVerified: '2026-11-01',
  },
];

export const SUPPORT_MODULES: SupportModuleSpec[] = [
  {
    id: 'academics',
    code: 'Category A',
    title: 'Academic Assistance',
    icon: 'school',
    accentBg: 'bg-primary-fixed text-on-primary-fixed',
    problemsAddressed:
      'Subject confusion, exam overload, scattered study notes, tight assignment deadlines, and lack of structured revision timetables.',
    subfeatures: [
      'Subject-wise doubt clarification & AI explanations',
      'Step-by-step problem solving',
      'Notes generation & topic summarization',
      'Exam prep & revision timetables',
      'Assignment structure & academic goal tracking',
    ],
    starterPrompts: [
      'Explain Bayes Theorem step-by-step with a simple real-world example.',
      'Summarize the key points of Porter’s Five Forces for quick exam revision.',
      'Build a 10-day revision timetable for 4 upcoming semester subjects.',
    ],
    guides: [
      {
        title: '2×2 Priority Study Matrix & Active Recall',
        duration: '15 min setup',
        steps: [
          'Rank upcoming subjects by internal marks weightage and days remaining.',
          'Break chapters into 45-minute deep focus blocks followed by 10-minute recall tests.',
          'Review weak topics every 48 hours using spaced repetition.',
        ],
      },
      {
        title: 'Assignment & Research Outline Workflow',
        duration: '25 min sprint',
        steps: [
          'Define a single clear thesis or problem question.',
          'List 3–5 peer-reviewed sources or textbook chapters before drafting.',
          'Build bullet-point headings first, then expand each section cleanly.',
        ],
      },
    ],
  },
  {
    id: 'career',
    code: 'Category B',
    title: 'Career Guidance & Placement',
    icon: 'rocket_launch',
    accentBg: 'bg-secondary-fixed text-on-secondary-fixed',
    problemsAddressed:
      'Unclear career paths, ATS resume rejections, interview anxiety, skill gaps, and unorganized internship or placement applications.',
    subfeatures: [
      'AI Career & Placement Blueprint (10-part roadmap)',
      'Career aptitude questionnaire & skill-gap analysis',
      'ATS-friendly resume builder & cover letter generator',
      'Mock Technical & HR interviews with AI feedback',
      'Job application tracker & LinkedIn optimization',
    ],
    starterPrompts: [
      'Conduct a 5-question HR mock interview for a fresh graduate analyst role.',
      'Review my resume bullet points for ATS impact and measurable metrics.',
      'Compare Data Analytics vs Product Management career paths for a 2nd-year student.',
    ],
    guides: [
      {
        title: 'ATS Resume Impact Bullet Formula',
        duration: '20 min audit',
        steps: [
          'Use Action Verb + Specific Project/Task + Quantified Result in every bullet.',
          'Mirror exact technical and soft-skill keywords from target job descriptions.',
          'Export clean single-column PDF without nested tables or decorative graphics.',
        ],
      },
    ],
  },
  {
    id: 'wellbeing',
    code: 'Category C',
    title: 'Emotional Wellbeing',
    icon: 'mindfulness',
    accentBg: 'bg-tertiary-fixed text-on-tertiary-fixed',
    problemsAddressed:
      'Academic burnout, imposter syndrome, sleeplessness before exams, emotional overwhelm, and difficulty building steady self-care routines.',
    subfeatures: [
      'Daily mood check-ins & private reflection journal',
      'Guided visual breathing studio (Box, 4-7-8, Relax, Custom)',
      'Self-care planner & confidence exercises',
      'Supportive non-clinical AI conversations',
      'Direct escalation to Tele-MANAS (14416) when needed',
    ],
    starterPrompts: [
      'I feel completely overwhelmed by family expectations and exam pressure right now.',
      'Suggest a gentle 15-minute evening unwind routine to improve sleep before exams.',
      'Help me reframe self-doubt before my presentation tomorrow.',
    ],
    guides: [
      {
        title: '5-4-3-2-1 Grounding + Guided Breathing Reset',
        duration: '4 min reset',
        steps: [
          'Complete 4 cycles of 4-4-4-4 Box Breathing in the Breathing Studio.',
          'Name 5 objects you see, 4 textures you feel, and 3 sounds around you.',
          'Pick one small 15-minute step instead of carrying the whole week at once.',
        ],
      },
    ],
  },
  {
    id: 'safety',
    code: 'Category D',
    title: 'Digital Safety & Cyber Awareness',
    icon: 'shield',
    accentBg: 'bg-primary-fixed text-on-primary-fixed',
    problemsAddressed:
      'Online harassment, cyberbullying, fake impersonation accounts, phishing scams, online blackmail, and uncertainty about legal cyber reporting.',
    subfeatures: [
      'Interactive social privacy & 2FA security audit',
      'Evidence preservation protocol for cyberbullying & blackmail',
      'Scam & phishing detection checklists',
      'Step-by-step 1930 & cybercrime.gov.in reporting guide',
      'Immediate human helpline & emergency dial access (112 / 181 / 1930)',
    ],
    starterPrompts: [
      'Someone is threatening me on WhatsApp/Instagram. What steps should I take immediately?',
      'How do I lock down Instagram, WhatsApp, and Gmail against account hijacking?',
      'How can I verify whether a job offer or scholarship SMS is a financial scam?',
    ],
    guides: [
      {
        title: 'Immediate Evidence Preservation & Reporting Protocol',
        duration: 'Urgent checklist',
        steps: [
          'Do NOT delete messages or engage with threats; capture full-screen screenshots showing URLs, phone numbers, and timestamps.',
          'Change passwords, enable Authenticator 2FA, and restrict account privacy immediately.',
          'Call 1930 (Cyber Helpline) or file at cybercrime.gov.in (anonymous reporting available for women) and call 181 if feeling unsafe.',
        ],
      },
    ],
  },
  {
    id: 'financial',
    code: 'Category E',
    title: 'Financial Awareness',
    icon: 'payments',
    accentBg: 'bg-secondary-fixed text-on-secondary-fixed',
    problemsAddressed:
      'Managing tight monthly student allowances, unexpected fees, missed scholarship deadlines, and exposure to fake loan or job-fee scams.',
    subfeatures: [
      'Interactive monthly student budget & expense planner',
      '50/30/20 savings goal calculator',
      'Verified scholarship & education grant awareness',
      'Financial scam red-flag checker',
    ],
    starterPrompts: [
      'Help me plan a monthly ₹6,000 hostel/student budget with ₹800 emergency savings.',
      'What are red flags of fake internship fee scams or instant loan apps?',
      'Which official government portals list scholarships for women college students?',
    ],
    guides: [
      {
        title: 'Student Monthly Zero-Stress Budget Rule',
        duration: '15 min setup',
        steps: [
          'Separate fixed essentials (hostel, transit, course fees) from variable wants.',
          'Set aside 10–15% first into an emergency savings buffer before discretionary spending.',
          'Never pay upfront registration fees for unverified job or internship offers.',
        ],
      },
    ],
  },
  {
    id: 'leadership',
    code: 'Category F',
    title: 'Personal Development',
    icon: 'military_tech',
    accentBg: 'bg-tertiary-fixed text-on-tertiary-fixed',
    problemsAddressed:
      'Stage fright, hesitant communication in group discussions, weak habit consistency, and difficulty setting clear personal boundaries.',
    subfeatures: [
      'Assertive communication & public speaking drills',
      'Leadership & decision-making frameworks',
      'Daily habit tracker & consistency streaks',
      'Personal growth plan builder',
    ],
    starterPrompts: [
      'Give me 3 assertive yet respectful phrases to set boundaries in group projects.',
      'How can I speak confidently during a competitive campus group discussion?',
      'Build a 21-day confidence and communication habit plan.',
    ],
    guides: [
      {
        title: 'Confident Communication PREP Framework',
        duration: '10 min practice',
        steps: [
          'Point: State your main idea in one clear opening sentence.',
          'Reason & Example: Support it with one concrete fact or real experience.',
          'Point Restated: Close cleanly without apologizing for taking space.',
        ],
      },
    ],
  },
];

export const DEMO_SCENARIOS: DemoScenarioSpec[] = [
  {
    id: 'demo-1-career',
    domain: 'demo_career',
    number: 'Demo 01',
    title: 'Career Confusion — Entering the IT Industry',
    persona: '2nd-Year College Student • Seeking Clear Direction',
    summary:
      'An interactive career discovery coach that asks about your interests and strengths, compares IT roles, generates a skill roadmap, and sends a 30-day learning plan to OpenPlanner.',
    initialPrompt:
      'I am a second-year college student who wants to enter the IT industry, but I feel confused about which role fits me and how to start over the next 30 days.',
    capabilities: [
      'Asks clarifying questions on interests & skills',
      'Recommends tailored IT career tracks',
      'Generates 30-day learning tasks for OpenPlanner',
    ],
    categoryKey: 'career',
  },
  {
    id: 'demo-2-academic',
    domain: 'demo_academic',
    number: 'Demo 02',
    title: 'Academic Pressure — Multi-Exam Time Management',
    persona: 'Undergraduate / MBA Student • Approaching Exams',
    summary:
      'Analyzes your subjects and available daily study hours, builds a balanced revision timetable, schedules tasks into OpenPlanner, and pairs them with Pomodoro study sessions.',
    initialPrompt:
      'I have 4 tough semester exams starting in 10 days and I am panicking about time management. Can you help me build a realistic revision schedule?',
    capabilities: [
      'Tailors revision schedule to subjects & hours',
      'Adds prioritized exam tasks to OpenPlanner',
      'Recommends Pomodoro focus sprints',
    ],
    categoryKey: 'academics',
  },
  {
    id: 'demo-3-harassment',
    domain: 'demo_harassment',
    number: 'Demo 03',
    title: 'Online Harassment — Threatening Messages Safety Response',
    persona: 'Young Woman • Urgent Digital Safety Situation',
    summary:
      'Responds with immediate calm empathy, provides step-by-step safety & evidence preservation instructions, elevates official cybercrime reporting channels, and offers one-tap verified helpline calling.',
    initialPrompt:
      'I am receiving threatening messages and harassment from an unknown account online and feel scared. What should I do right now?',
    capabilities: [
      'Empathetic crisis-aware safety guidance',
      'Evidence preservation & account lockdown steps',
      'Direct Call Now access to 1930, 181, and 112',
    ],
    categoryKey: 'safety',
  },
  {
    id: 'demo-4-stress',
    domain: 'demo_stress',
    number: 'Demo 04',
    title: 'Emotional Stress — Academic & Personal Overwhelm',
    persona: 'Student • Experiencing Burnout & Anxiety',
    summary:
      'Offers warm emotional grounding, links directly to the Guided Breathing Studio, builds a gentle self-care recovery plan, and signposts Tele-MANAS (14416) human counselling when helpful.',
    initialPrompt:
      'I feel completely exhausted and anxious balancing academic deadlines and personal expectations at home. Everything feels too heavy today.',
    capabilities: [
      'Supportive non-judgmental grounding',
      'Direct launch into Guided Breathing Studio',
      'Self-care plan & Tele-MANAS 14416 support',
    ],
    categoryKey: 'wellbeing',
  },
  {
    id: 'demo-5-placement',
    domain: 'demo_placement',
    number: 'Demo 05',
    title: 'Placement Preparation — Skill Gaps & Mock Interview',
    persona: 'Final-Year Student • Campus Placements',
    summary:
      'Evaluates your current preparation, identifies missing skills, runs interactive technical & HR mock interview Q&A with feedback, and creates a structured preparation timetable.',
    initialPrompt:
      'I am a final-year student preparing for campus placements next month. Assess my readiness, ask me a mock interview question, and help build a prep plan.',
    capabilities: [
      'Assesses readiness & highlights skill gaps',
      'Conducts interactive mock interview with feedback',
      'Creates placement timetable in OpenPlanner',
    ],
    categoryKey: 'career',
  },
];

export const INITIAL_GUEST_TASKS: PlannerTask[] = [
  {
    id: 'guest-task-1',
    title: 'Prioritise upcoming semester internals with a 2×2 matrix',
    category: 'academics',
    priority: 'Urgent & Important',
    dueDate: new Date().toISOString().slice(0, 10),
    recurring: 'none',
    completed: false,
    source: 'OpenPlanner Starter',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'guest-task-2',
    title: 'Enable Authenticator 2FA on primary email and social profiles',
    category: 'safety',
    priority: 'Urgent & Important',
    dueDate: new Date().toISOString().slice(0, 10),
    recurring: 'none',
    completed: false,
    source: 'Digital Safety Audit',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const FAQ_ITEMS = [
  {
    id: 'faq-1',
    question: 'What is AI Sahaayi 2.0?',
    answer:
      'AI Sahaayi 2.0 is a multilingual AI support companion built for women, college students, and young professionals—bringing together context-aware AI assistance, career & placement roadmaps, OpenPlanner productivity tools, guided breathing, and verified helplines.',
  },
  {
    id: 'faq-2',
    question: 'Are my AI conversations automatically saved?',
    answer:
      'No. By design, conversations stay temporary in your active browser session. Nothing is saved permanently unless you explicitly click "Save Response" or "Save to Planner" while signed in.',
  },
  {
    id: 'faq-3',
    question: 'Which languages does AI Sahaayi 2.0 support?',
    answer:
      'The entire interface and AI assistant support English, Tamil (தமிழ்), Hindi (हिन्दी), Telugu (తెలుగు), Malayalam (മലയാളം), and Kannada (ಕನ್ನಡ), plus automatic detection for mixed-language queries.',
  },
  {
    id: 'faq-4',
    question: 'Can I use AI Sahaayi without creating an account?',
    answer:
      'Yes! You can explore as a Guest right away, or sign in with Google / Email to sync your Saved Items, OpenPlanner tasks, goals, and private mood check-ins securely across devices.',
  },
  {
    id: 'faq-5',
    question: 'How does AI Sahaayi handle emergencies or serious cyber threats?',
    answer:
      'AI Sahaayi is an informational support tool—not a medical, psychiatric, or legal service. When urgent distress or cyber threats are detected, it surfaces immediate safety steps and direct one-tap calling links to verified helplines: 112 (Emergency), 181 (Women Helpline), 1930 (Cyber Crime), and 14416 (Tele-MANAS).',
  },
];

export const TRUST_PRINCIPLES = [
  { number: '01', title: 'Privacy First', desc: 'Conversations remain temporary in session memory unless you explicitly choose to save them.' },
  { number: '02', title: 'User-Controlled Information', desc: 'View, edit, export, or permanently delete your saved items, tasks, and mood entries anytime.' },
  { number: '03', title: 'Transparent AI', desc: 'Clear disclosure that AI guidance can make mistakes and never replaces doctors, therapists, or lawyers.' },
  { number: '04', title: 'Responsible Recommendations', desc: 'Built-in crisis detection elevates human support lines instead of attempting clinical counseling.' },
  { number: '05', title: 'Verified Resources', desc: 'Helplines carry source attribution and verification dates; no unverified or fabricated numbers.' },
  { number: '06', title: 'Respectful Communication', desc: 'Stigma-free, empathetic tone designed to listen without judgment.' },
  { number: '07', title: 'Inclusive Accessibility', desc: 'Full 6-language interface and AI fluency plus voice input and spoken playback.' },
  { number: '08', title: 'Safe AI Interactions', desc: 'Server-side API key protection, rate limiting, and owner-only database security rules.' },
  { number: '09', title: 'No Misleading Claims', desc: 'Honest metrics and accurate descriptions—never inflated security or institutional claims.' },
  { number: '10', title: 'User Independence & Empowerment', desc: 'Designed to build clarity, practical skills, and self-confidence rather than dependency.' },
];

export function getLangLabel(lang: Language): string {
  switch (lang) {
    case 'ta':
      return 'தமிழ்';
    case 'hi':
      return 'हिन्दी';
    case 'te':
      return 'తెలుగు';
    case 'ml':
      return 'മലയാളം';
    case 'kn':
      return 'ಕನ್ನಡ';
    default:
      return 'English';
  }
}

"use client";

import Link from "next/link";
import { rankCareersFromServer } from "@/lib/career-results";
import { canSkipCareerDiscoveryQuestion, mergeCareerDiscoveryRecovery, readCareerDiscoveryDraft } from "@/lib/career-discovery-draft";
import { useEffect, useMemo, useRef, useState } from "react";

type Dimension = "creative" | "analytical" | "technical" | "people" | "business" | "practical" | "research" | "communication" | "leadership" | "design" | "helping" | "independent";
type Category = "technology" | "creative" | "business" | "healthcare" | "teaching" | "government" | "finance";
type AnswerOption = { label: string; points: Partial<Record<Category, number>>; reason: string };
type Question = { questionId: string; section: string; dimension: Dimension; prompt: string; options: AnswerOption[] };
type AssignedQuestion = { questionKey: string; section: string; dimension: Dimension; prompt: string; sequenceNumber: number };
type Career = { title: string; category: Category; description: string; jobs: string[]; courses: string[]; nextSteps: string[]; fitMode?: "primary" | "adjacent" };
type ServerCareerMatch = { category: string; score: number; fitMode?: "primary" | "adjacent" };
type LearnerGoal = "employment" | "entrepreneurship" | "freelancing" | "creator_digital_business" | "investing_trading_education" | "research_innovation" | "public_service" | "skilled_trade_services" | "social_impact" | "exploring";
const goalLabels: Record<LearnerGoal, string> = {
  employment: "Employment / job pathway",
  entrepreneurship: "Apna business / entrepreneurship",
  freelancing: "Freelancing / independent services",
  creator_digital_business: "Creator / digital business",
  investing_trading_education: "Investing / trading education",
  research_innovation: "Research / innovation",
  public_service: "Public service",
  skilled_trade_services: "Skilled trade / services",
  social_impact: "Social impact",
  exploring: "Exploring multiple directions",
};
const goalPathways: Record<LearnerGoal, string[]> = {
  employment: [],
  entrepreneurship: ["Customer problem discovery", "Business model and pricing", "Low-cost product/service validation", "First customers and repeatable delivery"],
  freelancing: ["Choose a clear independent service", "Build a proof-based portfolio", "Find and serve first clients", "Set sustainable pricing and delivery"],
  creator_digital_business: ["Choose a useful content niche", "Understand the audience", "Build original content and owned assets", "Test ethical digital products or services"],
  investing_trading_education: ["Financial literacy foundations", "Risk management and capital protection", "Understand regulated products and disclosures", "Practice research without trading signals"],
  research_innovation: ["Research methods and evidence review", "Define a real-world problem", "Design an experiment or prototype", "Share findings transparently"],
  public_service: ["Understand public systems and eligibility", "Build communication and civic knowledge", "Explore community or policy projects", "Check official role requirements"],
  skilled_trade_services: ["Practical competency assessment", "Recognised training or apprenticeship", "Safety and quality standards", "Supervised real-world practice"],
  social_impact: ["Understand community needs", "Design a measurable intervention", "Build partnerships", "Measure outcomes and improve"],
  exploring: ["Explore a few different fields", "Try a small practical project", "Compare the experience and prerequisites", "Choose a direction after evidence"],
};
const goalCategoryEligibility: Record<LearnerGoal, string[]> = {
  employment: ["technology", "creative", "business", "healthcare", "teaching", "government", "finance"],
  entrepreneurship: ["business", "technology", "creative", "finance"],
  freelancing: ["creative", "technology", "finance", "business"],
  creator_digital_business: ["creative", "business", "technology"],
  investing_trading_education: ["finance", "technology"],
  research_innovation: ["technology", "healthcare", "finance", "creative"],
  public_service: ["government", "teaching", "healthcare", "finance"],
  skilled_trade_services: [],
  social_impact: ["teaching", "healthcare", "government", "creative", "business"],
  exploring: ["technology", "creative", "business", "healthcare", "teaching", "government", "finance"],
};



const groups: { section: string; dimension: Dimension; prompts: string[] }[] = [
  { section: "Interests & Curiosity", dimension: "creative", prompts: [
    "I enjoy exploring new ideas even when there is no immediate reward.",
    "I often imagine different ways to improve an ordinary product or service.",
    "I like activities where I can make something original.",
    "I naturally notice stories, visuals, trends or experiences around me.",
    "I enjoy experimenting with different approaches rather than following one fixed method.",
    "I feel energized when I can turn an idea into something people can see or use.",
    "I regularly seek out topics that are unfamiliar to me.",
    "I like combining ideas from different fields to create something new.",
    "I would enjoy a career where the work changes and evolves over time.",
    "I prefer projects that leave room for personal expression."
  ]},
  { section: "Analytical Thinking", dimension: "analytical", prompts: [
    "I enjoy breaking a complicated problem into smaller parts.",
    "I like comparing options before making an important decision.",
    "I naturally look for patterns in information or events.",
    "I enjoy working with numbers, evidence or measurable results.",
    "I prefer understanding why something happens, not just memorizing the answer.",
    "I can stay focused while solving a challenging problem.",
    "I enjoy finding errors or inconsistencies in a plan.",
    "I like using facts to test whether an idea is likely to work.",
    "I am comfortable making decisions when I have incomplete information.",
    "I enjoy turning messy information into a clear conclusion."
  ]},
  { section: "Technology & Digital Comfort", dimension: "technical", prompts: [
    "I am curious about how apps, websites or digital systems work.",
    "I enjoy learning to use new technology and digital tools.",
    "I would like to understand how software is built.",
    "I enjoy fixing technical issues instead of avoiding them.",
    "I am interested in artificial intelligence and automation.",
    "I can spend time learning a technical skill through practice.",
    "I like understanding how different tools or systems connect.",
    "I would enjoy creating or improving a digital product.",
    "I am comfortable following detailed steps to configure a tool.",
    "I want technology to be an important part of my future work."
  ]},
  { section: "People & Collaboration", dimension: "people", prompts: [
    "I enjoy working with people who have different experiences from mine.",
    "I feel comfortable asking others what they need.",
    "I like helping a group move toward a shared goal.",
    "I can listen patiently when someone explains a problem.",
    "I enjoy building trust and long-term working relationships.",
    "I prefer some collaboration rather than working alone all day.",
    "I can adapt my approach to different kinds of people.",
    "I enjoy supporting teammates when they face a challenge.",
    "I would like a career with meaningful human interaction.",
    "I find it rewarding when my work makes another person's task easier."
  ]},
  { section: "Business & Entrepreneurship", dimension: "business", prompts: [
    "I notice problems that could become useful business opportunities.",
    "I am interested in how companies earn revenue and serve customers.",
    "I enjoy thinking about products people might pay for.",
    "I would like to learn how to validate an idea before investing in it.",
    "I am curious about marketing, sales and customer behaviour.",
    "I can accept that a business experiment may not work the first time.",
    "I enjoy planning how limited resources can be used effectively.",
    "I am interested in building something that can grow beyond my own time.",
    "I would enjoy taking responsibility for a project or small business.",
    "I want to understand how strategy turns into real-world results."
  ]},
  { section: "Practical & Hands-on Work", dimension: "practical", prompts: [
    "I learn best when I can practise instead of only reading or listening.",
    "I enjoy working with tools, equipment or physical materials.",
    "I like seeing a clear, tangible result at the end of a task.",
    "I can follow a process carefully while maintaining quality.",
    "I enjoy finding practical ways to make a workflow more efficient.",
    "I prefer learning through demonstrations and real examples.",
    "I am comfortable repeating a task until I can do it well.",
    "I like troubleshooting something that is not working properly.",
    "I value skills that can be demonstrated through a real project.",
    "I would enjoy a role that combines planning with hands-on execution."
  ]},
  { section: "Research & Learning", dimension: "research", prompts: [
    "I enjoy investigating a topic before forming an opinion.",
    "I like reading, watching or comparing reliable learning resources.",
    "I naturally ask follow-up questions when something is unclear.",
    "I enjoy learning deeply rather than collecting surface-level facts.",
    "I can stay curious about one subject for a long time.",
    "I like checking whether a source or claim is trustworthy.",
    "I enjoy documenting what I discover so others can understand it.",
    "I am comfortable learning independently from structured material.",
    "I like testing an explanation against examples.",
    "I want a career where continuous learning is part of the work."
  ]},
  { section: "Communication & Expression", dimension: "communication", prompts: [
    "I enjoy explaining an idea in simple language.",
    "I like writing, presenting or creating content for an audience.",
    "I can adjust how I communicate depending on who is listening.",
    "I enjoy persuading people through clear reasons and evidence.",
    "I feel motivated when I can share useful knowledge with others.",
    "I would like to improve my speaking and presentation skills.",
    "I can organize my thoughts before communicating something important.",
    "I enjoy creating messages that help people take action.",
    "I am interested in languages, storytelling or public communication.",
    "I can receive feedback on my communication and improve it."
  ]},
  { section: "Leadership & Responsibility", dimension: "leadership", prompts: [
    "I am comfortable taking ownership when a task needs direction.",
    "I can help a team decide what to do first.",
    "I enjoy coordinating people, tasks or deadlines.",
    "I can remain calm when a project faces pressure.",
    "I am willing to make a decision and accept responsibility for it.",
    "I like helping others understand a shared objective.",
    "I can give respectful feedback when work needs improvement.",
    "I enjoy setting goals and tracking progress.",
    "I would like to lead a project or team in the future.",
    "I can balance different priorities without losing sight of the outcome."
  ]},
  { section: "Design & User Experience", dimension: "design", prompts: [
    "I notice when a website, app or product feels confusing to use.",
    "I enjoy arranging information so it looks clear and attractive.",
    "I think about how a user feels while using a product.",
    "I like choosing layouts, colours, typography or visual styles.",
    "I enjoy improving an experience based on user feedback.",
    "I can balance appearance with ease of use.",
    "I am interested in graphics, interfaces or digital experiences.",
    "I like sketching or mapping how a product should work.",
    "I notice small details that affect the quality of a design.",
    "I would enjoy creating products that are both useful and intuitive."
  ]},
  { section: "Values & Helping Others", dimension: "helping", prompts: [
    "I want my work to make a positive difference to other people.",
    "I enjoy helping someone understand or overcome a challenge.",
    "I value fairness, trust and responsibility in a workplace.",
    "I can be patient with people who are learning something new.",
    "I am interested in education, wellbeing or community improvement.",
    "I prefer work that feels meaningful, not only financially rewarding.",
    "I enjoy sharing useful resources or guidance with others.",
    "I can respect perspectives that are different from my own.",
    "I want to build products or services that solve real problems.",
    "I feel satisfied when someone benefits from my contribution."
  ]},
  { section: "Goals & Future Expectations", dimension: "independent", prompts: [
    "I have a clear idea of what I want my working life to look like in five years.",
    "A stable income is an important part of my future career goal.",
    "I would like to build a career that can grow into a business or independent work.",
    "I am willing to study consistently for several months to reach a meaningful goal.",
    "I want a career with opportunities to work internationally or remotely.",
    "I care about having enough time for family and personal responsibilities.",
    "I prefer a career path with clear milestones and measurable progress.",
    "I am open to starting with an entry-level role while building advanced skills.",
    "I want my future work to offer room for personal growth and autonomy.",
    "I am willing to adapt my career plan as I discover new strengths and opportunities."
  ]}
];

const categoryOptions: AnswerOption[] = [
  { label: "Mujhe technology, AI aur digital tools ke saath naye solutions banana pasand hai.", points: { technology: 3, finance: 1 }, reason: "Technology aur digital problem-solving mein aapki ruchi dikhata hai." },
  { label: "Mujhe creative ideas, design aur naye concepts par kaam karna pasand hai.", points: { creative: 3, business: 1 }, reason: "Creative thinking aur design-oriented kaam ki taraf rujhan dikhata hai." },
  { label: "Mujhe logon ki madad, care aur unhe sikhana meaningful lagta hai.", points: { healthcare: 2, teaching: 2 }, reason: "People-focused, care aur learning roles ki taraf rujhan dikhata hai." },
  { label: "Mujhe planning, data, rules aur logical decisions lena pasand hai.", points: { government: 2, finance: 2 }, reason: "Structured analysis, governance aur finance-oriented kaam ki taraf rujhan dikhata hai." },
  { label: "Mujhe business ideas, customers aur growth ke baare mein sochna pasand hai.", points: { business: 3, creative: 1 }, reason: "Entrepreneurship, market understanding aur business growth ki taraf rujhan dikhata hai." },
  { label: "Mujhe science, health aur real-life problems ko samajhna pasand hai.", points: { healthcare: 3, technology: 1 }, reason: "Science, health aur evidence-based problem solving ki taraf rujhan dikhata hai." },
  { label: "Mujhe numbers, research aur financial decisions samajhna pasand hai.", points: { finance: 3, government: 1 }, reason: "Finance, analytics aur research-based decisions ki taraf rujhan dikhata hai." }
];

const questions: Question[] = groups.flatMap((group, groupIndex) => group.prompts.map((prompt, index) => {
  const seed = questionsSeed(group.section, prompt, index);
  const options = [0, 1, 2, 3].map((offset) => categoryOptions[(seed + offset) % categoryOptions.length]);
  const questionNumber = groups.slice(0, groupIndex).reduce((sum, item) => sum + item.prompts.length, 0) + index + 1;
  const questionId = `Q${String(questionNumber).padStart(3, "0")}`;
  return { questionId, section: group.section, dimension: group.dimension, prompt, options };
}));
function questionsSeed(section: string, prompt: string, index: number) {
  return (section.length + prompt.length + index * 3) % categoryOptions.length;
}

const careers: Career[] = [
  { title: "Technology & AI", category: "technology", description: "AI, software, automation aur digital systems ke through real problems solve karne wale career explore karein.", jobs: ["AI Specialist", "Software Developer", "Cybersecurity Analyst", "Cloud Engineer"], courses: ["AI Foundations", "Programming & Web Development", "Data and Cloud Basics"], nextSteps: ["Digital aur computer fundamentals strong karein.", "Ek beginner-friendly coding ya AI course complete karein.", "Ek chhota practical project bana kar portfolio mein rakhein."] },
  { title: "Creative & Design", category: "creative", description: "Visual communication, product experience aur original ideas ko useful design mein badalne wale roles.", jobs: ["UI/UX Designer", "Graphic Designer", "Product Designer", "Content Creator"], courses: ["Graphic Design", "UI/UX Design", "Visual Storytelling"], nextSteps: ["Design basics aur visual principles seekhein.", "3 sample designs ya case studies banayein.", "Feedback lekar portfolio improve karein."] },
  { title: "Business & Entrepreneurship", category: "business", description: "Customer problems samajhna, business opportunities pehchanna aur products ya services grow karna.", jobs: ["Entrepreneur", "Business Analyst", "Marketing Strategist", "Business Development Executive"], courses: ["Entrepreneurship", "Digital Marketing", "Product Management"], nextSteps: ["Ek real customer problem identify karein.", "Market aur customer research karein.", "Small low-cost experiment se idea validate karein."] },
  { title: "Healthcare & Science", category: "healthcare", description: "Health, life sciences aur scientific problem-solving se judi study aur career directions.", jobs: ["Healthcare Professional", "Lab Technician", "Research Assistant", "Public Health Worker"], courses: ["Biology Foundations", "Health Sciences", "Research Methods"], nextSteps: ["Apni education eligibility aur required subjects check karein.", "Recognised healthcare/science pathways compare karein.", "Field ke qualified professionals se career reality samjhein."] },
  { title: "Teaching & Social Service", category: "teaching", description: "Logon ko sikhana, guide karna aur communities ke learning ya wellbeing outcomes improve karna.", jobs: ["Teacher", "Learning Facilitator", "Trainer", "Community Program Associate"], courses: ["Communication Skills", "Instructional Design", "Education Foundations"], nextSteps: ["Communication aur subject knowledge improve karein.", "Kisi topic ko kisi learner ko samjha kar practice karein.", "Teaching ya social-work ki recognised qualifications research karein."] },
  { title: "Government & Law", category: "government", description: "Public service, law, policy, governance aur structured decision-making se judi directions.", jobs: ["Civil Services Aspirant", "Legal Assistant", "Policy Researcher", "Compliance Associate"], courses: ["Civics & Constitution", "Legal Studies Foundations", "Public Administration"], nextSteps: ["Target role ki official eligibility aur exam pattern dekhein.", "Reading, reasoning aur writing ki daily practice karein.", "Official syllabus ke hisaab se realistic study plan banayein."] },
  { title: "Finance & Analytics", category: "finance", description: "Numbers, financial systems, data aur evidence ke basis par organisations ko decisions lene mein madad karna.", jobs: ["Financial Analyst", "Accountant", "Data Analyst", "Risk Analyst"], courses: ["Financial Literacy", "Excel & Data Analytics", "Accounting Foundations"], nextSteps: ["Maths, spreadsheets aur data basics practise karein.", "Ek sample budget ya data analysis project banayein.", "Role ke hisaab se recognised certifications aur qualifications compare karein."] }
];

const STORAGE_KEY = "mission-sky-career-discovery-v2";
const MIN_ANSWERS = 20;
const LEGACY_MIN_ANSWERS = 80;
const DEFAULT_QUESTION_IDS = [
  "Q001","Q004","Q008","Q011","Q014","Q018","Q021","Q024","Q028",
  "Q031","Q034","Q038","Q041","Q044","Q048","Q051","Q054","Q058",
  "Q061","Q064","Q068","Q071","Q074","Q078","Q081","Q084","Q088",
  "Q091","Q094","Q098","Q101","Q104","Q108","Q111","Q114"
];

export default function CareerDiscoveryPage() {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [skipped, setSkipped] = useState<number[]>([]);
  const [questionOrder, setQuestionOrder] = useState<string[]>([]);
  const [questionContent, setQuestionContent] = useState<Record<string, { section: string; prompt: string }>>({});
  const orderedQuestions = useMemo(() => {
    const byId = new Map(questions.map((question) => [question.questionId, question]));
    const selectedIds = questionOrder.length ? questionOrder : DEFAULT_QUESTION_IDS;
    const ordered = selectedIds.map((questionId) => {
      const question = byId.get(questionId);
      const content = questionContent[questionId];
      return question ? { ...question, ...(content || {}) } : null;
    }).filter((question): question is Question => question !== null);
    return ordered.length === 35 || ordered.length === 120
      ? ordered
      : DEFAULT_QUESTION_IDS.map((id) => byId.get(id)!).filter(Boolean);
  }, [questionOrder, questionContent]);
  const [index, setIndex] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [saved, setSaved] = useState(false);
  const [language, setLanguage] = useState("hinglish");
  const [persistenceMode, setPersistenceMode] = useState<"loading" | "account" | "device">("loading");
  const [remoteAssessmentId, setRemoteAssessmentId] = useState<string | null>(null);
  const [isRestoring, setIsRestoring] = useState(true);
  const [syncError, setSyncError] = useState("");
  const [serverMatches, setServerMatches] = useState<ServerCareerMatch[] | null>(null);
  const [learnerGoal, setLearnerGoal] = useState<LearnerGoal>("exploring");
  const [consentStatus, setConsentStatus] = useState<"loading" | "required" | "accepted" | "sign-in" | "error">("loading");
  const [consentChecked, setConsentChecked] = useState(false);
  const [consentSaving, setConsentSaving] = useState(false);
  const [consentError, setConsentError] = useState("");
  const [consentVersions, setConsentVersions] = useState<{ termsVersion: string; privacyNoticeVersion: string; acknowledgementVersion: string } | null>(null);
  const saveQueue = useRef<Promise<void>>(Promise.resolve());
  const remoteSaveFailed = useRef(false);
  const consentStatusRef = useRef(consentStatus);

  useEffect(() => { consentStatusRef.current = consentStatus; }, [consentStatus]);

  useEffect(() => {
    let cancelled = false;
    function restoreLocal() {
      try {
        const draft = readCareerDiscoveryDraft(localStorage.getItem(STORAGE_KEY), questions.length);
        if (draft && !cancelled) {
          setAnswers(draft.answers);
          setSkipped(draft.skipped);
          setIndex(draft.index);
          setSaved(true);
        }
      } catch { /* Ignore unavailable local storage. */ }
    }
    async function restoreAccountProgress() {
      try {
        const consentResponse = await fetch("/api/v1/career-discovery/consent", { credentials: "same-origin", cache: "no-store" });
        if (consentResponse.status === 401) {
          if (!cancelled) setConsentStatus("sign-in");
          return;
        }
        if (!consentResponse.ok) throw new Error("Unable to verify assessment consent.");
        const consentPayload = await consentResponse.json();
        if (consentPayload?.versions) setConsentVersions(consentPayload.versions);
        if (consentPayload?.accepted !== true) {
          if (!cancelled) setConsentStatus("required");
          return;
        }
        if (!cancelled) setConsentStatus("accepted");
        const contextResponse = await fetch("/api/v1/learning/context", { credentials: "same-origin", cache: "no-store" });
        if (contextResponse.ok) {
          const contextPayload = await contextResponse.json();
          const savedGoal = contextPayload?.context?.primaryGoal;
          if (savedGoal && Object.prototype.hasOwnProperty.call(goalLabels, savedGoal) && !cancelled) setLearnerGoal(savedGoal);
        }
        let response = await fetch("/api/v1/career-discovery/assessments/current", { credentials: "same-origin", cache: "no-store" });
        if (response.status === 401) {
          restoreLocal();
          if (!cancelled) setPersistenceMode("device");
          return;
        }
        if (response.status === 503 || response.status === 502) {
          restoreLocal();
          if (!cancelled) {
            setPersistenceMode("device");
            setSyncError("Account sync is not configured yet. Your progress is saved on this device.");
          }
          return;
        }
        if (!response.ok) throw new Error("Unable to load your saved assessment.");
        let payload = await response.json();
        if (!payload.assessment) {
          const created = await fetch("/api/v1/career-discovery/assessments", {
            method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: "{}",
          });
          if (!created.ok) throw new Error("Unable to start an account assessment.");
          response = await fetch("/api/v1/career-discovery/assessments/current", { credentials: "same-origin", cache: "no-store" });
          if (!response.ok) throw new Error("Unable to load the new assessment.");
          payload = await response.json();
        }
        let assessment = payload.assessment as { id?: string; status?: string; result?: { matches?: ServerCareerMatch[]; primaryGoal?: LearnerGoal } | null } | null;
        if (!assessment?.id || !Array.isArray(payload.answers)) throw new Error("The saved assessment response was invalid.");
        if (assessment.status === "draft" && (!Array.isArray(payload.questions) || ![35, 120].includes(payload.questions.length))) {
          const resumed = await fetch("/api/v1/career-discovery/assessments", {
            method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: "{}",
          });
          if (!resumed.ok) throw new Error("Unable to restore the assigned question snapshot.");
          response = await fetch("/api/v1/career-discovery/assessments/current", { credentials: "same-origin", cache: "no-store" });
          if (!response.ok) throw new Error("Unable to reload the assigned assessment questions.");
          payload = await response.json();
          assessment = payload.assessment;
          if (!assessment?.id || !Array.isArray(payload.answers)) throw new Error("The restored assessment response was invalid.");
        }
        const assignments = Array.isArray(payload.questions) ? payload.questions as AssignedQuestion[] : [];
        const assignedIds = assignments.length
          ? assignments.map((question) => question.questionKey)
          : assessment.status === "submitted" ? questions.map((question) => question.questionId) : [];
        if (![35, 120].includes(assignedIds.length) ||
            new Set(assignedIds).size !== questions.length ||
            assignedIds.some((questionId) => !/^Q(?:00[1-9]|0[1-9][0-9]|1[01][0-9]|120)$/.test(questionId))) {
          throw new Error("The server assessment question snapshot was incomplete or invalid.");
        }
        const questionOverrides = Object.fromEntries(assignments.map((question) => [
          question.questionKey, { section: question.section, prompt: question.prompt },
        ]));
        const localDraft = assessment.status === "draft"
          ? readCareerDiscoveryDraft(localStorage.getItem(STORAGE_KEY), questions.length)
          : null;
        const recovered = mergeCareerDiscoveryRecovery(
          payload.answers as Array<{ questionId?: string; answer?: { optionIndex?: number } | null; isSkipped?: boolean }>,
          localDraft,
          questions.length,
        );
        if (assessment.status === "draft" && recovered.localOnly.length) {
          for (const item of recovered.localOnly) {
            const questionId = `Q${String(item.questionIndex + 1).padStart(3, "0")}`;
            const response = await fetch(`/api/v1/career-discovery/assessments/${assessment.id}/answers/${questionId}`, {
              method: "PUT",
              credentials: "same-origin",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(item.optionIndex === null
                ? { isSkipped: true }
                : { answer: { optionIndex: item.optionIndex }, isSkipped: false }),
            });
            if (!response.ok) throw new Error("A local answer could not be recovered to the account.");
          }
        }
        const nextAnswers = recovered.answers;
        const nextSkipped = recovered.skipped;
        const firstOpen = assignedIds.findIndex((questionId) => {
          const questionIndex = Number(questionId.slice(1)) - 1;
          return nextAnswers[questionIndex] === undefined && !nextSkipped.includes(questionIndex);
        });
        if (!cancelled) {
          setRemoteAssessmentId(assessment.id);
          setQuestionOrder(assignedIds);
          setQuestionContent(questionOverrides);
          setAnswers(nextAnswers);
          setSkipped(nextSkipped);
          setIndex(firstOpen < 0 ? assignedIds.length - 1 : firstOpen);
          setPersistenceMode("account");
          setSaved(true);
          setSyncError("");
          remoteSaveFailed.current = false;
          if (assessment.status === "draft") {
            try { localStorage.removeItem(STORAGE_KEY); } catch { /* Account progress remains on the server. */ }
          }
          if (Array.isArray(assessment.result?.matches)) setServerMatches(assessment.result.matches);
          if (assessment.result?.primaryGoal && Object.prototype.hasOwnProperty.call(goalLabels, assessment.result.primaryGoal)) setLearnerGoal(assessment.result.primaryGoal);
          if (assessment.status === "submitted") setShowResults(true);
        }
      } catch (error) {
        if (!cancelled && consentStatusRef.current !== "accepted") {
          setConsentStatus("error");
          setConsentError(error instanceof Error ? error.message : "Unable to verify consent.");
          return;
        }
        restoreLocal();
        if (!cancelled) {
          setPersistenceMode("device");
          setSyncError("Could not sync your account progress. Continuing with this device's saved progress.");
        }
      } finally {
        if (!cancelled) setIsRestoring(false);
      }
    }
    void restoreAccountProgress();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let frame = 0;
    try {
      const stored = localStorage.getItem("mission-sky-career-language");
      if (stored) frame = window.requestAnimationFrame(() => setLanguage(stored));
    } catch { /* Ignore unavailable storage. */ }
    return () => { if (frame) window.cancelAnimationFrame(frame); };
  }, []);

  function changeLanguage(value: string) { setLanguage(value); try { localStorage.setItem("mission-sky-career-language", value); } catch { /* Ignore unavailable storage. */ } }

  const languages = [{ code: "hinglish", label: "Hinglish", native: "Hinglish" }, { code: "hi", label: "Hindi", native: "हिन्दी" }, { code: "en", label: "English", native: "English" }, { code: "bn", label: "Bengali", native: "বাংলা" }, { code: "te", label: "Telugu", native: "తెలుగు" }, { code: "mr", label: "Marathi", native: "मराठी" }, { code: "ta", label: "Tamil", native: "தமிழ்" }, { code: "ur", label: "Urdu", native: "اردو" }, { code: "gu", label: "Gujarati", native: "ગુજરાતી" }, { code: "kn", label: "Kannada", native: "ಕನ್ನಡ" }, { code: "ml", label: "Malayalam", native: "മലയാളം" }, { code: "pa", label: "Punjabi", native: "ਪੰਜਾਬੀ" }];

  const answeredCount = Object.keys(answers).length;
  const skipCount = skipped.length;
  const minimumAnswers = orderedQuestions.length > 40 ? LEGACY_MIN_ANSWERS : MIN_ANSWERS;
  const maximumSkips = orderedQuestions.length - minimumAnswers;
  const current = orderedQuestions[index];
  const progress = Math.round(((answeredCount + skipCount) / orderedQuestions.length) * 100);

  const scores = useMemo(() => {
    const totals: Record<Category, number> = { technology: 0, creative: 0, business: 0, healthcare: 0, teaching: 0, government: 0, finance: 0 };
    for (const [rawIndex, optionIndex] of Object.entries(answers)) {
      const question = questions[Number(rawIndex)];
      const option = question?.options[optionIndex];
      if (!option) continue;
      for (const [category, points] of Object.entries(option.points)) totals[category as Category] += points ?? 0;
    }
    return totals;
  }, [answers]);

  const recommendations = useMemo(() => {
    const total = Object.values(scores).reduce((sum, score) => sum + score, 0);
    const eligible = new Set(goalCategoryEligibility[learnerGoal]);
    return careers.filter((career) => eligible.has(career.category))
      .map((career) => ({ ...career, score: total ? Math.round((scores[career.category] / total) * 100) : 0 }))
      .sort((a, b) => b.score - a.score);
  }, [scores, learnerGoal]);

  function persist(nextAnswers = answers, nextSkipped = skipped, nextIndex = index) {
    if (persistenceMode === "account") {
      setSaved(true);
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ answers: nextAnswers, skipped: nextSkipped, index: nextIndex }));
      setSaved(true);
    } catch { setSaved(false); }
  }

  function enqueueRemoteSave(questionIndex: number, optionIndex: number | null) {
    if (persistenceMode !== "account" || !remoteAssessmentId) return;
    const questionId = `Q${String(questionIndex + 1).padStart(3, "0")}`;
    const payload = optionIndex === null ? { isSkipped: true } : { answer: { optionIndex }, isSkipped: false };
    const task = saveQueue.current.then(async () => {
      const response = await fetch(`/api/v1/career-discovery/assessments/${remoteAssessmentId}/answers/${questionId}`, {
        method: "PUT", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Answer could not be synced.");
    });
    saveQueue.current = task.catch(() => {
      remoteSaveFailed.current = true;
      setSyncError("One or more answers could not be synced. Please retry before submitting.");
    });
  }

  function choose(optionIndex: number) {
    const questionIndex = Number(current.questionId.slice(1)) - 1;
    const nextAnswers = { ...answers, [questionIndex]: optionIndex };
    const nextSkipped = skipped.filter((item) => item !== questionIndex);
    setAnswers(nextAnswers);
    setSkipped(nextSkipped);
    const nextIndex = Math.min(index + 1, orderedQuestions.length - 1);
    setIndex(nextIndex);
    persist(nextAnswers, nextSkipped, nextIndex);
    enqueueRemoteSave(questionIndex, optionIndex);
  }

  function skip() {
    const questionIndex = Number(current.questionId.slice(1)) - 1;
    if (!canSkipCareerDiscoveryQuestion(questionIndex, questions.length, skipCount, maximumSkips, skipped.includes(questionIndex))) return;
    const nextAnswers = { ...answers };
    delete nextAnswers[questionIndex];
    const nextSkipped = [...skipped, questionIndex];
    setAnswers(nextAnswers);
    setSkipped(nextSkipped);
    const nextIndex = Math.min(index + 1, orderedQuestions.length - 1);
    setIndex(nextIndex);
    persist(nextAnswers, nextSkipped, nextIndex);
    enqueueRemoteSave(questionIndex, null);
  }

  function previous() {
    if (index === 0) return;
    setIndex(index - 1);
  }

  async function finish() {
    if (answeredCount < minimumAnswers || (answeredCount + skipCount) !== orderedQuestions.length) return;
    persist();
    if (persistenceMode === "account" && remoteAssessmentId) {
      await saveQueue.current;
      if (remoteSaveFailed.current) return;
      const response = await fetch(`/api/v1/career-discovery/assessments/${remoteAssessmentId}/submit`, {
        method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: "{}",
      });
      if (!response.ok) {
        setSyncError("Your assessment could not be submitted to your account. Please retry.");
        return;
      }
      const submittedPayload = await response.json().catch(() => null);
      const matches = submittedPayload?.assessment?.result?.matches;
      if (Array.isArray(matches)) setServerMatches(matches);
      const submittedGoal = submittedPayload?.assessment?.result?.primaryGoal;
      if (submittedGoal && Object.prototype.hasOwnProperty.call(goalLabels, submittedGoal)) setLearnerGoal(submittedGoal);
      else setSyncError("The server saved your assessment, but its result is not available yet. Showing the local estimate for now.");
    }
    setShowResults(true);
  }

  async function reset() {
    setAnswers({});
    setSkipped([]);
    setIndex(0);
    setShowResults(false);
    setSaved(false);
    setSyncError("");
    setServerMatches(null);
    remoteSaveFailed.current = false;
    saveQueue.current = Promise.resolve();
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* Ignore storage restrictions. */ }
    if (persistenceMode === "account") {
      const response = await fetch("/api/v1/career-discovery/assessments", {
        method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: "{}",
      });
      const payload = await response.json().catch(() => null);
      if (response.ok && payload?.assessment?.id) setRemoteAssessmentId(payload.assessment.id);
      else setSyncError("A new account assessment could not be started. Please try again.");
    }
  }


  async function acceptAssessmentConsent() {
    if (!consentChecked || !consentVersions || consentSaving) return;
    setConsentSaving(true);
    setConsentError("");
    try {
      const response = await fetch("/api/v1/career-discovery/consent", {
        method: "POST", credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...consentVersions, accepted: true, locale: language === "hi" ? "hi" : "en" }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok || payload?.accepted !== true) throw new Error(payload?.error || "Consent could not be saved. Please try again.");
      window.location.reload();
    } catch (error) {
      setConsentError(error instanceof Error ? error.message : "Consent could not be saved.");
    } finally {
      setConsentSaving(false);
    }
  }

  if (consentStatus !== "accepted") {
    const isLoading = consentStatus === "loading" || isRestoring;
    return <main className="min-h-screen bg-[radial-gradient(ellipse_at_top,_#dceaff_0%,_#f7f9fd_42%,_#f3f6fb_100%)] px-4 py-8 text-slate-900 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="text-sm font-black text-slate-900">← Mission Agni</Link>
        <section className="mt-6 rounded-[28px] border border-white bg-white p-6 shadow-xl shadow-blue-100/60 sm:p-9">
          <p className="text-xs font-extrabold tracking-[.16em] text-blue-700">CAREER DISCOVERY · BEFORE YOU BEGIN</p>
          <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Pehle jaankari aur privacy samjhein</h1>
          <p className="mt-3 text-sm leading-7 text-slate-600">Assessment shuru karne se pehle Mission Agni ke Terms & Conditions aur Privacy Notice ko review karke apni marzi se acceptance dena zaroori hai.</p><p className="mt-3 text-xs text-slate-600">Assessment se pehle apna goal aur learning situation batana optional hai. <Link href="/career-discovery/context" className="font-bold text-blue-700 underline">Learner context set karein →</Link></p>
          {isLoading && <p role="status" className="mt-6 rounded-xl bg-blue-50 p-4 text-sm text-blue-800">Aapki consent status check ho rahi hai…</p>}
          {consentStatus === "sign-in" && <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5">
            <p className="text-sm font-bold text-amber-950">Assessment ke liye account sign-in zaroori hai.</p>
            <p className="mt-2 text-sm text-amber-900">Aapki acceptance securely account ke saath record hogi. Sign in karke is page par wapas aayein.</p>
            <div className="mt-4 flex gap-3"><Link href="/sign-in?next=%2Fcareer-discovery" className="rounded-full bg-blue-700 px-5 py-3 text-xs font-bold text-white">Sign in</Link><Link href="/sign-up?next=%2Fcareer-discovery" className="rounded-full border border-amber-300 px-5 py-3 text-xs font-bold text-amber-950">Create account</Link></div>
          </div>}
          {consentStatus === "required" && <div className="mt-6 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <Link href="/legal/assessment-terms" target="_blank" className="rounded-2xl border border-slate-200 p-4 hover:border-blue-400"><span className="block text-sm font-extrabold">Terms & Conditions</span><span className="mt-1 block text-xs text-slate-500">Assessment ka purpose, limits aur learner responsibilities padhein.</span><span className="mt-3 block text-xs font-bold text-blue-700">Terms kholein ↗</span></Link>
              <Link href="/legal/assessment-privacy" target="_blank" className="rounded-2xl border border-slate-200 p-4 hover:border-blue-400"><span className="block text-sm font-extrabold">Privacy Notice</span><span className="mt-1 block text-xs text-slate-500">Assessment data ka use, access aur retention samjhein.</span><span className="mt-3 block text-xs font-bold text-blue-700">Privacy notice kholein ↗</span></Link>
            </div>
            <label className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4 text-sm leading-6 text-slate-800">
              <input type="checkbox" checked={consentChecked} onChange={(event) => setConsentChecked(event.target.checked)} className="mt-1 h-4 w-4 accent-blue-700" />
              <span>Main confirm karta/karti hoon ki maine Terms & Conditions aur Privacy Notice review kiye hain, unhe samjha hai, aur Career Discovery assessment ke liye in versions ko accept karta/karti hoon.</span>
            </label>
            <p className="text-xs leading-5 text-slate-500">Acceptance optional context ya kisi unrelated permission ko include nahi karti. Aap optional sawalon ko skip kar sakte hain. Recommendations aapke diye gaye answers par depend karengi aur kisi outcome ki guarantee nahi deti.</p>
            {consentError && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-xs text-rose-800">{consentError}</p>}
            <button onClick={acceptAssessmentConsent} disabled={!consentChecked || consentSaving || !consentVersions} className="w-full rounded-full bg-blue-700 px-5 py-3.5 text-sm font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-40">{consentSaving ? "Acceptance save ho rahi hai…" : "Accept karke assessment shuru karein"}</button>
          </div>}
          {consentStatus === "error" && <div role="alert" className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">{consentError || "Consent service abhi available nahi hai. Assessment questions unlock nahi kiye gaye."}</div>}
        </section>
      </div>
    </main>;
  }

  if (showResults) {
    const serverRanked = serverMatches ? rankCareersFromServer(careers, serverMatches) : [];
    const ranked = serverMatches !== null ? serverRanked : recommendations.slice(0, 3);
    return <main className="min-h-screen bg-[radial-gradient(ellipse_at_top,_#e0edff_0%,_#f7f9fd_42%,_#f4f6fb_100%)] px-4 py-7 text-slate-900 sm:px-8"><div className="mx-auto max-w-5xl">
      <Link href="/" className="text-sm font-bold text-blue-700">← Mission Agni</Link>
      <section className="mt-6 rounded-[28px] bg-[#071b34] p-7 text-white sm:p-10"><p className="text-xs font-bold tracking-[.18em] text-sky-300">CAREER DISCOVERY RESULT</p><h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">Aapke liye career directions</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">{serverRanked.length ? "Yeh matches aapke account par server-side calculate kiye gaye hain." : "Yeh local estimate aapke answers ke pattern par based hai."} Inhe explore karne ke liye starting point samjhein, final decision nahi.</p><div className="mt-6 flex flex-wrap gap-3 text-xs"><span className="rounded-full bg-white/10 px-4 py-2">Goal: {goalLabels[learnerGoal]}</span><span className="rounded-full bg-white/10 px-4 py-2">{answeredCount}/{orderedQuestions.length} answers diye</span><span className="rounded-full bg-white/10 px-4 py-2">{skipCount}/{maximumSkips} questions skip kiye</span></div></section>
      {ranked.length === 0 && <p className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-950">Is goal ke liye current assessment mein enough specialised evidence nahi hai. Mission Agni unrelated job suggestions dene ke bajay practical-skill assessment aur verified pathways ko next step banayega.</p>}\n      <div className="mt-8 grid gap-4">{ranked.map((career, i) => <article key={career.category} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-xs font-bold text-blue-700">MATCH {i + 1}</p><h2 className="mt-1 text-xl font-extrabold">{career.title}</h2>{career.fitMode && <span className="mt-2 inline-flex rounded-full bg-sky-50 px-2.5 py-1 text-[10px] font-bold text-sky-800">{career.fitMode === "primary" ? "Primary goal fit" : "Adjacent option"}</span>}</div><span className="rounded-full bg-blue-50 px-3 py-1.5 text-sm font-extrabold text-blue-800">{career.score}%</span></div><div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-blue-600 to-fuchsia-500" style={{ width: career.score + "%" }} /></div><p className="mt-4 text-sm leading-6 text-slate-600">{career.description}</p>{learnerGoal === "employment" ? <><p className="mt-4 text-xs font-bold text-slate-800">Employment role examples</p><div className="mt-2 flex flex-wrap gap-2">{career.jobs.map((job) => <span key={job} className="rounded-full bg-slate-100 px-3 py-1.5 text-xs text-slate-700">{job}</span>)}</div></> : <><p className="mt-4 text-xs font-bold text-slate-800">Aapke goal ke liye pathway directions</p><div className="mt-2 flex flex-wrap gap-2">{goalPathways[learnerGoal].map((pathway) => <span key={pathway} className="rounded-full bg-slate-100 px-3 py-1.5 text-xs text-slate-700">{pathway}</span>)}</div></>}<p className="mt-5 text-xs font-bold text-slate-800">Suggested courses</p><div className="mt-2 flex flex-wrap gap-2">{career.courses.map((course) => <span key={course} className="rounded-full bg-blue-50 px-3 py-1.5 text-xs text-blue-800">{course}</span>)}</div>{i === 0 && <><p className="mt-5 text-xs font-bold text-slate-800">Aapke next steps</p><ol className="mt-2 list-inside list-decimal space-y-2 text-sm text-slate-600">{career.nextSteps.map((step) => <li key={step}>{step}</li>)}</ol></>}<Link href="/learning" className="mt-5 inline-flex rounded-full bg-blue-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-700">Related courses explore karein →</Link></article>)}</div>
      <details className="mt-6 rounded-2xl border border-slate-200 bg-white p-5"><summary className="cursor-pointer text-sm font-bold">Har jawab ka reason dekhein</summary><div className="mt-4 space-y-3">{orderedQuestions.map((question) => { const questionIndex = Number(question.questionId.slice(1)) - 1; const optionIndex = answers[questionIndex]; const option = typeof optionIndex === "number" ? question.options[optionIndex] : null; return <div key={question.questionId} className="border-b border-slate-100 pb-3 last:border-0"><p className="text-xs font-bold text-slate-800">{question.prompt}</p><p className="mt-1 text-xs text-slate-600">{option ? option.label : "Skipped"}</p><p className="mt-1 text-[11px] text-blue-700">{option ? option.reason : "Is sawal ka answer skip kiya gaya, isliye koi points add nahi hue."}</p></div>; })}</div></details>
      <p className="mt-6 rounded-xl bg-amber-50 p-4 text-xs leading-5 text-amber-900">Disclaimer: Yeh result educational guidance hai, final career decision, aptitude diagnosis ya guaranteed outcome nahi. Apni education eligibility, interests aur real-world options ko bhi zaroor check karein.</p>
      <div className="mt-6 flex flex-wrap gap-3"><span className="rounded-full bg-white/10 px-4 py-2 text-xs">{serverRanked.length ? "Account result" : "Device estimate"}</span><button onClick={reset} className="rounded-full bg-blue-600 px-5 py-3 text-xs font-bold text-white">Assessment dobara dein</button><Link href="/learning" className="rounded-full border border-slate-300 bg-white px-5 py-3 text-xs font-bold">Sabhi courses dekhein</Link></div>
    </div></main>;
  }

  const canFinish = answeredCount >= minimumAnswers && answeredCount + skipCount === orderedQuestions.length;
  const currentQuestionIndex = Number(current.questionId.slice(1)) - 1;
  const currentAnswer = answers[currentQuestionIndex];
  return <main className="min-h-screen bg-[radial-gradient(ellipse_at_top,_#dceaff_0%,_#f7f9fd_42%,_#f3f6fb_100%)] px-4 pb-12 pt-5 text-slate-900 sm:px-8 sm:pt-8"><div className="mx-auto max-w-4xl">
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/80 bg-white/80 px-4 py-3 shadow-sm shadow-slate-200/60 backdrop-blur-xl"><Link href="/" className="flex items-center gap-2 text-sm font-black tracking-tight text-slate-900"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-lg text-white shadow-md shadow-blue-200">✦</span> Mission Agni <span className="hidden text-xs font-medium text-slate-400 sm:inline">/ Career Discovery</span></Link><div className="flex items-center gap-2"><label htmlFor="career-language" className="text-xs font-semibold text-slate-500">Language</label><select id="career-language" value={language} onChange={(event) => changeLanguage(event.target.value)} className="max-w-[150px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100">{languages.map((item) => <option key={item.code} value={item.code}>{item.native} · {item.label}</option>)}</select><Link href="/career-discovery/context" className="hidden rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-800 sm:inline-flex">My learning context</Link><Link href="/learning" className="hidden rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white sm:inline-flex">Courses ↗</Link></div></div>
    <section className="relative mt-6 overflow-hidden rounded-[30px] border border-white/80 bg-white p-6 shadow-[0_24px_70px_-35px_rgba(30,64,175,.28)] sm:p-9"><div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-blue-100/80 blur-3xl"/><div className="pointer-events-none absolute -bottom-24 right-24 h-52 w-52 rounded-full bg-fuchsia-100/70 blur-3xl"/><div className="relative"><div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-[10px] font-extrabold tracking-[.16em] text-blue-700"><span className="h-1.5 w-1.5 rounded-full bg-blue-600"/> PERSONAL CAREER ASSESSMENT</div><h1 className="mt-5 max-w-2xl text-[2rem] font-black leading-[1.12] tracking-tight text-slate-950 sm:text-5xl">Apna future samjhein.<br/><span className="bg-gradient-to-r from-blue-700 via-indigo-600 to-fuchsia-600 bg-clip-text text-transparent">Sahi direction chunein.</span></h1><p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">Aapki pasand, skills, goals aur work style ko samajhne ke liye ek thoughtful 35 focused questions. Har jawab aapki career direction ko behtar samajhne mein madad karega.</p><div className="mt-7 grid grid-cols-3 gap-2 sm:max-w-xl sm:gap-3"><div className="rounded-2xl bg-slate-50 p-3 sm:p-4"><p className="text-xl font-black text-slate-900 sm:text-2xl">{orderedQuestions.length}</p><p className="mt-1 text-[10px] font-semibold leading-4 text-slate-500 sm:text-xs">Total sawal</p></div><div className="rounded-2xl bg-slate-50 p-3 sm:p-4"><p className="text-xl font-black text-slate-900 sm:text-2xl">{maximumSkips}</p><p className="mt-1 text-[10px] font-semibold leading-4 text-slate-500 sm:text-xs">Maximum skip</p></div><div className="rounded-2xl bg-slate-50 p-3 sm:p-4"><p className="text-xl font-black text-slate-900 sm:text-2xl">{minimumAnswers}+</p><p className="mt-1 text-[10px] font-semibold leading-4 text-slate-500 sm:text-xs">Minimum answers</p></div></div><div className="mt-6 flex flex-wrap items-center gap-2 text-[11px] text-slate-500"><span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1.5 font-bold text-emerald-700">✓ No right or wrong answer</span><span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-3 py-1.5 font-bold text-indigo-700">✦ Personalised career direction</span></div></div></section>
    <section className="mt-4 flex items-start gap-3 rounded-2xl border border-blue-100/80 bg-blue-50/80 p-4 text-xs leading-5 text-blue-950"><span className="mt-0.5 text-base">ⓘ</span><p><strong>Assessment kaise kaam karega:</strong> Total {orderedQuestions.length} sawal hain. Har sawal skip kar sakte hain; result ke liye kam se kam {minimumAnswers} answers zaroori hain. {persistenceMode === "account" ? "Progress aapke Mission Agni account mein save ho rahi hai." : "Progress isi device aur browser par save hogi."}</p></section>
    {syncError && <p role="alert" className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">{syncError}</p>}
    {isRestoring && <p role="status" className="mt-3 text-xs text-slate-500">Checking saved progress…</p>}
    <section className="mt-5 rounded-[26px] border border-white bg-white p-5 shadow-[0_20px_60px_-35px_rgba(15,23,42,.25)] sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-blue-700">{current.section}</p><h2 className="mt-1 text-lg font-black tracking-tight text-slate-950">Assessment progress</h2></div><div className="flex gap-2 text-[10px] font-bold"><span className="rounded-full bg-emerald-50 px-3 py-2 text-emerald-700">{answeredCount} answered</span><span className="rounded-full bg-amber-50 px-3 py-2 text-amber-700">{skipCount}/{maximumSkips} skipped</span></div></div>
      <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-blue-600 via-indigo-500 to-fuchsia-500 transition-all duration-500" style={{ width: progress + "%" }} /></div><p className="mt-2 text-right text-[10px] font-semibold text-slate-400">{progress}% journey complete</p>
      <p className="mt-7 max-w-3xl text-xl font-extrabold leading-8 tracking-tight text-slate-900 sm:text-[1.65rem] sm:leading-10">{current.prompt}</p><p className="mt-2 text-xs leading-5 text-slate-500">Jo option aapko sabse zyada represent karta hai, use chunein.</p>
      <div className="mt-6 grid gap-3">{current.options.map((option, optionIndex) => <button key={option.label} onClick={() => choose(optionIndex)} disabled={isRestoring} className={`group flex min-h-[68px] items-start gap-4 rounded-2xl border p-4 text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-100 ${currentAnswer === optionIndex ? "border-blue-500 bg-blue-50 ring-2 ring-blue-100 shadow-blue-100" : "border-slate-200/90 bg-white"}`}><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-sm font-extrabold text-slate-600 transition group-hover:bg-blue-100 group-hover:text-blue-700">{String.fromCharCode(65 + optionIndex)}</span><span className="pt-1 text-sm font-medium leading-6 text-slate-800">{option.label}</span></button>)}</div>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3"><button disabled={index === 0} onClick={previous} className="rounded-full border border-slate-300 px-5 py-2.5 text-xs font-bold disabled:opacity-40">← Pichla sawal</button><div className="flex flex-wrap gap-2"><button onClick={skip} disabled={isRestoring || !canSkipCareerDiscoveryQuestion(currentQuestionIndex, questions.length, skipCount, maximumSkips, skipped.includes(currentQuestionIndex))} className="rounded-full border border-slate-300 px-5 py-2.5 text-xs font-bold disabled:opacity-40">Skip karein ({maximumSkips - skipCount} baaki)</button><button onClick={() => persist()} disabled={isRestoring} className="rounded-full border border-blue-200 bg-blue-50 px-5 py-2.5 text-xs font-bold text-blue-800 disabled:opacity-40">Progress save karein</button>{index === orderedQuestions.length - 1 && <button onClick={finish} disabled={!canFinish} className="rounded-full bg-blue-600 px-5 py-2.5 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">Career result dekhein</button>}</div></div>
      {saved && <p className="mt-3 text-right text-[10px] text-emerald-700">{persistenceMode === "account" ? "Progress aapke account mein save hai." : "Progress is device par save hai."}</p>}
      {index === orderedQuestions.length - 1 && !canFinish && <p className="mt-3 text-right text-xs font-semibold text-amber-700">Result ke liye kam se kam {minimumAnswers} answers dein aur baaki sawal answer ya skip karein.</p>}
    </section>
    <p className="mt-5 text-center text-[11px] text-slate-500">Aapke answers ko score karne ke liye use kiya jayega. Skip kiye gaye sawal koi points nahi denge.</p>
  </div></main>;
}

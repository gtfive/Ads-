"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type Dimension = "creative" | "analytical" | "technical" | "people" | "business" | "practical" | "research" | "communication" | "leadership" | "design" | "helping" | "independent";
type Category = "technology" | "creative" | "business" | "healthcare" | "teaching" | "government" | "finance";
type AnswerOption = { label: string; points: Partial<Record<Category, number>>; reason: string };
type Question = { section: string; dimension: Dimension; prompt: string; options: AnswerOption[] };
type Career = { title: string; category: Category; description: string; jobs: string[]; courses: string[]; nextSteps: string[] };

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

const questions: Question[] = groups.flatMap((group) => group.prompts.map((prompt, index) => {
  const seed = questionsSeed(group.section, prompt, index);
  const options = [0, 1, 2, 3].map((offset) => categoryOptions[(seed + offset) % categoryOptions.length]);
  return { section: group.section, dimension: group.dimension, prompt, options };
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
const MIN_ANSWERS = 80;
const MAX_SKIPS = 40;

export default function CareerDiscoveryPage() {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [skipped, setSkipped] = useState<number[]>([]);
  const [index, setIndex] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { answers?: Record<number, number>; skipped?: number[]; index?: number };
        if (parsed.answers) setAnswers(parsed.answers);
        if (Array.isArray(parsed.skipped)) setSkipped(parsed.skipped);
        if (typeof parsed.index === "number") setIndex(Math.min(Math.max(parsed.index, 0), questions.length - 1));
        setSaved(true);
      }
    } catch { /* Ignore invalid local draft. */ }
  }, []);

  const answeredCount = Object.keys(answers).length;
  const skipCount = skipped.length;
  const current = questions[index];
  const progress = Math.round(((answeredCount + skipCount) / questions.length) * 100);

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
    return careers.map((career) => ({ ...career, score: total ? Math.round((scores[career.category] / total) * 100) : 0 }))
      .sort((a, b) => b.score - a.score);
  }, [scores]);

  function persist(nextAnswers = answers, nextSkipped = skipped, nextIndex = index) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ answers: nextAnswers, skipped: nextSkipped, index: nextIndex }));
      setSaved(true);
    } catch { setSaved(false); }
  }

  function choose(optionIndex: number) {
    const nextAnswers = { ...answers, [index]: optionIndex };
    const nextSkipped = skipped.filter((item) => item !== index);
    setAnswers(nextAnswers);
    setSkipped(nextSkipped);
    const nextIndex = Math.min(index + 1, questions.length - 1);
    setIndex(nextIndex);
    persist(nextAnswers, nextSkipped, nextIndex);
  }

  function skip() {
    if (skipped.includes(index) || skipCount >= MAX_SKIPS) return;
    const nextAnswers = { ...answers };
    delete nextAnswers[index];
    const nextSkipped = [...skipped, index];
    setAnswers(nextAnswers);
    setSkipped(nextSkipped);
    const nextIndex = Math.min(index + 1, questions.length - 1);
    setIndex(nextIndex);
    persist(nextAnswers, nextSkipped, nextIndex);
  }

  function previous() {
    if (index === 0) return;
    setIndex(index - 1);
  }

  function finish() {
    if (answeredCount < MIN_ANSWERS || (answeredCount + skipCount) < questions.length) return;
    persist();
    setShowResults(true);
  }

  function reset() {
    setAnswers({});
    setSkipped([]);
    setIndex(0);
    setShowResults(false);
    setSaved(false);
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* Ignore storage restrictions. */ }
  }

  if (showResults) {
    const ranked = recommendations.slice(0, 3);
    return <main className="min-h-screen bg-[#f3f7fd] px-4 py-8 text-slate-900 sm:px-8"><div className="mx-auto max-w-5xl">
      <Link href="/" className="text-sm font-bold text-blue-700">← Mission Sky</Link>
      <section className="mt-6 rounded-[28px] bg-[#071b34] p-7 text-white sm:p-10"><p className="text-xs font-bold tracking-[.18em] text-sky-300">CAREER DISCOVERY RESULT</p><h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">Aapke liye career directions</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">Yeh matches aapke diye gaye answers ke pattern par based hain. Inhe explore karne ke liye starting point samjhein, final decision nahi.</p><div className="mt-6 flex flex-wrap gap-3 text-xs"><span className="rounded-full bg-white/10 px-4 py-2">{answeredCount}/120 answers diye</span><span className="rounded-full bg-white/10 px-4 py-2">{skipCount}/40 questions skip kiye</span></div></section>
      <div className="mt-8 grid gap-4">{ranked.map((career, i) => <article key={career.category} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-xs font-bold text-blue-700">MATCH {i + 1}</p><h2 className="mt-1 text-xl font-extrabold">{career.title}</h2></div><span className="rounded-full bg-blue-50 px-3 py-1.5 text-sm font-extrabold text-blue-800">{career.score}%</span></div><div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-blue-600 to-fuchsia-500" style={{ width: career.score + "%" }} /></div><p className="mt-4 text-sm leading-6 text-slate-600">{career.description}</p><div className="mt-4 flex flex-wrap gap-2">{career.jobs.map((job) => <span key={job} className="rounded-full bg-slate-100 px-3 py-1.5 text-xs text-slate-700">{job}</span>)}</div><p className="mt-5 text-xs font-bold text-slate-800">Suggested courses</p><div className="mt-2 flex flex-wrap gap-2">{career.courses.map((course) => <span key={course} className="rounded-full bg-blue-50 px-3 py-1.5 text-xs text-blue-800">{course}</span>)}</div>{i === 0 && <><p className="mt-5 text-xs font-bold text-slate-800">Aapke next steps</p><ol className="mt-2 list-inside list-decimal space-y-2 text-sm text-slate-600">{career.nextSteps.map((step) => <li key={step}>{step}</li>)}</ol></>}<Link href="/learning" className="mt-5 inline-flex rounded-full bg-blue-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-700">Related courses explore karein →</Link></article>)}</div>
      <details className="mt-6 rounded-2xl border border-slate-200 bg-white p-5"><summary className="cursor-pointer text-sm font-bold">Har jawab ka reason dekhein</summary><div className="mt-4 space-y-3">{questions.map((question, qIndex) => { const optionIndex = answers[qIndex]; const option = typeof optionIndex === "number" ? question.options[optionIndex] : null; return <div key={qIndex} className="border-b border-slate-100 pb-3 last:border-0"><p className="text-xs font-bold text-slate-800">{qIndex + 1}. {question.prompt}</p><p className="mt-1 text-xs text-slate-600">{option ? option.label : "Skipped"}</p><p className="mt-1 text-[11px] text-blue-700">{option ? option.reason : "Is sawal ka answer skip kiya gaya, isliye koi points add nahi hue."}</p></div>; })}</div></details>
      <p className="mt-6 rounded-xl bg-amber-50 p-4 text-xs leading-5 text-amber-900">Disclaimer: Yeh result educational guidance hai, final career decision, aptitude diagnosis ya guaranteed outcome nahi. Apni education eligibility, interests aur real-world options ko bhi zaroor check karein.</p>
      <div className="mt-6 flex flex-wrap gap-3"><button onClick={reset} className="rounded-full bg-blue-600 px-5 py-3 text-xs font-bold text-white">Assessment dobara dein</button><Link href="/learning" className="rounded-full border border-slate-300 bg-white px-5 py-3 text-xs font-bold">Sabhi courses dekhein</Link></div>
    </div></main>;
  }

  const canFinish = answeredCount >= MIN_ANSWERS && answeredCount + skipCount === questions.length;
  const currentAnswer = answers[index];
  return <main className="min-h-screen bg-[#f3f7fd] px-4 py-6 text-slate-900 sm:px-8 sm:py-10"><div className="mx-auto max-w-4xl">
    <div className="flex items-center justify-between gap-3"><Link href="/" className="text-sm font-extrabold text-slate-900">✦ Mission Sky</Link><Link href="/learning" className="text-xs font-semibold text-slate-500 hover:text-blue-700">Explore courses</Link></div>
    <section className="mt-7 overflow-hidden rounded-[28px] bg-[#071b34] p-7 text-white sm:p-10"><p className="text-[10px] font-extrabold tracking-[.2em] text-sky-300">MISSION SKY · CAREER DISCOVERY</p><h1 className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl">Get Your Future Ready</h1><p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300">Aapki interests, strengths, work style aur goals samajhne ke liye 120 thoughtful questions. Sahi ya galat jawab nahi—apni asli preference chunein.</p><div className="mt-6 grid gap-3 text-xs text-slate-200 sm:grid-cols-3"><div className="rounded-xl bg-white/10 p-3">120 total questions</div><div className="rounded-xl bg-white/10 p-3">Maximum 40 skip</div><div className="rounded-xl bg-white/10 p-3">Result ke liye minimum 80 answers</div></div></section>
    <section className="mt-6 rounded-2xl border border-blue-100 bg-blue-50 p-4 text-xs leading-5 text-blue-900"><strong>Assessment rule:</strong> Aap 40 tak sawal skip kar sakte hain. Career result dekhne ke liye 80 ya usse zyada sawalon ka jawab dena aur sabhi 120 sawalon tak pahunchna zaroori hai. Answers is version mein isi browser/device par save hote hain.</section>
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-xs font-bold text-blue-700">{current.section}</p><h2 className="mt-1 text-lg font-extrabold">Sawal {index + 1} <span className="font-medium text-slate-400">/ 120</span></h2></div><div className="text-right text-xs font-bold text-slate-500"><p>{answeredCount} answered</p><p>{skipCount}/40 skipped</p></div></div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-blue-600 to-fuchsia-500 transition-all" style={{ width: progress + "%" }} /></div>
      <p className="mt-8 text-xl font-bold leading-8 sm:text-2xl">{current.prompt}</p><p className="mt-2 text-xs text-slate-500">Aapke liye sabse natural choice kaunsi hai?</p>
      <div className="mt-6 grid gap-3">{current.options.map((option, optionIndex) => <button key={option.label} onClick={() => choose(optionIndex)} className={`flex min-h-[68px] items-start gap-4 rounded-2xl border p-4 text-left transition hover:-translate-y-0.5 hover:border-blue-400 hover:bg-blue-50 ${currentAnswer === optionIndex ? "border-blue-500 bg-blue-50 ring-2 ring-blue-100" : "border-slate-200 bg-white"}`}><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-sm font-extrabold text-blue-700">{String.fromCharCode(65 + optionIndex)}</span><span className="pt-1 text-sm font-medium leading-6 text-slate-800">{option.label}</span></button>)}</div>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3"><button disabled={index === 0} onClick={previous} className="rounded-full border border-slate-300 px-5 py-2.5 text-xs font-bold disabled:opacity-40">← Pichla sawal</button><div className="flex flex-wrap gap-2"><button onClick={skip} disabled={skipCount >= MAX_SKIPS || skipped.includes(index) || index === questions.length - 1} className="rounded-full border border-slate-300 px-5 py-2.5 text-xs font-bold disabled:opacity-40">Skip karein ({MAX_SKIPS - skipCount} baaki)</button><button onClick={() => persist()} className="rounded-full border border-blue-200 bg-blue-50 px-5 py-2.5 text-xs font-bold text-blue-800">Progress save karein</button>{index === questions.length - 1 && <button onClick={finish} disabled={!canFinish} className="rounded-full bg-blue-600 px-5 py-2.5 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">Career result dekhein</button>}</div></div>
      {saved && <p className="mt-3 text-right text-[10px] text-emerald-700">Progress is device par save hai.</p>}
      {index === questions.length - 1 && !canFinish && <p className="mt-3 text-right text-xs font-semibold text-amber-700">Result unlock karne ke liye kam se kam 80 answers aur maximum 40 skips complete karein.</p>}
    </section>
    <p className="mt-5 text-center text-[11px] text-slate-500">Aapke answers ko score karne ke liye use kiya jayega. Skip kiye gaye sawal koi points nahi denge.</p>
  </div></main>;
}

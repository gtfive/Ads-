"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type Dimension = "creative" | "analytical" | "technical" | "people" | "business" | "practical" | "research" | "communication" | "leadership" | "design" | "helping" | "independent";
type Question = { section: string; dimension: Dimension; prompt: string };
type Career = { title: string; dimensions: Dimension[]; description: string; courses: string[]; href: string };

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

const questions: Question[] = groups.flatMap((group) => group.prompts.map((prompt) => ({ section: group.section, dimension: group.dimension, prompt })));

const careers: Career[] = [
  { title: "AI & Automation Specialist", dimensions: ["technical", "analytical", "research"], description: "Explore how AI tools and automated workflows can solve practical problems. Start with digital foundations, responsible AI and workflow projects.", courses: ["AI foundations", "Automation basics", "Data literacy"], href: "/learning" },
  { title: "Software & Web Developer", dimensions: ["technical", "analytical", "practical"], description: "Build websites, applications and digital systems through structured technical practice and a project portfolio.", courses: ["Web development", "Programming fundamentals", "Database basics"], href: "/learning" },
  { title: "Data Analyst", dimensions: ["analytical", "research", "technical"], description: "Turn information into useful insights with spreadsheets, data tools, visualisation and clear reasoning.", courses: ["Data analytics", "Statistics foundations", "Data visualisation"], href: "/learning" },
  { title: "Digital Marketing Strategist", dimensions: ["business", "creative", "analytical", "communication"], description: "Combine customer understanding, content, campaigns and measurement to help products reach the right audience.", courses: ["Digital marketing", "Content strategy", "Marketing analytics"], href: "/learning" },
  { title: "UI/UX & Product Designer", dimensions: ["design", "creative", "people", "analytical"], description: "Research user needs and shape clear, accessible digital experiences through design and testing.", courses: ["UI design", "UX research", "Product thinking"], href: "/learning" },
  { title: "Entrepreneur / Product Founder", dimensions: ["business", "leadership", "independent", "creative"], description: "Find meaningful problems, validate solutions, communicate value and build products with disciplined experiments.", courses: ["Entrepreneurship", "Customer discovery", "Product management"], href: "/learning" },
  { title: "Project & Operations Manager", dimensions: ["leadership", "people", "practical", "analytical"], description: "Coordinate people, timelines and processes to deliver reliable outcomes.", courses: ["Project management", "Operations basics", "Communication"], href: "/learning" },
  { title: "Educator / Learning Facilitator", dimensions: ["helping", "communication", "research", "people"], description: "Help others learn through clear explanations, structured resources and supportive guidance.", courses: ["Instructional design", "Communication", "Learning design"], href: "/learning" },
  { title: "Content Creator & Communicator", dimensions: ["creative", "communication", "design", "independent"], description: "Create useful stories, media and educational content for a defined audience and purpose.", courses: ["Content creation", "Storytelling", "Digital design"], href: "/learning" },
  { title: "Business Development & Sales", dimensions: ["communication", "people", "business", "leadership"], description: "Understand customer needs, build relationships and connect useful solutions to real demand.", courses: ["Sales fundamentals", "Negotiation", "Business communication"], href: "/learning" },
  { title: "Research & Insights Associate", dimensions: ["research", "analytical", "communication", "helping"], description: "Investigate questions, assess evidence and communicate findings that support better decisions.", courses: ["Research methods", "Data literacy", "Report writing"], href: "/learning" },
  { title: "Skilled Technical Operations", dimensions: ["practical", "technical", "analytical", "independent"], description: "Apply technical knowledge, careful processes and troubleshooting to keep systems and services working.", courses: ["Technical foundations", "Quality and safety", "Troubleshooting"], href: "/learning" }
];

const scale = [
  { value: 1, label: "Not like me" },
  { value: 2, label: "A little" },
  { value: 3, label: "Sometimes" },
  { value: 4, label: "Mostly" },
  { value: 5, label: "Very much" }
];

const STORAGE_KEY = "mission-sky-career-discovery-v1";

export default function CareerDiscoveryPage() {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [index, setIndex] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { answers?: Record<number, number>; index?: number };
        if (parsed.answers) setAnswers(parsed.answers);
        if (typeof parsed.index === "number") setIndex(Math.min(Math.max(parsed.index, 0), questions.length - 1));
        setSaved(true);
      }
    } catch { /* Ignore invalid local draft. */ }
  }, []);

  const answeredCount = Object.keys(answers).length;
  const current = questions[index];
  const progress = Math.round(((index + 1) / questions.length) * 100);
  const scores = useMemo(() => {
    const totals: Record<string, { score: number; count: number }> = {};
    for (const [rawIndex, value] of Object.entries(answers)) {
      const question = questions[Number(rawIndex)];
      if (!question) continue;
      totals[question.dimension] ??= { score: 0, count: 0 };
      totals[question.dimension].score += value;
      totals[question.dimension].count += 1;
    }
    return totals;
  }, [answers]);

  const recommendations = useMemo(() => careers.map((career) => {
    const available = career.dimensions.filter((dimension) => (scores[dimension]?.count ?? 0) > 0);
    const score = available.length ? available.reduce((sum, dimension) => sum + ((scores[dimension]?.score ?? 0) / Math.max(scores[dimension]?.count ?? 1, 1)), 0) / available.length : 0;
    return { ...career, score, confidence: available.length };
  }).sort((a, b) => b.score - a.score), [scores]);

  function choose(value: number) {
    setAnswers((previous) => ({ ...previous, [index]: value }));
    if (index < questions.length - 1) setIndex(index + 1);
  }

  function skip() {
    if (index < questions.length - 1) setIndex(index + 1);
  }

  function saveProgress(nextIndex = index) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ answers, index: nextIndex }));
      setSaved(true);
    } catch { setSaved(false); }
  }

  function finish() {
    saveProgress();
    setShowResults(true);
  }

  function reset() {
    setAnswers({});
    setIndex(0);
    setShowResults(false);
    setSaved(false);
    localStorage.removeItem(STORAGE_KEY);
  }

  if (showResults) {
    const ranked = recommendations.filter((item) => item.confidence > 0).slice(0, 5);
    return <main className="min-h-screen bg-[#f3f7fd] px-4 py-8 text-slate-900 sm:px-8"><div className="mx-auto max-w-5xl">
      <Link href="/" className="text-sm font-bold text-blue-700">← Mission Sky</Link>
      <section className="mt-6 rounded-[28px] bg-[#071b34] p-7 text-white sm:p-10"><p className="text-xs font-bold tracking-[.18em] text-sky-300">YOUR CAREER DISCOVERY SNAPSHOT</p><h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">Your next direction starts here.</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">These are exploratory matches based on the answers you chose to share—not a fixed verdict or a guarantee. Try a path, learn, and refine your direction.</p><div className="mt-6 flex flex-wrap gap-3 text-xs"><span className="rounded-full bg-white/10 px-4 py-2">{answeredCount} of 120 answered</span><span className="rounded-full bg-white/10 px-4 py-2">{Object.keys(scores).length} areas represented</span></div></section>
      <div className="mt-8 grid gap-4">{ranked.length ? ranked.map((career, i) => <article key={career.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-xs font-bold text-blue-700">MATCH {i + 1}</p><h2 className="mt-1 text-xl font-extrabold">{career.title}</h2></div><span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-800">Exploratory fit · {career.score.toFixed(1)}/5</span></div><p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">{career.description}</p><p className="mt-4 text-xs font-bold text-slate-800">Suggested learning topics</p><div className="mt-2 flex flex-wrap gap-2">{career.courses.map((course) => <span key={course} className="rounded-full bg-slate-100 px-3 py-1.5 text-xs text-slate-700">{course}</span>)}</div><Link href={career.href} className="mt-5 inline-flex rounded-full bg-blue-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-700">Explore related courses →</Link></article>) : <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center"><h2 className="text-lg font-bold">Not enough answers yet</h2><p className="mt-2 text-sm text-slate-500">Answer a few questions to get a more useful starting point.</p><button onClick={() => setShowResults(false)} className="mt-4 rounded-full bg-blue-600 px-5 py-2.5 text-xs font-bold text-white">Continue assessment</button></div>}</div>
      <div className="mt-6 flex flex-wrap gap-3"><button onClick={() => { setShowResults(false); setIndex(0); }} className="rounded-full border border-slate-300 bg-white px-5 py-3 text-xs font-bold">Review answers</button><button onClick={reset} className="rounded-full border border-slate-300 bg-white px-5 py-3 text-xs font-bold">Start again</button><Link href="/learning" className="rounded-full bg-blue-600 px-5 py-3 text-xs font-bold text-white">Browse all courses</Link></div>
    </div></main>;
  }

  return <main className="min-h-screen bg-[#f3f7fd] px-4 py-6 text-slate-900 sm:px-8 sm:py-10"><div className="mx-auto max-w-4xl">
    <div className="flex items-center justify-between gap-3"><Link href="/" className="text-sm font-extrabold text-slate-900">✦ Mission Sky</Link><Link href="/learning" className="text-xs font-semibold text-slate-500 hover:text-blue-700">Explore courses</Link></div>
    <section className="mt-7 overflow-hidden rounded-[28px] bg-[#071b34] p-7 text-white sm:p-10"><p className="text-[10px] font-extrabold tracking-[.2em] text-sky-300">CAREER DISCOVERY · 120 QUESTIONS</p><h1 className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl">Get your future ready.</h1><p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300">Discover career directions that may fit your interests, strengths and goals. Answer honestly—there are no right or wrong answers.</p><div className="mt-6 grid gap-3 text-xs text-slate-200 sm:grid-cols-3"><div className="rounded-xl bg-white/10 p-3">✓ 120 thoughtful prompts</div><div className="rounded-xl bg-white/10 p-3">✓ Skip any question</div><div className="rounded-xl bg-white/10 p-3">✓ Save and continue later</div></div></section>
    <section className="mt-6 rounded-2xl border border-blue-100 bg-blue-50 p-4 text-xs leading-5 text-blue-900"><strong>Your choice matters:</strong> You can skip questions or stop whenever you like. Answers are saved only in this browser when you tap Save & continue; they are not sent to a server in this first version. Career matches are guidance for exploration, not a professional assessment.</section>
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-xs font-bold text-blue-700">{current.section}</p><h2 className="mt-1 text-lg font-extrabold">Question {index + 1} <span className="font-medium text-slate-400">of 120</span></h2></div><span className="text-xs font-bold text-slate-500">{answeredCount} answered</span></div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-600 transition-all" style={{ width: progress + "%" }} /></div>
      <p className="mt-8 text-xl font-bold leading-8 sm:text-2xl">{current.prompt}</p><p className="mt-2 text-xs text-slate-500">How much does this statement describe you?</p>
      <div className="mt-6 grid gap-2 sm:grid-cols-5">{scale.map((option) => <button key={option.value} onClick={() => choose(option.value)} className={`rounded-xl border px-3 py-4 text-left transition hover:border-blue-400 hover:bg-blue-50 ${answers[index] === option.value ? "border-blue-500 bg-blue-50 ring-2 ring-blue-100" : "border-slate-200 bg-white"}`}><span className="block text-lg font-extrabold text-blue-700">{option.value}</span><span className="mt-1 block text-[10px] font-semibold text-slate-600">{option.label}</span></button>)}</div>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3"><button disabled={index === 0} onClick={() => setIndex(index - 1)} className="rounded-full border border-slate-300 px-5 py-2.5 text-xs font-bold disabled:opacity-40">← Previous</button><div className="flex flex-wrap gap-2"><button onClick={skip} disabled={index === questions.length - 1} className="rounded-full border border-slate-300 px-5 py-2.5 text-xs font-bold disabled:opacity-40">Skip</button><button onClick={() => { const nextIndex = Math.min(index + 1, questions.length - 1); saveProgress(nextIndex); setIndex(nextIndex); }} className="rounded-full border border-blue-200 bg-blue-50 px-5 py-2.5 text-xs font-bold text-blue-800">Save & continue</button><button onClick={finish} className="rounded-full bg-blue-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-700">See my career matches</button></div></div>
      {saved && <p className="mt-3 text-right text-[10px] text-emerald-700">Progress saved on this device.</p>}
    </section>
    <p className="mt-5 text-center text-[11px] text-slate-500">You control your answers. Skipped questions are not counted against you.</p>
  </div></main>;
}

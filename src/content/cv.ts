// Single source of truth for site copy, detail pages and the AI assistant's knowledge.
// Facts come from the "Hiki Experience (master file)" doc and the current CV.
// Do not add claims that are not in those two sources. What InvestAZ and RWU are comes
// from their official websites.

import type { SceneName } from "@/components/pixel/work-scenes";
import type { NoviAct } from "@/lib/novi";
import type { SpriteName } from "@/lib/pixels";

export const profile = {
  name: "Hikmat Imanov",
  nickname: "Hiki",
  headline: "Applied AI and full-stack engineer",
  intro:
    "I build AI agents end to end: the interviews, the prototype, the backend and the checks that keep them honest. My background is in electrical engineering and robotics.",
  location: "Munich, Germany",
  email: "hikmat.imanov@notiva.de",
  phone: "+49 152 22912285",
  phoneHref: "tel:+4915222912285",
  website: "www.hikistark.com",
  linkedin: "https://linkedin.com/in/hikmat-imanov",
  github: "https://github.com/HikiStark",
  instagram: "https://www.instagram.com/hiki_stark/",
  cvPath: "/CV-Hikmat-Imanov.pdf",
};

export const highlights = [
  { value: "~300", label: "people at the company whose whole backend I built" },
  { value: "7-axis", label: "robotic arm I designed, built and ran AI on" },
  { value: "770+", label: "test files behind Notiva, my AI finance and tax agent platform" },
];

export const now: { title: string; text: string; href: string; linkLabel: string; sprite: SpriteName }[] = [
  {
    title: "Building Notiva",
    sprite: "notiva",
    text: "An AI finance and tax agent platform for freelancers in Germany. It is in pre-launch and being tested with users.",
    href: "/projects/notiva",
    linkLabel: "How Notiva works",
  },
  {
    title: "Improving how I build with agents",
    sprite: "terminal",
    text: "A coding setup that remembers its mistakes, and an orchestrator that plans work and waits for my approval.",
    href: "/projects/agentic-engineering",
    linkLabel: "See the setup",
  },
  {
    title: "Open to new roles",
    sprite: "mail",
    text: "AI engineering and forward deployed roles, in Munich or remote.",
    href: "#contact",
    linkLabel: "Get in touch",
  },
];

export type Section = {
  heading: string;
  /** What Novi says and does next to this section, on the Notiva page. */
  novi?: { say: string; act: NoviAct };
  text?: string[];
  points?: string[];
  /** A left-to-right process, drawn as numbered steps. A scene is a small looping animation, an act is played by Novi. */
  steps?: { title: string; text?: string; scene?: SceneName; act?: NoviAct }[];
};

export type Entry = {
  slug: string;
  kind: "experience" | "projects";
  /** Company or project name. */
  name: string;
  role: string;
  /** "YYYY-MM"; end null means ongoing. No start when the date is not known. */
  start?: string;
  end: string | null;
  place: string;
  status?: string;
  /** One line for lists. */
  tagline: string;
  /** The first paragraph of the detail page. */
  summary: string;
  facts: { value: string; label: string }[];
  sections: Section[];
  stack: string[];
  link?: { label: string; href: string };
  /** Pixel symbol: the icon on the page and the shape the cursor takes. */
  sprite: SpriteName;
};

export const experience: Entry[] = [
  {
    slug: "spectrum",
    sprite: "spectrum",
    kind: "experience",
    name: "Spectrum Elektrotechnik",
    role: "Engineering & Sales, working student",
    start: "2026-08",
    end: "2026-11",
    place: "Munich",
    tagline: "Manufacturing tools, customer quotes and an AI CRM prototype.",
    summary:
      "I started on the manufacturing line to learn how the products are built, then automated part of that work, then moved to Engineering & Sales to work directly with customers.",
    facts: [
      { value: "80%", label: "lower error rate with the manufacturing tools, at the same quality" },
      { value: "3", label: "stages: production line, automation, sales engineering" },
    ],
    sections: [
      {
        heading: "How the role grew",
        steps: [
          { title: "Production line", text: "Learned how the products are built." },
          { title: "Automation", text: "Built mechanical and electronic tools and proved the potential with a prototype." },
          { title: "Engineering & Sales", text: "Turned customer requests into solutions, product changes and quotes." },
        ],
      },
      {
        heading: "What I did",
        points: [
          "Built tools that speed up manufacturing and cut the error rate.",
          "Talked with customers about their requests and prepared quotes.",
          "Prepared presentations and documentation so the CEO, head engineer and manager could decide based on data.",
        ],
      },
      {
        heading: "AI CRM prototype, on my own initiative",
        text: ["A prototype that takes the repetitive document work out of quoting. A person stays in control of what gets sent."],
        steps: [
          { title: "Email arrives" },
          { title: "Quote is drafted" },
          { title: "A human approves" },
          { title: "Logged and sent" },
        ],
      },
    ],
    stack: ["Mechanical design", "Electronics", "Automation", "LLM integration"],
  },
  {
    slug: "algoritma-investaz",
    sprite: "investaz",
    kind: "experience",
    name: "Algoritma, for InvestAZ",
    role: "Applied AI Engineer, forward deployed",
    start: "2025-02",
    end: "2026-07",
    place: "Remote, with onsite work in Baku and Istanbul",
    tagline: "Built the whole backend and the AI agents for a financial company of about 300 people.",
    summary:
      "I was embedded with InvestAZ, an online trading broker with about 300 people. I built their whole backend, mainly in Python, and took AI systems from first prototype to production.",
    facts: [
      { value: "~300", label: "people at the company" },
      { value: "60 to 90", label: "invoices a week handled by the matching agent" },
      { value: "+32%", label: "platform performance" },
      { value: "C-level", label: "presented directly to the CEO, CFO and COO" },
    ],
    sections: [
      {
        heading: "How I worked with the client",
        steps: [
          { title: "Listen", scene: "listen", text: "Interviewed executives and teams about their problems." },
          { title: "Prototype", scene: "prototype", text: "Built a quick interface with example data." },
          { title: "Build", scene: "build", text: "Built the real system after approval." },
          { title: "Improve", scene: "improve", text: "Kept refining it in use." },
        ],
      },
      {
        heading: "Company-wide reporting and analytics",
        text: [
          "Customer problems were hard to see and the company had no analytics. I built a reporting system for executives, sales and engineering, with FastAPI, Postgres, OCR workflows and LLMs.",
          "The CEO said the weekly report made it clearer what action to take.",
        ],
      },
      {
        heading: "Back-office agents",
        points: [
          "An agent that matches invoices to purchase orders, built with LangChain.",
          "Contract review agents, running on an orchestrator I wrote.",
        ],
      },
      {
        heading: "How the agents stay reliable",
        points: [
          "A fixed workflow around every LLM step, with retries and idempotency.",
          "An approval queue, and a handover to a person when confidence is low.",
          "First measured against the results of the employees who did the work.",
          "A \u201cfix the output\u201d button during test runs. The corrections became evaluation data and new safeguards.",
          "Started on OpenAI models, compared providers on real output, and ended on Claude.",
        ],
      },
      {
        heading: "Built in from the start",
        points: [
          "Every action is recorded in tagged event logs that developers can filter.",
          "Multi-tenant: people only see their own data or data shared with them.",
        ],
      },
    ],
    stack: ["Python", "FastAPI", "PostgreSQL", "TypeScript", "Next.js", "React", "LangChain", "OCR", "Claude", "OpenAI"],
    link: { label: "investaz.az", href: "https://www.investaz.az" },
  },
  {
    slug: "soluware",
    sprite: "soluware",
    kind: "experience",
    name: "Soluware",
    role: "Working student, software development",
    start: "2022-10",
    end: "2023-06",
    place: "Ravensburg",
    tagline: "Test automation and dashboards for customer products.",
    summary: "I built internal tools that automated the testing and reporting of products for customer companies.",
    facts: [],
    sections: [
      {
        heading: "What I did",
        points: [
          "Automated product testing and the reporting around it.",
          "Built database-driven dashboards that show the test results.",
        ],
      },
    ],
    stack: ["Test automation", "Databases", "Dashboards"],
  },
  {
    slug: "rwu",
    sprite: "rwu",
    kind: "experience",
    name: "Ravensburg-Weingarten University",
    role: "Software developer and engineer, working student",
    start: "2019-01",
    end: "2025-08",
    place: "Weingarten",
    tagline: "An autonomous racing RC car with computer vision.",
    summary: "RWU is a university of applied sciences near Lake Constance, with about 3,600 students. Alongside my degree there I built an autonomous racing RC vehicle end to end.",
    facts: [],
    sections: [
      {
        heading: "Autonomous racing RC vehicle",
        steps: [
          { title: "Design", text: "CAD and 3D printed parts." },
          { title: "Electronics", text: "Sensors and control logic." },
          { title: "Vision", text: "PyTorch computer vision to understand the road." },
        ],
      },
    ],
    stack: ["PyTorch", "Computer vision", "CAD", "3D printing", "Sensors"],
    link: { label: "rwu.de", href: "https://www.rwu.de" },
  },
  {
    slug: "rover-to-mars",
    sprite: "rover",
    kind: "experience",
    name: "Rover To Mars",
    role: "Robotics engineering intern",
    start: "2019-02",
    end: "2020-08",
    place: "Weingarten",
    tagline: "A robotic arm for a rover, from CAD to tested prototypes.",
    summary: "I designed the robotic arm of a rover in the university's Rover To Mars team.",
    facts: [],
    sections: [
      {
        heading: "What I did",
        steps: [
          { title: "Model", text: "Designed the arm in CAD." },
          { title: "Print", text: "3D printed prototypes." },
          { title: "Test", text: "Iterated until it hit the defined targets." },
        ],
      },
    ],
    stack: ["CAD", "3D printing", "Testing"],
  },
];

export const projects: Entry[] = [
  {
    slug: "notiva",
    sprite: "notiva",
    kind: "projects",
    name: "Notiva",
    role: "Founding Engineer, AI Agent Engineer & System Architect",
    start: "2025-01",
    end: null,
    place: "Own project, built solo",
    status: "Pre-launch, testing with users",
    tagline: "An AI finance and tax agent platform for freelancers that only states numbers it can prove.",
    summary:
      "Notiva is an AI finance and tax agent platform for freelancers and self-employed people in Germany. It reads bank data, Gmail and documents, and its agent Novi answers questions about money and tax.",
    facts: [
      { value: "Solo", label: "product, architecture and code" },
      { value: "770+", label: "test files" },
      { value: "~70", label: "legal decision records" },
    ],
    sections: [
      {
        heading: "How it works",
        steps: [
          { title: "Connect", act: "connect", text: "Bank accounts through finAPI (PSD2), Gmail read only, documents." },
          { title: "Extract", act: "extract", text: "An OCR and document pipeline turns them into data." },
          { title: "Calculate", act: "calculate", text: "A versioned tax rules engine produces the numbers, not the model." },
          { title: "Answer", act: "answer", text: "Novi uses its own tools to explain the result." },
        ],
      },
      {
        heading: "The rule the agent follows",
        novi: { say: "If I can't prove a number, I don't say it.", act: "rule" },
        points: [
          "It only uses data that was calculated and proven by extraction and legal rules.",
          "When there is no proven rule, it shows the numbers involved.",
          "For legal questions it links the official law with a short summary and gives no recommendation.",
        ],
      },
      {
        heading: "Security and privacy design",
        novi: { say: "Every workspace has its own key.", act: "lock" },
        points: [
          "Row-level security in Postgres.",
          "A separate AES-256-GCM encryption key for every workspace.",
          "An audit log of actions.",
        ],
      },
      {
        heading: "How I test it",
        novi: { say: "Hiki sends agent swarms to break me. On purpose.", act: "dizzy" },
        points: [
          "Replayed agent runs check that the right tool is used to reach the right answer.",
          "Golden datasets and a mutation testing gate.",
          "Security tests where my own agent swarms try to break into the system.",
        ],
      },
    ],
    stack: ["TypeScript", "Node.js", "Fastify", "PostgreSQL", "pgvector", "Supabase", "BullMQ", "OpenAI API", "Claude API"],
    link: { label: "notiva.de", href: "https://notiva.de" },
  },
  {
    slug: "agentic-engineering",
    sprite: "terminal",
    kind: "projects",
    name: "My agentic engineering setup",
    role: "Tooling I build and use every day",
    end: null,
    place: "Own project",
    status: "In daily use",
    tagline: "A self-learning coding harness and an orchestrator that waits for my approval.",
    summary:
      "I use Claude Code and Codex every day. Around them I built a setup that makes agents remember, check themselves and ask before they start.",
    facts: [],
    sections: [
      {
        heading: "The orchestrator",
        steps: [
          { title: "Read", text: "Reads the issues on my Linear board." },
          { title: "Plan", text: "Splits the work into sub-sessions and shows the whole plan." },
          { title: "Approve", text: "Nothing starts until I accept." },
          { title: "Learn", text: "Checks the results and remembers lessons for next time." },
        ],
      },
      {
        heading: "Around it",
        points: [
          "Self-learning harness: the agent records past mistakes and learns from them in later sessions.",
          "Legal-aware workflow: for law, tax, GDPR or the EU AI Act, agents look up trusted sources first.",
          "Test gates: on core parts of Notiva, several kinds of tests must pass before an agent moves on.",
          "Goals first: I define what success looks like before anything is built.",
          "My own stack and prototyping tools, reused to move fast.",
        ],
      },
    ],
    stack: ["Claude Code", "Codex", "Linear", "OpenAI API", "Anthropic API"],
  },
  {
    slug: "multroid-robotics",
    sprite: "multroid",
    kind: "projects",
    name: "Multroid Robotics",
    role: "Physical AI & VLM Engineer, Robotics & Mechanical Engineer",
    start: "2020-01",
    end: "2024-12",
    place: "Own project, built solo",
    tagline: "A 7-axis robotic arm that finds its own faults and fixes them.",
    summary:
      "I built an industrial-grade robotic arm and the Physical AI layer on top of it, so a manufacturing robot can understand a problem and solve it.",
    facts: [
      { value: "7", label: "degrees of freedom" },
      { value: "2 kg", label: "payload" },
      { value: "1 mm", label: "repeatability" },
      { value: "8 / 11", label: "gearbox versions / robot versions" },
    ],
    sections: [
      {
        heading: "The AI loop, running on the real arm",
        steps: [
          { title: "Detect", text: "A problem is identified." },
          { title: "Understand", text: "A vision language model proposes a solution." },
          { title: "Plan motion", text: "The solution becomes inverse kinematics." },
          { title: "Execute", text: "It is translated into controller code and run." },
        ],
      },
      {
        heading: "Hardware",
        points: [
          "Designed my own strain wave gearbox in Fusion 360, then redesigned and remade it.",
          "Designed the parts and had them CNC machined by a manufacturer I sourced.",
          "Designed my own motor controllers.",
          "Assembled the arm from CNC machined metal, 3D printed parts and my gearboxes.",
        ],
      },
      {
        heading: "Perception and robot learning",
        points: [
          "Trained YOLO v11 on about 240 images I labeled myself.",
          "Simulated faults and solutions in NVIDIA Isaac Sim and used simulator images for training.",
          "Worked with vision-language-action models and reinforcement learning policies.",
          "Ran the vision language model on my own NVIDIA GPU PC.",
        ],
      },
    ],
    stack: ["NVIDIA Isaac Sim", "ROS 2", "C++", "Python", "PyTorch", "YOLO", "Jetson Nano", "EtherCAT", "Fusion 360"],
  },
];

export const entries: Entry[] = [...experience, ...projects];

export function entryHref(entry: Entry) {
  return `/${entry.kind}/${entry.slug}`;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function month(value: string) {
  const [year, m] = value.split("-");
  return `${MONTHS[Number(m) - 1]} ${year}`;
}

/** Projects are dated by year, roles by month. */
export function period(entry: Entry) {
  if (!entry.start) return "Ongoing";
  const format = entry.kind === "projects" ? (v: string) => v.slice(0, 4) : month;
  return `${format(entry.start)} to ${entry.end ? format(entry.end) : "now"}`;
}

export const education = {
  school: "RWU, Ravensburg-Weingarten University",
  degree: "B.Eng. Electrical Engineering & Information Technology",
  period: "Mar 2019 to Aug 2025",
  thesis: "AI-based problem detection and automated solution generation",
  grade: "1.7",
};

export const skills = [
  {
    label: "AI agents and LLMs",
    items: ["Agentic workflows", "Agent orchestration", "Agent memory", "AI pipelines", "LLM integration", "LLM evals", "MCP", "Claude API", "OpenAI API", "Local LLMs", "LangChain", "Claude Code", "Codex", "OCR", "Document processing", "Vector search"],
  },
  {
    label: "Machine learning and vision",
    items: ["PyTorch", "Computer vision", "YOLO", "Vision-language models (VLM)", "Vision-language-action models (VLA)", "Reinforcement learning", "Model training", "Dataset labeling"],
  },
  {
    label: "Programming languages",
    items: ["Python", "TypeScript", "JavaScript", "C++", "Swift and SwiftUI"],
  },
  {
    label: "Web and backend",
    items: ["FastAPI", "Node.js", "Fastify", "Next.js", "React", "shadcn/ui", "PostgreSQL", "pgvector", "Supabase", "BullMQ", "Multi-tenant SaaS"],
  },
  {
    label: "Cloud and delivery",
    items: ["Google Cloud", "AWS", "CI/CD", "Git", "Sentry", "Linux"],
  },
  {
    label: "Robotics and hardware",
    items: ["ROS 2", "NVIDIA Isaac Sim", "Jetson Nano", "EtherCAT", "Inverse kinematics", "Sensors and control", "CAD", "Fusion 360", "CNC part design", "3D printing"],
  },
];

export const languages = [
  { name: "English", level: "Native" },
  { name: "Azerbaijani", level: "Native" },
  { name: "Turkish", level: "Native" },
  { name: "German", level: "C1" },
  { name: "Russian", level: "A2" },
];

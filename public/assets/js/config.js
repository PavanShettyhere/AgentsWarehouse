export const ROOM = {
  cols: 12,
  rows: 10,
  platformDepth: 78,
  wallHeight: 110
};

export const QUICK_PROMPTS = [
  "Create a YouTube video about AI trends for startup founders",
  "Build a LinkedIn carousel series about AI automation for agencies",
  "Write a newsletter issue about the creator economy this month"
];

export const AGENT_BLUEPRINTS = [
  {
    id: "strategist",
    name: "Mara",
    role: "Strategist Agent",
    short: "CEO",
    color: "#ff8a3d",
    home: { x: 5.1, y: 2.4 },
    personality: "Decisive, commercial, keeps the office aimed at the business outcome.",
    focus: "Campaign direction",
    speed: 1.06,
    quality: 1.14
  },
  {
    id: "researcher",
    name: "Orin",
    role: "Research Agent",
    short: "Research",
    color: "#8bb238",
    home: { x: 2.9, y: 5.3 },
    personality: "Focused, skeptical, always looking for better signal quality.",
    focus: "Evidence and keywords",
    speed: 1.01,
    quality: 1.08
  },
  {
    id: "writer",
    name: "Sable",
    role: "Script Writer Agent",
    short: "Writer",
    color: "#ffbd48",
    home: { x: 5.0, y: 5.7 },
    personality: "Sharp with hooks, turns raw research into persuasive structure.",
    focus: "Narrative and copy",
    speed: 1.04,
    quality: 1.1
  },
  {
    id: "designer",
    name: "Pia",
    role: "Designer Agent",
    short: "Design",
    color: "#f26ea2",
    home: { x: 8.1, y: 5.2 },
    personality: "Bold, visual-first, protective of clarity and brand punch.",
    focus: "Thumbnail and art direction",
    speed: 0.98,
    quality: 1.11
  },
  {
    id: "editor",
    name: "Jett",
    role: "Video Editor Agent",
    short: "Editor",
    color: "#6584ff",
    home: { x: 7.2, y: 7.6 },
    personality: "Rhythm obsessed and calm under deadline pressure.",
    focus: "Cut structure and pacing",
    speed: 1,
    quality: 1.09
  },
  {
    id: "publisher",
    name: "Niko",
    role: "Publisher Agent",
    short: "Publish",
    color: "#1fb38d",
    home: { x: 9.7, y: 7.2 },
    personality: "Operationally tight and hard to surprise.",
    focus: "Distribution and release",
    speed: 1.08,
    quality: 1.03
  },
  {
    id: "analyst",
    name: "Iris",
    role: "Analytics Agent",
    short: "Analytics",
    color: "#d9aa2d",
    home: { x: 3.1, y: 8.2 },
    personality: "Analytical and relentless about closing the optimization loop.",
    focus: "Performance and iteration",
    speed: 1.01,
    quality: 1.08
  }
];

export const STATIONS = [
  { id: "meeting", label: "Meeting Corner", x: 5.5, y: 3.4 },
  { id: "strategy", label: "Founder Office", x: 5.1, y: 2.4 },
  { id: "research", label: "Research Desk", x: 2.9, y: 5.3 },
  { id: "writer", label: "Script Desk", x: 5.0, y: 5.7 },
  { id: "design", label: "Design Desk", x: 8.1, y: 5.2 },
  { id: "edit", label: "Editing Desk", x: 7.2, y: 7.6 },
  { id: "upload", label: "Publishing Desk", x: 9.7, y: 7.2 },
  { id: "analytics", label: "Analytics Desk", x: 3.1, y: 8.2 },
  { id: "lounge", label: "Lounge", x: 10.0, y: 2.8 }
];

export const UPGRADES = [
  {
    id: "workflow",
    label: "Workflow Console",
    cost: 900,
    description: "Improves pathing and office task speed by 8%.",
    apply(state) {
      state.speedBoost += 0.08;
    }
  },
  {
    id: "creative",
    label: "Creative Toolkit",
    cost: 1200,
    description: "Designer and editor outputs gain more visual and pacing quality.",
    apply(state) {
      state.qualityBoost += 0.08;
    }
  },
  {
    id: "distribution",
    label: "Distribution Engine",
    cost: 850,
    description: "Publishing and analytics improve package monetization.",
    apply(state) {
      state.revenueBoost += 0.1;
    }
  }
];

export const IDLE_LINES = {
  strategist: "The angle needs to stay commercially sharp.",
  researcher: "I want signal, not recycled noise.",
  writer: "The opening line can still hit harder.",
  designer: "The layout needs cleaner visual hierarchy.",
  editor: "The first seconds decide retention.",
  publisher: "Distribution only works if packaging is precise.",
  analyst: "I am watching conversion and retention together."
};

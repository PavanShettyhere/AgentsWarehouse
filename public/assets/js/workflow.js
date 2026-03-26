const STOP_WORDS = new Set([
  "a",
  "about",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "build",
  "create",
  "for",
  "from",
  "how",
  "in",
  "into",
  "is",
  "issue",
  "month",
  "of",
  "on",
  "or",
  "series",
  "the",
  "this",
  "to",
  "what",
  "with",
  "write"
]);

function titleCase(text) {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function inferFormat(command) {
  const lower = command.toLowerCase();
  if (lower.includes("youtube") || lower.includes("video")) return "Video";
  if (lower.includes("linkedin")) return "LinkedIn";
  if (lower.includes("newsletter")) return "Newsletter";
  if (lower.includes("carousel")) return "Carousel";
  if (lower.includes("article") || lower.includes("blog")) return "Article";
  return "Campaign";
}

function extractTopic(command) {
  const clean = command.trim().replace(/\s+/g, " ");
  const match =
    clean.match(/about (.+)$/i) ||
    clean.match(/for (.+)$/i) ||
    clean.match(/on (.+)$/i);
  return titleCase((match ? match[1] : clean).replace(/[.?!]+$/, ""));
}

function keywordClusters(command, topic) {
  const tokens = `${command} ${topic}`
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token && !STOP_WORDS.has(token));
  const unique = [...new Set(tokens)].slice(0, 5);
  while (unique.length < 5) {
    unique.push(["workflow", "growth", "automation", "creative", "audience"][unique.length]);
  }
  return unique.map(titleCase);
}

function inferAudience(command) {
  const lower = command.toLowerCase();
  if (lower.includes("founder")) return "Startup founders";
  if (lower.includes("agency")) return "Agency operators";
  if (lower.includes("creator")) return "Creators and media teams";
  return "Growth-focused operators";
}

function createFile(id, title, owner, accent, summary, sections) {
  return {
    id,
    title,
    owner,
    accent,
    summary,
    sections
  };
}

function buildStrategyFile(workflow) {
  return createFile(
    "strategy",
    "Campaign Strategy Brief",
    "Strategist",
    "#ff8a3d",
    "Direction set for the mission.",
    [
      {
        label: "Mission",
        items: [
          `Primary format: ${workflow.format}`,
          `Audience: ${workflow.audience}`,
          `Campaign topic: ${workflow.topic}`
        ]
      },
      {
        label: "Objective",
        items: [
          `Own attention around ${workflow.topic}.`,
          "Make the concept practical, concrete, and easy to share.",
          "Turn one brief into a repeatable content package."
        ]
      },
      {
        label: "Success Signals",
        items: [
          "Sharp opening hook",
          "Clear business relevance",
          "Strong packaging for distribution"
        ]
      }
    ]
  );
}

function buildResearchFile(workflow) {
  return createFile(
    "research",
    "Research Packet",
    "Research Agent",
    "#8bb238",
    "Signal scan and keyword map completed.",
    [
      {
        label: "Keyword Clusters",
        items: workflow.keywords
      },
      {
        label: "Observed Angles",
        items: [
          `${workflow.topic} is interesting when it is tied to visible workflow wins.`,
          "High-performing posts frame the problem before naming the tools.",
          "Specific use cases outperform generic trend commentary."
        ]
      },
      {
        label: "Evidence Checklist",
        items: [
          "Use one concrete workflow example",
          "Name the audience pain in the first section",
          "Translate trend language into a practical payoff"
        ]
      }
    ]
  );
}

function buildScriptFile(workflow) {
  return createFile(
    "script",
    `${workflow.format} Script Draft`,
    "Script Writer",
    "#ffbd48",
    "Narrative and packaging hooks drafted.",
    [
      {
        label: "Title Options",
        items: [
          `How ${workflow.topic} changes the content game`,
          `${workflow.topic}: the workflow shift teams should not ignore`,
          `What smart teams get wrong about ${workflow.topic}`
        ]
      },
      {
        label: "Narrative Beats",
        items: [
          `Hook the audience with the business shift behind ${workflow.topic}.`,
          `Frame the current pain and what teams are struggling to do quickly.`,
          `Walk through three practical plays using ${workflow.keywords[0]}, ${workflow.keywords[1]}, and ${workflow.keywords[2]}.`,
          "Close with one direct action the audience can test this week."
        ]
      },
      {
        label: "Call To Action",
        items: [
          "Invite replies with the workflow they want broken down next.",
          "Turn the strongest point into a follow-up post or short clip."
        ]
      }
    ]
  );
}

function buildDesignFile(workflow) {
  return createFile(
    "design",
    "Visual Direction Board",
    "Designer",
    "#f26ea2",
    "Thumbnail and layout system prepared.",
    [
      {
        label: "Thumbnail Prompt",
        items: [
          `Use one oversized headline around "${workflow.keywords[0]}".`,
          "Place the character near a desk or production setup.",
          "Push contrast between warm walls and cool floor lighting."
        ]
      },
      {
        label: "Visual Rules",
        items: [
          "One message per frame",
          "Readable headline at thumbnail size",
          "Accent color only where attention is needed"
        ]
      },
      {
        label: "UI Notes",
        items: [
          "Tycoon-style speech card for active work",
          "Green for success, red for blockers, gold for revenue",
          "Keep the room centered and let the HUD orbit it"
        ]
      }
    ]
  );
}

function buildEditFile(workflow) {
  return createFile(
    "edit",
    "Edit Timeline Plan",
    "Video Editor",
    "#6584ff",
    "Cut plan and pacing map blocked in.",
    [
      {
        label: "Timeline",
        items: [
          "0-6s: fast hook and visual cue",
          "6-18s: frame the audience problem",
          "18-60s: practical plays and examples",
          "60-75s: close with next action"
        ]
      },
      {
        label: "Retention Devices",
        items: [
          `On-screen chips for ${workflow.keywords.slice(0, 3).join(", ")}`,
          "B-roll or UI cutaways every few seconds in the opening",
          "Keep transitions quick until the explanation section"
        ]
      }
    ]
  );
}

function buildPublishFile(workflow) {
  return createFile(
    "publish",
    "Distribution Package",
    "Publisher",
    "#1fb38d",
    "Release and promotion assets prepared.",
    [
      {
        label: "Release Package",
        items: [
          `Primary asset: ${workflow.format}`,
          `Working title: How ${workflow.topic} changes the content game`,
          `Primary audience: ${workflow.audience}`
        ]
      },
      {
        label: "Support Assets",
        items: [
          "One teaser post",
          "One comment prompt for engagement",
          "One short follow-up snippet"
        ]
      },
      {
        label: "Quality Gate",
        items: [
          "Thumbnail readable",
          "Description includes keyword cluster",
          "First-hour response plan ready"
        ]
      }
    ]
  );
}

function buildAnalyticsFile(workflow) {
  return createFile(
    "analytics",
    "Performance Forecast",
    "Analytics",
    "#d9aa2d",
    "Initial KPI forecast completed.",
    [
      {
        label: "Primary KPI",
        items: [
          "Opening retention",
          "Package click-through rate",
          "Engaged response quality"
        ]
      },
      {
        label: "Forecast",
        items: [
          "The asset should perform best if the first sentence names the audience pain directly.",
          "Clear packaging will matter more than extra complexity.",
          "A stronger title variant should be tested after launch."
        ]
      }
    ]
  );
}

export function compilePackage(workflow) {
  return {
    headline: workflow.campaignName,
    summary: `The office converted one high-level brief into a concrete ${workflow.format.toLowerCase()} package for ${workflow.audience}.`,
    sections: [
      {
        label: "What Was Produced",
        items: [
          "Strategy brief",
          "Research packet",
          "Script draft",
          "Visual direction board",
          "Edit plan",
          "Distribution package",
          "Analytics forecast"
        ]
      },
      {
        label: "Core Package",
        items: [
          `Topic: ${workflow.topic}`,
          `Primary angle: practical wins from ${workflow.keywords[0].toLowerCase()}`,
          `Audience: ${workflow.audience}`
        ]
      },
      {
        label: "Monetization Readout",
        items: [
          `Estimated package value: $${workflow.summary.revenue.toLocaleString()}`,
          `Quality score: ${workflow.summary.qualityScore}%`,
          `Simulated turnaround: ${workflow.summary.completionMinutes} office minutes`
        ]
      }
    ]
  };
}

export function buildWorkflow(command) {
  const topic = extractTopic(command);
  const format = inferFormat(command);
  const keywords = keywordClusters(command, topic);
  const audience = inferAudience(command);
  const campaignName = `${format} Launch: ${topic}`;

  const workflow = {
    id: `wf-${Date.now()}`,
    command,
    topic,
    audience,
    format,
    keywords,
    campaignName,
    status: "queued",
    summary: {
      revenue: 0,
      qualityScore: 0,
      completionMinutes: 0
    }
  };

  workflow.steps = [
    {
      id: "brief",
      label: "Strategist defines the campaign",
      stationId: "meeting",
      agentIds: ["strategist"],
      duration: 4.2,
      taskLabel: "Planning brief",
      status: "pending",
      progress: 0,
      bubble: `Framing ${topic} for ${audience}.`,
      startLog: `Mara opens the mission and translates the brief into a clear campaign objective.`,
      completeLog: `Strategy brief approved and passed to research.`,
      createFile: () => buildStrategyFile(workflow)
    },
    {
      id: "research",
      label: "Research agent gathers signals",
      stationId: "research",
      agentIds: ["researcher"],
      duration: 4.7,
      taskLabel: "Trend scan",
      status: "pending",
      progress: 0,
      bubble: "Collecting evidence and keyword clusters.",
      startLog: `Research is scanning for proof points, search angles, and trend patterns around ${topic}.`,
      completeLog: `Research packet delivered with keywords and observed content angles.`,
      createFile: () => buildResearchFile(workflow)
    },
    {
      id: "script",
      label: "Writer turns findings into narrative",
      stationId: "writer",
      agentIds: ["writer"],
      duration: 5.6,
      taskLabel: "Drafting script",
      status: "pending",
      progress: 0,
      dependsOn: ["research"],
      bubble: "Writing hook, structure, and CTA.",
      startLog: "Writer starts the script using the research packet as the source of truth.",
      completeLog: "Script draft is ready for creative execution.",
      createFile: () => buildScriptFile(workflow)
    },
    {
      id: "design",
      label: "Designer builds the visual package",
      stationId: "design",
      agentIds: ["designer"],
      duration: 4.9,
      taskLabel: "Designing package",
      status: "pending",
      progress: 0,
      dependsOn: ["script"],
      bubble: "Building thumbnail and room-level visual logic.",
      startLog: "Design begins translating the narrative into a thumbnail and art direction plan.",
      completeLog: "Visual direction board is ready.",
      createFile: () => buildDesignFile(workflow)
    },
    {
      id: "edit",
      label: "Editor blocks the cut structure",
      stationId: "edit",
      agentIds: ["editor"],
      duration: 5.1,
      taskLabel: "Blocking timeline",
      status: "pending",
      progress: 0,
      dependsOn: ["script"],
      bubble: "Shaping pacing and retention beats.",
      startLog: "Editor maps the beat structure and cut logic for the asset.",
      completeLog: "Edit timeline plan is ready.",
      createFile: () => buildEditFile(workflow)
    },
    {
      id: "publish",
      label: "Publisher prepares the release",
      stationId: "upload",
      agentIds: ["publisher"],
      duration: 3.8,
      taskLabel: "Packaging release",
      status: "pending",
      progress: 0,
      dependsOn: ["design", "edit"],
      bubble: "Turning the asset into a launch package.",
      startLog: "Publisher combines the creative outputs into a real release package.",
      completeLog: "Distribution package is ready to go live.",
      createFile: () => buildPublishFile(workflow)
    },
    {
      id: "analytics",
      label: "Analytics forecasts performance",
      stationId: "analytics",
      agentIds: ["analyst"],
      duration: 3.6,
      taskLabel: "Forecasting KPIs",
      status: "pending",
      progress: 0,
      dependsOn: ["publish"],
      bubble: "Modeling value, retention, and follow-up tests.",
      startLog: "Analytics reviews the package and models likely performance outcomes.",
      completeLog: "Forecast complete and ready for next optimization loop.",
      createFile: () => buildAnalyticsFile(workflow)
    }
  ];

  return workflow;
}

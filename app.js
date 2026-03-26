(function () {
  const GRID_COLS = 14;
  const GRID_ROWS = 10;
  const START_MONEY = 2200;

  const canvas = document.getElementById("office-canvas");
  const stage = document.getElementById("office-stage");
  const overlay = document.getElementById("agent-overlay");
  const hudGrid = document.getElementById("hud-grid");
  const timelineList = document.getElementById("timeline-list");
  const timelineStatus = document.getElementById("timeline-status");
  const queueList = document.getElementById("queue-list");
  const roster = document.getElementById("agent-roster");
  const agentDetail = document.getElementById("agent-detail");
  const deliverablesEl = document.getElementById("deliverables");
  const deliverableBadge = document.getElementById("deliverable-badge");
  const logEl = document.getElementById("activity-log");
  const queueBadge = document.getElementById("queue-badge");
  const upgradeList = document.getElementById("upgrade-list");
  const pauseButton = document.getElementById("pause-button");
  const form = document.getElementById("command-form");
  const input = document.getElementById("command-input");
  const quickPrompts = Array.from(document.querySelectorAll(".quick-prompt"));
  const speedButtons = Array.from(document.querySelectorAll(".speed-button"));
  const ctx = canvas.getContext("2d");

  const stations = [
    { id: "meeting", label: "Meeting Loft", x: 3, y: 1, w: 3, h: 2, color: "#ddb9a3" },
    { id: "strategy", label: "Strategy Deck", x: 1, y: 3, w: 2, h: 2, color: "#9dc5b6" },
    { id: "research", label: "Research Desk", x: 4, y: 4, w: 2, h: 2, color: "#c7d7a6" },
    { id: "writer", label: "Script Bay", x: 7, y: 4, w: 2, h: 2, color: "#f0cb91" },
    { id: "design", label: "Design Station", x: 10, y: 2, w: 2, h: 3, color: "#f2b0a8" },
    { id: "edit", label: "Editing Suite", x: 10, y: 6, w: 2, h: 2, color: "#b0bfd8" },
    { id: "upload", label: "Upload Dock", x: 7, y: 7, w: 2, h: 2, color: "#b5d9d0" },
    { id: "analytics", label: "Analytics Hub", x: 3, y: 7, w: 2, h: 2, color: "#f2d38a" },
    { id: "lounge", label: "Chill Area", x: 1, y: 8, w: 2, h: 1, color: "#cfb8df" }
  ];

  const stationMap = Object.fromEntries(stations.map((station) => [station.id, station]));

  const agentBlueprints = [
    {
      id: "strategist",
      name: "Mara",
      role: "Strategist Agent",
      title: "CEO",
      stationId: "strategy",
      color: "#ff7247",
      personality: "Decisive, commercial, sees the whole campaign.",
      focus: "Campaign direction",
      speed: 1.05,
      quality: 1.12
    },
    {
      id: "researcher",
      name: "Orin",
      role: "Research Agent",
      title: "Intel",
      stationId: "research",
      color: "#8ca83d",
      personality: "Focused, curious, keeps collecting stronger evidence.",
      focus: "Trends and keywords",
      speed: 1,
      quality: 1.06
    },
    {
      id: "writer",
      name: "Sable",
      role: "Script Writer Agent",
      title: "Writer",
      stationId: "writer",
      color: "#ffb347",
      personality: "Fast, witty, likes turning facts into hooks.",
      focus: "Scripts and copy",
      speed: 1.03,
      quality: 1.08
    },
    {
      id: "designer",
      name: "Pia",
      role: "Designer Agent",
      title: "Design",
      stationId: "design",
      color: "#e67ba8",
      personality: "Creative, visual-first, always polish-aware.",
      focus: "Branding and thumbnails",
      speed: 0.98,
      quality: 1.1
    },
    {
      id: "editor",
      name: "Jett",
      role: "Video Editor Agent",
      title: "Editor",
      stationId: "edit",
      color: "#5f7bd8",
      personality: "Calm, technical, obsessed with rhythm and pacing.",
      focus: "Editing and sequencing",
      speed: 1,
      quality: 1.08
    },
    {
      id: "publisher",
      name: "Niko",
      role: "Publisher Agent",
      title: "Publish",
      stationId: "upload",
      color: "#0d7f74",
      personality: "Reliable, system-minded, protects delivery quality.",
      focus: "Scheduling and distribution",
      speed: 1.07,
      quality: 1.02
    },
    {
      id: "analyst",
      name: "Iris",
      role: "Analytics Agent",
      title: "Analytics",
      stationId: "analytics",
      color: "#d8a12e",
      personality: "Analytical, skeptical, always pushing optimization loops.",
      focus: "Performance and iteration",
      speed: 1,
      quality: 1.07
    }
  ];

  const upgrades = [
    {
      id: "workflow",
      label: "Workflow Bot",
      cost: 900,
      description: "Improves all agent movement and task speed by 8%.",
      apply(localState) {
        localState.speedBoost += 0.08;
      }
    },
    {
      id: "creative",
      label: "Creative Rack",
      cost: 1100,
      description: "Designer and Editor produce higher quality visuals and pacing.",
      apply(localState) {
        localState.qualityBoost += 0.09;
      }
    },
    {
      id: "insights",
      label: "Insight Engine",
      cost: 800,
      description: "Publisher and Analytics improve monetization and efficiency.",
      apply(localState) {
        localState.revenueBoost += 0.1;
      }
    }
  ];

  const stopWords = new Set([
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

  const state = {
    now: 0,
    officeMinutes: 9 * 60,
    money: START_MONEY,
    productivity: 0,
    efficiency: 72,
    speedMultiplier: 1,
    speedBoost: 0,
    qualityBoost: 0,
    revenueBoost: 0,
    completedRuns: 0,
    paused: false,
    queue: [],
    activeWorkflow: null,
    deliverables: [],
    logs: [],
    selectedAgentId: "strategist",
    layout: null
  };

  const agents = agentBlueprints.map((agent) => {
    const start = stationCenter(agent.stationId);
    return {
      ...agent,
      x: start.x,
      y: start.y,
      targetX: start.x,
      targetY: start.y,
      status: "idle",
      icon: "💤",
      taskLabel: "Ready",
      bubble: "Standing by.",
      bubbleTimer: 3,
      stepId: null
    };
  });

  function stationCenter(stationId) {
    const station = stationMap[stationId];
    return { x: station.x + station.w / 2, y: station.y + station.h / 2 };
  }

  function titleCase(text) {
    return text
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  }

  function extractTopic(command) {
    const clean = command.trim().replace(/\s+/g, " ");
    const match =
      clean.match(/about (.+)$/i) ||
      clean.match(/for (.+)$/i) ||
      clean.match(/on (.+)$/i);
    return titleCase((match ? match[1] : clean).replace(/[.?!]+$/, ""));
  }

  function inferFormat(command) {
    const lower = command.toLowerCase();
    if (lower.includes("youtube") || lower.includes("video")) return "Video";
    if (lower.includes("linkedin")) return "LinkedIn";
    if (lower.includes("newsletter")) return "Newsletter";
    if (lower.includes("article") || lower.includes("blog")) return "Article";
    return "Campaign";
  }

  function keywordClusters(command, topic) {
    const tokens = `${command} ${topic}`
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((token) => token && !stopWords.has(token));
    const unique = [...new Set(tokens)].slice(0, 4);
    while (unique.length < 4) {
      unique.push(["growth", "creator", "automation", "engagement"][unique.length]);
    }
    return unique.map(titleCase);
  }

  function generateScript(workflow) {
    const [a, b, c] = workflow.keywords;
    const intro =
      workflow.format === "Video"
        ? `Hook: "${workflow.topic} is shifting faster than most teams can respond, so here are the three moves that matter now."`
        : `Opening line: "${workflow.topic} is not just trending. It is changing how modern teams ship work."`;
    return [
      intro,
      `Point 1: Tie ${a} to a concrete problem your audience already feels.`,
      `Point 2: Show how ${b} changes workflow quality, speed, or reach.`,
      `Point 3: Use ${c} as the practical framework people can apply this week.`,
      "CTA: Invite the audience to test one workflow and report the result back."
    ].join("\n");
  }

  function generateDesign(workflow) {
    return [
      `Thumbnail concept: oversized "${workflow.keywords[0]}" headline over a focused desk-scene with one bold accent.`,
      "Visual system: warm ivory background, saturated coral highlights, teal UI chips, clean motion layers.",
      "Brand rule: one idea per frame, oversized typography, contrast first, decoration second."
    ].join("\n");
  }

  function generateEditPlan(workflow) {
    return [
      "Timeline: 0-5s hook, 5-20s problem frame, 20-55s three practical plays, 55-70s CTA.",
      "Pacing: cut every 2-4 seconds during the hook, then settle into calmer rhythm for explanation.",
      `Retention device: on-screen keyword chips for ${workflow.keywords.slice(0, 3).join(", ")}.`
    ].join("\n");
  }

  function generatePublishPlan(workflow) {
    return [
      `Primary asset: ${workflow.format} scheduled with title "How ${workflow.topic} changes the content game".`,
      "Distribution: turn the hook into one short post, one teaser line, and one follow-up comment prompt.",
      "Quality gate: verify thumbnail clarity, description keywords, and first-hour engagement reply plan."
    ].join("\n");
  }

  function generateAnalytics(workflow) {
    const baseRevenue = 1800 + Math.round(Math.random() * 600);
    workflow.summary.revenue = baseRevenue;
    return [
      "Forecast: above-average engagement if the first sentence names the audience pain directly.",
      "Primary KPI: retention through the first 15 seconds and click-through on the lead visual.",
      "Optimization loop: test a sharper title and a stronger first-frame contrast after the first batch of views."
    ].join("\n");
  }

  function addDeliverable(title, body) {
    state.deliverables.unshift({
      title,
      body,
      time: formatClock(state.officeMinutes)
    });
    state.deliverables = state.deliverables.slice(0, 8);
    renderDeliverables();
  }

  function pushLog(sender, body) {
    state.logs.unshift({
      sender,
      body,
      time: formatClock(state.officeMinutes)
    });
    state.logs = state.logs.slice(0, 16);
    renderLog();
  }

  function createBubble(agentId, text) {
    const agent = agents.find((item) => item.id === agentId);
    if (!agent) return;
    agent.bubble = text;
    agent.bubbleTimer = 4.2;
  }

  function buildWorkflow(command) {
    const topic = extractTopic(command);
    const format = inferFormat(command);
    const keywords = keywordClusters(command, topic);
    const campaignName = `${format} Launch: ${topic}`;
    return {
      id: `wf-${Date.now()}`,
      command,
      topic,
      format,
      keywords,
      campaignName,
      status: "queued",
      summary: {
        revenue: 0,
        qualityScore: 0,
        completionMinutes: 0
      },
      memory: {},
      steps: [
        {
          id: "brief",
          label: "Strategist maps the campaign",
          stationId: "meeting",
          agentIds: ["strategist"],
          duration: 3.8,
          icon: "💬",
          taskLabel: "Campaign kickoff",
          status: "pending",
          startedAt: null,
          progress: 0,
          onStart(workflow) {
            createBubble("strategist", `New brief: ${workflow.topic}`);
            pushLog("Mara -> All", `Kickoff: target ${workflow.format.toLowerCase()} around ${workflow.topic}.`);
          },
          onComplete(workflow) {
            workflow.memory.brief = {
              objective: `Own attention around ${workflow.topic} with a sharp ${workflow.format.toLowerCase()} asset.`,
              angle: "Make the idea concrete, useful, and easy to share.",
              audience: workflow.command.toLowerCase().includes("founder") ? "Startup founders" : "Growth-focused creators"
            };
            addDeliverable(
              "Strategy Brief",
              [
                `Objective: ${workflow.memory.brief.objective}`,
                `Audience: ${workflow.memory.brief.audience}`,
                `Angle: ${workflow.memory.brief.angle}`
              ].join("\n")
            );
          }
        },
        {
          id: "research",
          label: "Research agent gathers signals",
          stationId: "research",
          agentIds: ["researcher"],
          duration: 4.6,
          icon: "⏳",
          taskLabel: "Trend scan",
          status: "pending",
          startedAt: null,
          progress: 0,
          onStart(workflow) {
            pushLog("Mara -> Orin", `Pull trends, search angles, and keyword clusters for ${workflow.topic}.`);
            createBubble("researcher", "Checking trends and intent gaps.");
          },
          onComplete(workflow) {
            workflow.memory.research = {
              trend: `${workflow.topic} is gaining attention because teams want faster output without losing quality.`,
              keywords: workflow.keywords,
              insight: "High-performing posts pair practical systems with clear before/after results."
            };
            addDeliverable(
              "Research Notes",
              [
                workflow.memory.research.trend,
                `Keyword clusters: ${workflow.memory.research.keywords.join(", ")}.`,
                workflow.memory.research.insight
              ].join("\n")
            );
          }
        },
        {
          id: "script",
          label: "Writer turns research into narrative",
          stationId: "writer",
          agentIds: ["writer"],
          duration: 5.4,
          icon: "⌨️",
          taskLabel: "Write script",
          status: "pending",
          startedAt: null,
          progress: 0,
          dependsOn: ["research"],
          onStart(workflow) {
            pushLog("Orin -> Sable", `Research is ready. Lead with ${workflow.keywords[0]} and concrete examples.`);
            createBubble("writer", "Drafting hook, body, and CTA.");
          },
          onComplete(workflow) {
            workflow.memory.script = generateScript(workflow);
            addDeliverable(`${workflow.format} Script`, workflow.memory.script);
          }
        },
        {
          id: "design",
          label: "Designer builds visual package",
          stationId: "design",
          agentIds: ["designer"],
          duration: 4.8,
          icon: "🎨",
          taskLabel: "Visual package",
          status: "pending",
          startedAt: null,
          progress: 0,
          dependsOn: ["script"],
          onStart(workflow) {
            pushLog("Sable -> Pia", `Use the hook "${workflow.topic}" and make the thumbnail instantly legible.`);
            createBubble("designer", "Exploring bolder visual contrast.");
          },
          onComplete(workflow) {
            workflow.memory.design = generateDesign(workflow);
            addDeliverable("Visual Direction", workflow.memory.design);
          }
        },
        {
          id: "edit",
          label: "Editor assembles pacing and cut plan",
          stationId: "edit",
          agentIds: ["editor"],
          duration: 4.9,
          icon: "🎬",
          taskLabel: "Edit timeline",
          status: "pending",
          startedAt: null,
          progress: 0,
          dependsOn: ["script"],
          onStart() {
            pushLog("Sable -> Jett", "Script is locked. Keep pacing tight and reinforce the opening hook.");
            createBubble("editor", "Blocking the timeline and beats.");
          },
          onComplete(workflow) {
            workflow.memory.edit = generateEditPlan(workflow);
            addDeliverable("Edit Plan", workflow.memory.edit);
          }
        },
        {
          id: "publish",
          label: "Publisher schedules the finished asset",
          stationId: "upload",
          agentIds: ["publisher"],
          duration: 3.6,
          icon: "🚀",
          taskLabel: "Schedule release",
          status: "pending",
          startedAt: null,
          progress: 0,
          dependsOn: ["design", "edit"],
          onStart() {
            pushLog("Pia + Jett -> Niko", "Creative package is approved. Schedule the launch and distribution notes.");
            createBubble("publisher", "Packaging title, description, and rollout slots.");
          },
          onComplete(workflow) {
            workflow.memory.publish = generatePublishPlan(workflow);
            addDeliverable("Publishing Plan", workflow.memory.publish);
          }
        },
        {
          id: "analytics",
          label: "Analytics closes the loop with optimization",
          stationId: "analytics",
          agentIds: ["analyst"],
          duration: 3.4,
          icon: "📈",
          taskLabel: "Forecast results",
          status: "pending",
          startedAt: null,
          progress: 0,
          dependsOn: ["publish"],
          onStart(workflow) {
            pushLog("Niko -> Iris", `Launch is scheduled. Forecast performance and iteration angles for ${workflow.topic}.`);
            createBubble("analyst", "Modeling click-through and retention.");
          },
          onComplete(workflow) {
            workflow.memory.analytics = generateAnalytics(workflow);
            addDeliverable("Performance Forecast", workflow.memory.analytics);
          }
        }
      ]
    };
  }

  function queueWorkflow(command) {
    const workflow = buildWorkflow(command);
    state.queue.push(workflow);
    if (!state.activeWorkflow) {
      startNextWorkflow();
    }
    renderAll();
  }

  function startNextWorkflow() {
    if (state.activeWorkflow || state.queue.length === 0) return;
    const workflow = state.queue.shift();
    workflow.status = "active";
    state.activeWorkflow = workflow;
    timelineStatus.textContent = workflow.campaignName;
    deliverableBadge.textContent = "Live build";
    agents.forEach((agent) => {
      if (agent.status === "idle") {
        createBubble(agent.id, "Switching into production mode.");
      }
    });
    renderAll();
  }

  function sendAgentHome(agent) {
    const home = stationCenter(agent.stationId);
    agent.targetX = home.x;
    agent.targetY = home.y;
  }

  function completeWorkflow(workflow) {
    workflow.status = "done";
    state.completedRuns += 1;
    const qualityBase =
      78 +
      Math.round(Math.random() * 12) +
      Math.round(state.qualityBoost * 100) +
      Math.round(state.speedBoost * 50);
    const teamworkBonus = 6 + Math.round(Math.random() * 6);
    const qualityScore = Math.min(99, qualityBase + teamworkBonus);
    workflow.summary.qualityScore = qualityScore;
    workflow.summary.completionMinutes = Math.max(18, 38 - Math.round(state.speedBoost * 30));
    const payout = Math.round(
      (workflow.summary.revenue || 1900) * (1 + state.revenueBoost) + qualityScore * 6
    );
    state.money += payout;
    state.efficiency = Math.min(100, 68 + qualityScore / 3);
    state.activeWorkflow = null;
    timelineStatus.textContent = "Completed";
    deliverableBadge.textContent = "Package ready";
    pushLog(
      "Office HUD",
      `Campaign shipped. Revenue +$${payout.toLocaleString()} with a ${qualityScore}% quality score.`
    );
    addDeliverable(
      "Final Package",
      [
        `Campaign: ${workflow.campaignName}`,
        `Revenue earned: $${payout.toLocaleString()}`,
        `Quality score: ${qualityScore}%`,
        `Delivery time: ${workflow.summary.completionMinutes} simulated minutes`
      ].join("\n")
    );
    agents.forEach((agent) => {
      agent.stepId = null;
      agent.status = "idle";
      agent.taskLabel = "Ready";
      agent.icon = "✅";
      createBubble(agent.id, "Run complete. Ready for the next brief.");
      sendAgentHome(agent);
    });
    startNextWorkflow();
    renderAll();
  }

  function getReadySteps(workflow) {
    return workflow.steps.filter((step) => {
      if (step.status !== "pending") return false;
      return (step.dependsOn || []).every((dependency) => {
        const dependencyStep = workflow.steps.find((item) => item.id === dependency);
        return dependencyStep && dependencyStep.status === "done";
      });
    });
  }

  function jitter(seed) {
    let total = 0;
    for (let index = 0; index < seed.length; index += 1) {
      total += seed.charCodeAt(index);
    }
    return ((total % 5) - 2) * 0.12;
  }

  function prettyAgents(agentIds) {
    return agentIds
      .map((agentId) => agents.find((agent) => agent.id === agentId)?.name)
      .filter(Boolean)
      .join(" + ");
  }

  function maybeExtendStep(step) {
    if (step.retried) return false;
    if (Math.random() > 0.16) return false;
    step.retried = true;
    step.duration += 1.4;
    pushLog(
      `${prettyAgents(step.agentIds)} -> Team`,
      `Quality check flagged "${step.label.toLowerCase()}". One extra polish pass.`
    );
    step.agentIds.forEach((agentId) => createBubble(agentId, "One more pass for quality."));
    return true;
  }

  function startStep(step, workflow) {
    step.status = "moving";
    step.startedAt = state.now;
    step.progress = 0;
    step.onStart?.(workflow);
    const target = stationCenter(step.stationId);
    step.agentIds.forEach((agentId) => {
      const agent = agents.find((item) => item.id === agentId);
      agent.status = "walking";
      agent.icon = step.icon;
      agent.stepId = step.id;
      agent.taskLabel = step.taskLabel;
      agent.targetX = target.x + jitter(agentId);
      agent.targetY = target.y + jitter(step.id);
    });
    if (step.id === "brief") {
      agents
        .filter((agent) => !step.agentIds.includes(agent.id))
        .forEach((agent) => createBubble(agent.id, "Awaiting assignments."));
    }
  }

  function distance(x1, y1, x2, y2) {
    return Math.hypot(x2 - x1, y2 - y1);
  }

  function updateWorkflow() {
    const workflow = state.activeWorkflow;
    if (!workflow) return;

    getReadySteps(workflow).forEach((step) => startStep(step, workflow));

    workflow.steps.forEach((step) => {
      if (step.status === "moving") {
        const arrived = step.agentIds.every((agentId) => {
          const agent = agents.find((item) => item.id === agentId);
          return distance(agent.x, agent.y, agent.targetX, agent.targetY) < 0.1;
        });
        if (arrived) {
          step.status = "working";
          step.startedAt = state.now;
          step.agentIds.forEach((agentId) => {
            const agent = agents.find((item) => item.id === agentId);
            agent.status = "working";
            agent.icon = step.icon;
          });
        }
      } else if (step.status === "working") {
        const teamSpeed =
          step.agentIds
            .map((agentId) => agents.find((agent) => agent.id === agentId))
            .reduce((sum, agent) => sum + agent.speed, 0) / step.agentIds.length;
        const effectiveDuration = step.duration / (teamSpeed + state.speedBoost);
        step.progress = Math.min(1, (state.now - step.startedAt) / effectiveDuration);
        if (step.progress >= 1) {
          if (maybeExtendStep(step)) {
            step.progress = 0;
            step.startedAt = state.now;
            return;
          }
          step.status = "done";
          step.progress = 1;
          step.onComplete?.(workflow);
          step.agentIds.forEach((agentId) => {
            const agent = agents.find((item) => item.id === agentId);
            agent.status = "idle";
            agent.icon = "✅";
            agent.taskLabel = "Waiting";
            agent.stepId = null;
            sendAgentHome(agent);
          });
        }
      }
    });

    if (workflow.steps.every((step) => step.status === "done")) {
      completeWorkflow(workflow);
    }
  }

  function idleLine(agent) {
    const lines = {
      strategist: "Need a cleaner angle before we ship.",
      researcher: "Looking for proof, not just noise.",
      writer: "The hook needs more bite.",
      designer: "This frame needs stronger contrast.",
      editor: "Pacing improves when the intro tightens.",
      publisher: "Scheduling windows are clear.",
      analyst: "I want the retention curve next."
    };
    return lines[agent.id] || "Working the brief.";
  }

  function updateAgents(dt) {
    let activeAgents = 0;
    agents.forEach((agent) => {
      const moveSpeed = (1.35 + state.speedBoost) * agent.speed;
      const dx = agent.targetX - agent.x;
      const dy = agent.targetY - agent.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.01) {
        const step = Math.min(dist, moveSpeed * dt);
        agent.x += (dx / dist) * step;
        agent.y += (dy / dist) * step;
      }

      if (agent.bubbleTimer > 0) {
        agent.bubbleTimer -= dt;
      } else if (Math.random() < 0.002 * state.speedMultiplier) {
        createBubble(agent.id, idleLine(agent));
      }

      if (agent.status === "walking" || agent.status === "working") {
        activeAgents += 1;
      }
    });

    state.productivity = Math.round((activeAgents / agents.length) * 100);
  }

  function formatClock(totalMinutes) {
    const minutes = Math.floor(totalMinutes % (24 * 60));
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
  }

  function buildHud() {
    hudGrid.innerHTML = "";
    const cards = [
      {
        label: "Money earned",
        value: `$${state.money.toLocaleString()}`,
        meter: Math.min(100, (state.money / 7000) * 100)
      },
      {
        label: "Productivity",
        value: `${state.productivity}%`,
        meter: state.productivity
      },
      {
        label: "Efficiency",
        value: `${Math.round(state.efficiency)}%`,
        meter: state.efficiency
      },
      {
        label: "Office time",
        value: `Day ${state.completedRuns + 1} · ${formatClock(state.officeMinutes)}`,
        meter: ((state.officeMinutes % (12 * 60)) / (12 * 60)) * 100
      }
    ];

    cards.forEach((card) => {
      const node = document.createElement("article");
      node.className = "hud-card";
      node.innerHTML = `
        <span class="label">${card.label}</span>
        <span class="value">${card.value}</span>
        <div class="meter"><span style="width:${card.meter}%"></span></div>
      `;
      hudGrid.appendChild(node);
    });
  }

  function renderTimeline() {
    const workflow = state.activeWorkflow;
    timelineList.innerHTML = "";
    if (!workflow) {
      timelineList.innerHTML = '<article class="timeline-item"><strong>No active campaign</strong><div class="meta">Queue a brief to wake the office.</div></article>';
      return;
    }
    workflow.steps.forEach((step) => {
      const node = document.createElement("article");
      node.className = `timeline-item ${step.status === "working" || step.status === "moving" ? "is-active" : ""}`;
      const progress =
        step.status === "done" ? 100 : step.status === "working" ? Math.round(step.progress * 100) : 0;
      node.innerHTML = `
        <strong>${step.icon} ${step.label}</strong>
        <div class="meta">${step.status.toUpperCase()} · ${prettyAgents(step.agentIds)}</div>
        <div class="timeline-progress"><span style="width:${progress}%"></span></div>
      `;
      timelineList.appendChild(node);
    });
  }

  function renderQueue() {
    queueList.innerHTML = "";
    const items = [];
    if (state.activeWorkflow) {
      items.push({
        label: state.activeWorkflow.campaignName,
        meta: "Active now"
      });
    }
    state.queue.forEach((workflow, index) => {
      items.push({
        label: workflow.campaignName,
        meta: index === 0 && !state.activeWorkflow ? "Up next" : "Queued"
      });
    });

    queueBadge.textContent = `${Math.max(0, items.length - (state.activeWorkflow ? 1 : 0))} queued`;

    if (items.length === 0) {
      queueList.innerHTML = '<article class="timeline-item"><strong>Queue is empty</strong><div class="meta">Add a high-level brief and the office will route it automatically.</div></article>';
      return;
    }

    items.forEach((item, index) => {
      const node = document.createElement("article");
      node.className = `timeline-item ${index === 0 && state.activeWorkflow ? "is-active" : ""}`;
      node.innerHTML = `
        <strong>${item.label}</strong>
        <div class="meta">${item.meta}</div>
      `;
      queueList.appendChild(node);
    });
  }

  function renderRoster() {
    roster.innerHTML = "";
    agents.forEach((agent) => {
      const node = document.createElement("button");
      node.type = "button";
      node.className = `roster-card ${state.selectedAgentId === agent.id ? "is-selected" : ""}`;
      node.innerHTML = `
        <span class="avatar-dot" style="background:${agent.color}"></span>
        <span>
          <strong>${agent.role}</strong>
          <div class="meta">${agent.status.toUpperCase()} · ${agent.focus}</div>
        </span>
        <span class="badge">${agent.icon}</span>
      `;
      node.addEventListener("click", () => {
        state.selectedAgentId = agent.id;
        renderRoster();
        renderAgentDetail();
        renderOverlay();
      });
      roster.appendChild(node);
    });
  }

  function renderAgentDetail() {
    const agent = agents.find((item) => item.id === state.selectedAgentId) || agents[0];
    agentDetail.innerHTML = `
      <strong>${agent.name} · ${agent.role}</strong>
      <div class="meta">${agent.personality}</div>
      <div class="detail-stats">
        <span class="pill">Focus: ${agent.focus}</span>
        <span class="pill">Speed: ${Math.round((agent.speed + state.speedBoost) * 100)}%</span>
        <span class="pill">Quality: ${Math.round((agent.quality + state.qualityBoost) * 100)}%</span>
        <span class="pill">Current: ${agent.taskLabel}</span>
      </div>
    `;
  }

  function renderDeliverables() {
    deliverablesEl.innerHTML = "";
    if (state.deliverables.length === 0) {
      deliverablesEl.innerHTML = '<article class="deliverable-card"><strong>No deliverables yet</strong><div class="meta">Research, scripts, visuals, and performance notes will appear here in real time.</div></article>';
      deliverableBadge.textContent = "No output";
      return;
    }
    deliverableBadge.textContent = `${state.deliverables.length} items`;
    state.deliverables.forEach((item) => {
      const node = document.createElement("article");
      node.className = "deliverable-card";
      node.innerHTML = `
        <strong>${item.title}</strong>
        <div class="meta">${item.time}</div>
        <pre>${item.body}</pre>
      `;
      deliverablesEl.appendChild(node);
    });
  }

  function renderLog() {
    logEl.innerHTML = "";
    if (state.logs.length === 0) {
      logEl.innerHTML = '<article class="log-card"><strong>Messages will appear here</strong><div class="meta">Agent handoffs, quality checks, and launch notes are logged as the workflow moves.</div></article>';
      return;
    }
    state.logs.forEach((item) => {
      const node = document.createElement("article");
      node.className = "log-card";
      node.innerHTML = `
        <strong>${item.sender}</strong>
        <div>${item.body}</div>
        <div class="meta">${item.time}</div>
      `;
      logEl.appendChild(node);
    });
  }

  function renderUpgrades() {
    upgradeList.innerHTML = "";
    upgrades.forEach((upgrade) => {
      const purchased = state[`${upgrade.id}Purchased`];
      const node = document.createElement("article");
      node.className = "upgrade-card";
      const disabled = purchased || state.money < upgrade.cost;
      node.innerHTML = `
        <strong>${upgrade.label}</strong>
        <div class="meta">$${upgrade.cost.toLocaleString()} · ${upgrade.description}</div>
      `;
      const button = document.createElement("button");
      button.className = "upgrade-button";
      button.disabled = disabled;
      button.textContent = purchased ? "Purchased" : state.money < upgrade.cost ? "Need more cash" : "Upgrade";
      button.addEventListener("click", () => {
        if (state.money < upgrade.cost || state[`${upgrade.id}Purchased`]) return;
        state.money -= upgrade.cost;
        state[`${upgrade.id}Purchased`] = true;
        upgrade.apply(state);
        pushLog("Office Upgrade", `${upgrade.label} installed. Team performance improved.`);
        renderAll();
      });
      node.appendChild(button);
      upgradeList.appendChild(node);
    });
  }

  function computeLayout() {
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const tileWidth = Math.min(
      (width * 2) / (GRID_COLS + GRID_ROWS + 4),
      (height * 4) / (GRID_COLS + GRID_ROWS + 10)
    );
    const tileHeight = tileWidth / 2;
    return {
      width,
      height,
      tileWidth,
      tileHeight,
      originX: width / 2,
      originY: 120
    };
  }

  function isoToScreen(x, y, z = 0) {
    const { tileWidth, tileHeight, originX, originY } = state.layout;
    return {
      x: originX + (x - y) * (tileWidth / 2),
      y: originY + (x + y) * (tileHeight / 2) - z
    };
  }

  function resize() {
    state.layout = computeLayout();
    canvas.width = Math.floor(state.layout.width * window.devicePixelRatio);
    canvas.height = Math.floor(state.layout.height * window.devicePixelRatio);
    canvas.style.width = `${state.layout.width}px`;
    canvas.style.height = `${state.layout.height}px`;
    ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
    renderAll();
  }

  function roundRect(x, y, width, height, radius, fill) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + width, y, x + width, y + height, radius);
    ctx.arcTo(x + width, y + height, x, y + height, radius);
    ctx.arcTo(x, y + height, x, y, radius);
    ctx.arcTo(x, y, x + width, y, radius);
    ctx.closePath();
    if (fill) ctx.fill();
  }

  function drawTile(x, y, fill, stroke) {
    const { tileWidth, tileHeight } = state.layout;
    const center = isoToScreen(x, y);
    ctx.beginPath();
    ctx.moveTo(center.x, center.y);
    ctx.lineTo(center.x + tileWidth / 2, center.y + tileHeight / 2);
    ctx.lineTo(center.x, center.y + tileHeight);
    ctx.lineTo(center.x - tileWidth / 2, center.y + tileHeight / 2);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  function drawFurniture(station) {
    const center = isoToScreen(station.x + station.w / 2, station.y + station.h / 2);
    ctx.fillStyle = "rgba(64, 52, 43, 0.18)";
    roundRect(center.x - 22, center.y + 6, 44, 20, 8, true);
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    roundRect(center.x - 18, center.y - 8, 36, 18, 8, true);
    ctx.strokeStyle = "rgba(22,32,37,0.08)";
    ctx.strokeRect(center.x - 12, center.y - 4, 24, 10);
  }

  function drawStation(station) {
    for (let x = station.x; x < station.x + station.w; x += 1) {
      for (let y = station.y; y < station.y + station.h; y += 1) {
        drawTile(x, y, station.color, "rgba(22, 32, 37, 0.08)");
      }
    }
    const labelPos = isoToScreen(station.x + station.w / 2, station.y + station.h / 2, -4);
    ctx.fillStyle = "rgba(255,255,255,0.86)";
    roundRect(labelPos.x - 54, labelPos.y + 10, 108, 28, 14, true);
    ctx.fillStyle = "#162025";
    ctx.font = '700 12px "Trebuchet MS"';
    ctx.textAlign = "center";
    ctx.fillText(station.label, labelPos.x, labelPos.y + 28);
    drawFurniture(station);
  }

  function drawOffice() {
    ctx.clearRect(0, 0, state.layout.width, state.layout.height);

    const sky = ctx.createLinearGradient(0, 0, 0, state.layout.height);
    sky.addColorStop(0, "rgba(210, 235, 228, 0.92)");
    sky.addColorStop(1, "rgba(235, 227, 206, 0)");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, state.layout.width, state.layout.height);

    for (let x = 0; x < GRID_COLS; x += 1) {
      for (let y = 0; y < GRID_ROWS; y += 1) {
        drawTile(
          x,
          y,
          (x + y) % 2 === 0 ? "#eadfca" : "#e3d5bd",
          "rgba(124, 95, 56, 0.08)"
        );
      }
    }

    stations.forEach(drawStation);

    const headline = isoToScreen(5.8, -0.6);
    ctx.fillStyle = "rgba(22,32,37,0.86)";
    ctx.font = '700 15px Georgia';
    ctx.textAlign = "center";
    ctx.fillText("Content Creation Office", headline.x, headline.y);
  }

  function renderOverlay() {
    overlay.innerHTML = "";
    const activeSteps = state.activeWorkflow ? state.activeWorkflow.steps : [];
    agents
      .slice()
      .sort((a, b) => a.x + a.y - (b.x + b.y))
      .forEach((agent) => {
        const node = document.createElement("button");
        node.type = "button";
        const screen = isoToScreen(agent.x, agent.y, 24);
        const step = activeSteps.find((item) => item.id === agent.stepId);
        node.className = `agent-card ${agent.status === "walking" ? "is-walking" : ""} ${agent.status === "working" ? "is-working" : ""} ${state.selectedAgentId === agent.id ? "is-selected" : ""}`;
        node.style.left = `${screen.x}px`;
        node.style.top = `${screen.y}px`;
        node.style.setProperty("--agent-color", agent.color);
        node.innerHTML = `
          ${agent.taskLabel && agent.status !== "idle" ? `<span class="task-chip">${agent.taskLabel}</span>` : ""}
          ${agent.bubbleTimer > 0 ? `<span class="speech-bubble">${agent.bubble}</span>` : ""}
          <span class="status-chip">${step ? step.icon : agent.icon}</span>
          <span class="agent-body"></span>
          <span class="agent-name">${agent.title}</span>
        `;
        node.addEventListener("click", () => {
          state.selectedAgentId = agent.id;
          renderRoster();
          renderAgentDetail();
          renderOverlay();
        });
        overlay.appendChild(node);
      });
  }

  function renderAll() {
    buildHud();
    renderTimeline();
    renderQueue();
    renderRoster();
    renderAgentDetail();
    renderDeliverables();
    renderLog();
    renderUpgrades();
    drawOffice();
    renderOverlay();
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const value = input.value.trim();
    if (!value) return;
    queueWorkflow(value);
    input.value = "";
  });

  quickPrompts.forEach((button) => {
    button.addEventListener("click", () => {
      input.value = button.dataset.prompt || "";
      input.focus();
    });
  });

  speedButtons.forEach((button) => {
    button.addEventListener("click", () => {
      state.speedMultiplier = Number(button.dataset.speed || "1");
      speedButtons.forEach((item) => item.classList.toggle("is-active", item === button));
    });
  });

  pauseButton.addEventListener("click", () => {
    state.paused = !state.paused;
    pauseButton.textContent = state.paused ? "Resume" : "Pause";
    pushLog("Office HUD", state.paused ? "Simulation paused." : "Simulation resumed.");
  });

  let lastFrame = performance.now();
  function tick(now) {
    const dt = Math.min(0.05, (now - lastFrame) / 1000) * state.speedMultiplier;
    lastFrame = now;
    if (state.paused) {
      drawOffice();
      renderOverlay();
      buildHud();
      renderTimeline();
      requestAnimationFrame(tick);
      return;
    }
    state.now += dt;
    state.officeMinutes += dt * 14;
    updateWorkflow();
    updateAgents(dt);
    drawOffice();
    renderOverlay();
    buildHud();
    renderTimeline();
    requestAnimationFrame(tick);
  }

  window.addEventListener("resize", resize);

  resize();
  pushLog("Office HUD", "Seven-agent team online. Awaiting first mission brief.");
  renderAll();
  requestAnimationFrame(tick);

  setTimeout(() => {
    queueWorkflow("Create a YouTube video about AI trends for startup founders");
  }, 700);
})();

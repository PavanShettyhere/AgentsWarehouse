import {
  AGENT_BLUEPRINTS,
  IDLE_LINES,
  QUICK_PROMPTS,
  STATIONS,
  UPGRADES
} from "./config.js";
import { OfficeRenderer } from "./renderer.js";
import { buildWorkflow, compilePackage } from "./workflow.js";

const stationMap = Object.fromEntries(STATIONS.map((station) => [station.id, station]));

const elements = {
  canvas: document.getElementById("office-canvas"),
  floatingLayer: document.getElementById("floating-layer"),
  hudStack: document.getElementById("hud-stack"),
  dayNote: document.getElementById("day-note"),
  missionStatus: document.getElementById("mission-status"),
  commandForm: document.getElementById("command-form"),
  commandInput: document.getElementById("command-input"),
  quickPrompts: document.getElementById("quick-prompts"),
  activeBriefCard: document.getElementById("active-brief-card"),
  queueBadge: document.getElementById("queue-badge"),
  queueList: document.getElementById("queue-list"),
  pauseButton: document.getElementById("pause-button"),
  speedButtons: Array.from(document.querySelectorAll(".speed-button")),
  selectedAgentCard: document.getElementById("selected-agent-card"),
  teamStrip: document.getElementById("team-strip"),
  filesBadge: document.getElementById("files-badge"),
  workFiles: document.getElementById("work-files"),
  activityLog: document.getElementById("activity-log"),
  packageBadge: document.getElementById("package-badge"),
  packageOutput: document.getElementById("package-output"),
  upgradeList: document.getElementById("upgrade-list")
};

const state = {
  now: 0,
  day: 55,
  officeMinutes: 9 * 60,
  money: 3600,
  cashFlow: -4,
  productivity: 0,
  efficiency: 82,
  speedMultiplier: 1,
  paused: false,
  speedBoost: 0,
  qualityBoost: 0,
  revenueBoost: 0,
  completedRuns: 0,
  queue: [],
  activeWorkflow: null,
  workFiles: [],
  logs: [],
  packages: [],
  selectedAgentId: "strategist"
};

const agents = AGENT_BLUEPRINTS.map((agent) => ({
  ...agent,
  x: agent.home.x,
  y: agent.home.y,
  targetX: agent.home.x,
  targetY: agent.home.y,
  status: "idle",
  taskLabel: "On standby",
  bubble: "Ready for the next brief.",
  bubbleTimer: 0,
  icon: "idle",
  stepId: null
}));

const renderer = new OfficeRenderer(elements.canvas, elements.floatingLayer);

function logEvent(author, text) {
  state.logs.unshift({
    author,
    text,
    time: `${state.day}.${formatClock(state.officeMinutes)}`
  });
  state.logs = state.logs.slice(0, 18);
}

function addWorkFile(file) {
  state.workFiles.unshift({
    ...file,
    time: `${state.day}.${formatClock(state.officeMinutes)}`
  });
  state.workFiles = state.workFiles.slice(0, 10);
}

function createBubble(agentId, text) {
  const agent = agents.find((item) => item.id === agentId);
  if (!agent) return;
  agent.bubble = text;
  agent.bubbleTimer = 4.2;
}

function stationPoint(stationId) {
  const station = stationMap[stationId];
  return { x: station.x, y: station.y };
}

function sendAgentHome(agent) {
  agent.targetX = agent.home.x;
  agent.targetY = agent.home.y;
}

function activeStepSummary() {
  if (!state.activeWorkflow) return null;
  return state.activeWorkflow.steps.find(
    (step) => step.status === "moving" || step.status === "working"
  );
}

function queueWorkflow(command) {
  const workflow = buildWorkflow(command);
  state.queue.push(workflow);
  logEvent("Office HUD", `New brief queued: ${workflow.campaignName}.`);
  if (!state.activeWorkflow) {
    startNextWorkflow();
  }
  renderStaticUI();
}

function startNextWorkflow() {
  if (state.activeWorkflow || state.queue.length === 0) return;

  const workflow = state.queue.shift();
  workflow.status = "active";
  workflow.startedAt = state.now;
  state.activeWorkflow = workflow;
  state.workFiles = [];

  agents.forEach((agent) => {
    agent.stepId = null;
    agent.status = "idle";
    agent.taskLabel = "Awaiting assignment";
    createBubble(agent.id, "Switching to live production.");
  });

  logEvent("Mission Control", `Mission started: ${workflow.campaignName}.`);
}

function maybeRetryStep(step) {
  if (step.retried) return false;
  if (Math.random() > 0.14) return false;
  step.retried = true;
  step.duration += 1.3;
  logEvent("Quality Check", `${step.label} needed one more polish pass before handoff.`);
  step.agentIds.forEach((agentId) => createBubble(agentId, "Refining before handoff."));
  return true;
}

function prettyAgentNames(agentIds) {
  return agentIds
    .map((agentId) => agents.find((agent) => agent.id === agentId)?.name)
    .filter(Boolean)
    .join(" + ");
}

function startStep(step) {
  step.status = "moving";
  step.startedAt = state.now;
  step.progress = 0;
  logEvent(prettyAgentNames(step.agentIds), step.startLog);
  step.agentIds.forEach((agentId) => {
    const agent = agents.find((item) => item.id === agentId);
    const target = stationPoint(step.stationId);
    agent.status = "walking";
    agent.taskLabel = step.taskLabel;
    agent.stepId = step.id;
    agent.targetX = target.x + jitter(agentId);
    agent.targetY = target.y + jitter(step.id);
    createBubble(agentId, step.bubble);
  });
}

function completeStep(workflow, step) {
  step.status = "done";
  step.progress = 1;
  const outputFile = step.createFile();
  addWorkFile(outputFile);
  logEvent(prettyAgentNames(step.agentIds), step.completeLog);
  step.agentIds.forEach((agentId) => {
    const agent = agents.find((item) => item.id === agentId);
    agent.status = "idle";
    agent.taskLabel = "Waiting on next handoff";
    agent.stepId = null;
    createBubble(agentId, "Task complete.");
    sendAgentHome(agent);
  });
}

function completeWorkflow(workflow) {
  workflow.status = "done";
  workflow.summary.qualityScore = Math.min(
    99,
    85 + Math.round(Math.random() * 8) + Math.round(state.qualityBoost * 100)
  );
  workflow.summary.revenue = Math.round(
    (1900 + Math.random() * 650) * (1 + state.revenueBoost) + workflow.summary.qualityScore * 6
  );
  workflow.summary.completionMinutes = Math.max(
    19,
    Math.round((state.now - workflow.startedAt) * 5.6)
  );

  const packageData = compilePackage(workflow);
  state.packages.unshift({
    ...packageData,
    time: `${state.day}.${formatClock(state.officeMinutes)}`
  });
  state.packages = state.packages.slice(0, 4);

  state.money += workflow.summary.revenue;
  state.cashFlow = Math.max(-4, Math.round(-4 + state.completedRuns * 1.4 + state.revenueBoost * 10));
  state.efficiency = Math.min(100, 76 + workflow.summary.qualityScore / 3);
  state.completedRuns += 1;
  logEvent(
    "Office HUD",
    `Mission shipped. Package value +$${workflow.summary.revenue.toLocaleString()} at ${workflow.summary.qualityScore}% quality.`
  );

  state.activeWorkflow = null;
  agents.forEach((agent) => {
    agent.status = "idle";
    agent.taskLabel = "On standby";
    createBubble(agent.id, "Ready for the next mission.");
    sendAgentHome(agent);
  });

  startNextWorkflow();
}

function readySteps(workflow) {
  return workflow.steps.filter((step) => {
    if (step.status !== "pending") return false;
    return (step.dependsOn || []).every((dependency) => {
      const parent = workflow.steps.find((item) => item.id === dependency);
      return parent && parent.status === "done";
    });
  });
}

function updateWorkflow() {
  const workflow = state.activeWorkflow;
  if (!workflow) return;

  readySteps(workflow).forEach((step) => startStep(step));

  workflow.steps.forEach((step) => {
    if (step.status === "moving") {
      const arrived = step.agentIds.every((agentId) => {
        const agent = agents.find((item) => item.id === agentId);
        return distance(agent.x, agent.y, agent.targetX, agent.targetY) < 0.08;
      });
      if (arrived) {
        step.status = "working";
        step.startedAt = state.now;
        step.agentIds.forEach((agentId) => {
          const agent = agents.find((item) => item.id === agentId);
          agent.status = "working";
        });
      }
      return;
    }

    if (step.status !== "working") return;

    const teamSpeed =
      step.agentIds
        .map((agentId) => agents.find((agent) => agent.id === agentId))
        .reduce((sum, agent) => sum + agent.speed, 0) / step.agentIds.length;

    const effectiveDuration = step.duration / (teamSpeed + state.speedBoost);
    step.progress = Math.min(1, (state.now - step.startedAt) / effectiveDuration);

    if (step.progress >= 1) {
      if (maybeRetryStep(step)) {
        step.progress = 0;
        step.startedAt = state.now;
        return;
      }
      completeStep(workflow, step);
    }
  });

  if (workflow.steps.every((step) => step.status === "done")) {
    completeWorkflow(workflow);
  }
}

function updateAgents(dt) {
  let activeCount = 0;

  agents.forEach((agent) => {
    const speed = (1.25 + state.speedBoost) * agent.speed;
    const dx = agent.targetX - agent.x;
    const dy = agent.targetY - agent.y;
    const dist = Math.hypot(dx, dy);

    if (dist > 0.01) {
      const step = Math.min(dist, speed * dt);
      agent.x += (dx / dist) * step;
      agent.y += (dy / dist) * step;
    }

    if (agent.bubbleTimer > 0) {
      agent.bubbleTimer -= dt;
    } else if (Math.random() < 0.0024 * state.speedMultiplier) {
      createBubble(agent.id, IDLE_LINES[agent.id]);
    }

    if (agent.status === "walking" || agent.status === "working") {
      activeCount += 1;
    }
  });

  state.productivity = Math.round((activeCount / agents.length) * 100);
}

function renderHud() {
  const cards = [
    {
      icon: "💰",
      label: "Cash",
      value: `$${state.money.toLocaleString()}`,
      meta: `Office balance · cash flow ${state.cashFlow >= 0 ? "+" : ""}${state.cashFlow}`,
      meter: Math.min(100, (state.money / 9000) * 100)
    },
    {
      icon: "⚙️",
      label: "Efficiency",
      value: `${Math.round(state.efficiency)}%`,
      meta: `Productivity ${state.productivity}% · speed ${state.speedMultiplier}x`,
      meter: state.efficiency
    }
  ];

  elements.hudStack.innerHTML = cards
    .map(
      (card) => `
        <article class="hud-card">
          <div class="hud-icon">${card.icon}</div>
          <div class="hud-main">
            <span>${card.label}</span>
            <strong>${card.value}</strong>
            <div class="meta">${card.meta}</div>
            <div class="hud-bar"><span style="width:${card.meter}%"></span></div>
          </div>
        </article>
      `
    )
    .join("");
}

function renderDayNote() {
  elements.dayNote.innerHTML = `
    <small>Day</small>
    <strong>${state.day}</strong>
    <span>${state.cashFlow >= 0 ? "+" : ""}${state.cashFlow}$</span>
  `;
}

function renderMissionConsole() {
  const active = state.activeWorkflow;
  const activeStep = activeStepSummary();

  elements.missionStatus.textContent = state.paused
    ? "Paused"
    : active
      ? active.campaignName
      : "Idle";

  if (!active) {
    elements.activeBriefCard.innerHTML = `
      <strong>No active mission</strong>
      <div class="value">Queue a brief and the office will route the work from strategy to analytics.</div>
    `;
  } else {
    elements.activeBriefCard.innerHTML = `
      <strong>${active.campaignName}</strong>
      <div class="value">Audience: ${active.audience}</div>
      <div class="value">Current focus: ${activeStep ? activeStep.label : "Preparing next task"}</div>
      <div class="value">Real outputs: strategy, research, script, design, edit, publishing, analytics.</div>
    `;
  }

  const queueItems = [];
  if (active) {
    queueItems.push({ label: active.campaignName, meta: "Active now", active: true });
  }
  state.queue.forEach((workflow, index) => {
    queueItems.push({
      label: workflow.campaignName,
      meta: index === 0 && !active ? "Up next" : "Queued",
      active: false
    });
  });

  elements.queueBadge.textContent = `${Math.max(0, queueItems.length - (active ? 1 : 0))} queued`;
  elements.queueList.innerHTML =
    queueItems.length === 0
      ? '<article class="queue-item"><strong>Queue is empty</strong><div class="meta">The office is waiting for the next brief.</div></article>'
      : queueItems
          .map(
            (item) => `
              <article class="queue-item ${item.active ? "is-active" : ""}">
                <strong>${item.label}</strong>
                <div class="meta">${item.meta}</div>
              </article>
            `
          )
          .join("");
}

function renderSelectedAgent() {
  const agent = agents.find((item) => item.id === state.selectedAgentId) || agents[0];
  const workflow = state.activeWorkflow;
  const step = workflow ? workflow.steps.find((item) => item.id === agent.stepId) : null;

  elements.selectedAgentCard.innerHTML = `
    <strong>${agent.name} · ${agent.role}</strong>
    <div class="value">${agent.personality}</div>
    <div class="value">Focus: ${agent.focus}</div>
    <div class="value">Current work: ${step ? step.label : "On standby"}</div>
  `;
}

function renderTeamStrip() {
  elements.teamStrip.innerHTML = agents
    .map(
      (agent) => `
        <article class="team-card ${state.selectedAgentId === agent.id ? "is-selected" : ""}" data-agent-id="${agent.id}">
          <div class="team-head">
            <div>
              <strong>${agent.role}</strong>
              <div class="meta">${agent.status.toUpperCase()} · ${agent.focus}</div>
            </div>
            <span class="team-dot" style="background:${agent.color}"></span>
          </div>
        </article>
      `
    )
    .join("");

  elements.teamStrip.querySelectorAll("[data-agent-id]").forEach((node) => {
    node.addEventListener("click", () => {
      state.selectedAgentId = node.dataset.agentId;
      renderStaticUI();
    });
  });
}

function renderWorkFiles() {
  elements.filesBadge.textContent =
    state.workFiles.length > 0 ? `${state.workFiles.length} live files` : "No files";

  elements.workFiles.innerHTML =
    state.workFiles.length === 0
      ? '<article class="file-card"><strong>No work files yet</strong><div class="meta">As agents complete tasks, their real outputs show up here.</div></article>'
      : state.workFiles
          .map(
            (file) => `
              <article class="file-card" style="border-left:6px solid ${file.accent}">
                <strong>${file.title}</strong>
                <div class="meta">${file.owner} · ${file.time}</div>
                <div class="meta">${file.summary}</div>
                ${file.sections
                  .map(
                    (section) => `
                      <div class="file-section">
                        <strong>${section.label}</strong>
                        <ul>${section.items.map((item) => `<li>${item}</li>`).join("")}</ul>
                      </div>
                    `
                  )
                  .join("")}
              </article>
            `
          )
          .join("");
}

function renderActivityLog() {
  elements.activityLog.innerHTML =
    state.logs.length === 0
      ? '<article class="log-card"><strong>No communication yet</strong><div class="meta">Agent handoffs and quality checks will appear here.</div></article>'
      : state.logs
          .map(
            (entry) => `
              <article class="log-card">
                <strong>${entry.author}</strong>
                <div class="meta">${entry.text}</div>
                <div class="meta">${entry.time}</div>
              </article>
            `
          )
          .join("");
}

function renderPackages() {
  const pkg = state.packages[0];
  elements.packageBadge.textContent = pkg ? "Latest package" : "Pending";

  elements.packageOutput.innerHTML = !pkg
    ? '<article class="package-card"><strong>No published package yet</strong><div class="meta">Once the full office chain completes, the final package appears here.</div></article>'
    : `
        <article class="package-card">
          <strong>${pkg.headline}</strong>
          <div class="meta">${pkg.time}</div>
          <div class="meta">${pkg.summary}</div>
          ${pkg.sections
            .map(
              (section) => `
                <div class="package-section">
                  <strong>${section.label}</strong>
                  <ul>${section.items.map((item) => `<li>${item}</li>`).join("")}</ul>
                </div>
              `
            )
            .join("")}
        </article>
      `;
}

function renderUpgrades() {
  elements.upgradeList.innerHTML = UPGRADES.map((upgrade) => {
    const purchased = state[`${upgrade.id}Purchased`];
    const disabled = purchased || state.money < upgrade.cost;
    return `
      <article class="upgrade-card">
        <strong>${upgrade.label}</strong>
        <div class="meta">$${upgrade.cost.toLocaleString()} · ${upgrade.description}</div>
        <button class="upgrade-button" data-upgrade-id="${upgrade.id}" ${disabled ? "disabled" : ""}>
          ${purchased ? "Purchased" : state.money < upgrade.cost ? "Need more cash" : "Upgrade"}
        </button>
      </article>
    `;
  }).join("");

  elements.upgradeList.querySelectorAll("[data-upgrade-id]").forEach((node) => {
    node.addEventListener("click", () => {
      const upgrade = UPGRADES.find((item) => item.id === node.dataset.upgradeId);
      if (!upgrade || state.money < upgrade.cost || state[`${upgrade.id}Purchased`]) return;
      state.money -= upgrade.cost;
      state[`${upgrade.id}Purchased`] = true;
      upgrade.apply(state);
      logEvent("Office Upgrade", `${upgrade.label} installed for the production floor.`);
      renderStaticUI();
    });
  });
}

function renderStaticUI() {
  renderHud();
  renderDayNote();
  renderMissionConsole();
  renderSelectedAgent();
  renderTeamStrip();
  renderWorkFiles();
  renderActivityLog();
  renderPackages();
  renderUpgrades();
}

function formatClock(totalMinutes) {
  const minutes = Math.floor(totalMinutes % (24 * 60));
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
}

function distance(x1, y1, x2, y2) {
  return Math.hypot(x2 - x1, y2 - y1);
}

function jitter(seed) {
  let total = 0;
  for (let index = 0; index < seed.length; index += 1) {
    total += seed.charCodeAt(index);
  }
  return ((total % 5) - 2) * 0.13;
}

function tickDayForward(dt) {
  state.officeMinutes += dt * 14;
  if (state.officeMinutes >= 24 * 60) {
    state.day += 1;
    state.officeMinutes -= 24 * 60;
  }
}

function bindEvents() {
  QUICK_PROMPTS.forEach((prompt) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "prompt-chip";
    button.textContent = prompt.split(" ").slice(0, 4).join(" ");
    button.addEventListener("click", () => {
      elements.commandInput.value = prompt;
      elements.commandInput.focus();
    });
    elements.quickPrompts.appendChild(button);
  });

  elements.commandForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const command = elements.commandInput.value.trim();
    if (!command) return;
    queueWorkflow(command);
    elements.commandInput.value = "";
  });

  elements.speedButtons.forEach((button) => {
    button.addEventListener("click", () => {
      state.speedMultiplier = Number(button.dataset.speed || "1");
      elements.speedButtons.forEach((item) => item.classList.toggle("is-active", item === button));
    });
  });

  elements.pauseButton.addEventListener("click", () => {
    state.paused = !state.paused;
    elements.pauseButton.textContent = state.paused ? "Resume" : "Pause";
    logEvent("Mission Control", state.paused ? "Simulation paused." : "Simulation resumed.");
    renderStaticUI();
  });

  window.addEventListener("resize", () => {
    renderer.resize();
    renderer.draw(state, agents);
  });
}

let lastFrame = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000) * state.speedMultiplier;
  lastFrame = now;

  if (!state.paused) {
    state.now += dt;
    tickDayForward(dt);
    updateWorkflow();
    updateAgents(dt);
  }

  renderer.draw(state, agents);
  renderStaticUI();
  requestAnimationFrame(loop);
}

bindEvents();
renderer.resize();
logEvent("Office HUD", "Seven-agent office online. Waiting for a brief.");
renderStaticUI();
requestAnimationFrame(loop);

setTimeout(() => {
  queueWorkflow("Create a YouTube video about AI trends for startup founders");
}, 700);

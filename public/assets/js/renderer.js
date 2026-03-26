import { ROOM } from "./config.js";

export class OfficeRenderer {
  constructor(canvas, floatingLayer) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.floatingLayer = floatingLayer;
    this.layout = null;
  }

  resize() {
    const width = this.canvas.parentElement.clientWidth;
    const height = this.canvas.parentElement.clientHeight;
    const tileWidth = Math.min(
      (width * 2) / (ROOM.cols + ROOM.rows + 3),
      (height * 4) / (ROOM.cols + ROOM.rows + 7)
    );
    const tileHeight = tileWidth / 2;

    this.layout = {
      width,
      height,
      tileWidth,
      tileHeight,
      originX: width / 2,
      originY: 170
    };

    this.canvas.width = Math.floor(width * window.devicePixelRatio);
    this.canvas.height = Math.floor(height * window.devicePixelRatio);
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;
    this.ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
  }

  screenPoint(x, y, z = 0) {
    const { tileWidth, tileHeight, originX, originY } = this.layout;
    return {
      x: originX + (x - y) * (tileWidth / 2),
      y: originY + (x + y) * (tileHeight / 2) - z
    };
  }

  draw(state, agents) {
    const ctx = this.ctx;
    const { width, height } = this.layout;
    ctx.clearRect(0, 0, width, height);
    this.drawBackdrop();
    this.drawPlatform();
    this.drawWalls();
    this.drawPartitions();
    this.drawFurniture();
    this.drawAgents(state, agents);
    this.syncFloatingCards(state, agents);
  }

  drawBackdrop() {
    const { width, height } = this.layout;
    const ctx = this.ctx;
    const sky = ctx.createRadialGradient(width / 2, 130, 30, width / 2, height / 2, width / 1.35);
    sky.addColorStop(0, "rgba(255,255,255,0.95)");
    sky.addColorStop(0.28, "rgba(255,255,255,0.45)");
    sky.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);
  }

  drawPlatform() {
    const ctx = this.ctx;
    const depth = ROOM.platformDepth;
    const a = this.screenPoint(0, 0);
    const b = this.screenPoint(ROOM.cols, 0);
    const c = this.screenPoint(ROOM.cols, ROOM.rows);
    const d = this.screenPoint(0, ROOM.rows);

    ctx.beginPath();
    ctx.moveTo(d.x, d.y);
    ctx.lineTo(c.x, c.y);
    ctx.lineTo(c.x, c.y + depth);
    ctx.lineTo(d.x, d.y + depth);
    ctx.closePath();
    ctx.fillStyle = "#cfd6dd";
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(d.x, d.y);
    ctx.lineTo(d.x, d.y + depth);
    ctx.lineTo(a.x, a.y + depth);
    ctx.closePath();
    ctx.fillStyle = "#e2e8ed";
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(b.x, b.y);
    ctx.lineTo(c.x, c.y);
    ctx.lineTo(c.x, c.y + depth);
    ctx.lineTo(b.x, b.y + depth);
    ctx.closePath();
    ctx.fillStyle = "#b8c1ca";
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.lineTo(c.x, c.y);
    ctx.lineTo(d.x, d.y);
    ctx.closePath();
    ctx.fillStyle = "#eef3f7";
    ctx.fill();

    for (let x = 0; x < ROOM.cols; x += 1) {
      for (let y = 0; y < ROOM.rows; y += 1) {
        this.drawTile(x, y, (x + y) % 2 === 0 ? "#edf2f6" : "#e9eef2");
      }
    }
  }

  drawTile(x, y, fill) {
    const ctx = this.ctx;
    const center = this.screenPoint(x, y);
    const { tileWidth, tileHeight } = this.layout;
    ctx.beginPath();
    ctx.moveTo(center.x, center.y);
    ctx.lineTo(center.x + tileWidth / 2, center.y + tileHeight / 2);
    ctx.lineTo(center.x, center.y + tileHeight);
    ctx.lineTo(center.x - tileWidth / 2, center.y + tileHeight / 2);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = "rgba(152, 168, 183, 0.2)";
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  drawWalls() {
    const ctx = this.ctx;
    const wallHeight = ROOM.wallHeight;
    const a = this.screenPoint(0, 0);
    const b = this.screenPoint(ROOM.cols, 0);
    const c = this.screenPoint(ROOM.cols, ROOM.rows);

    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.lineTo(b.x, b.y - wallHeight);
    ctx.lineTo(a.x, a.y - wallHeight);
    ctx.closePath();
    const backWall = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
    backWall.addColorStop(0, "#e3a63a");
    backWall.addColorStop(1, "#ffdf7a");
    ctx.fillStyle = backWall;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(b.x, b.y);
    ctx.lineTo(c.x, c.y);
    ctx.lineTo(c.x, c.y - wallHeight);
    ctx.lineTo(b.x, b.y - wallHeight);
    ctx.closePath();
    const sideWall = ctx.createLinearGradient(b.x, b.y, c.x, c.y);
    sideWall.addColorStop(0, "#f2ca63");
    sideWall.addColorStop(1, "#d9a744");
    ctx.fillStyle = sideWall;
    ctx.fill();

    ctx.strokeStyle = "rgba(95, 56, 8, 0.24)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y - wallHeight);
    ctx.lineTo(b.x, b.y - wallHeight);
    ctx.lineTo(c.x, c.y - wallHeight);
    ctx.stroke();

    this.drawDoorOnBackWall(1.15, 26);
    this.drawWindowOnSideWall(8.6, 24);
  }

  drawDoorOnBackWall(offset, width) {
    const ctx = this.ctx;
    const base = this.screenPoint(offset, 0);
    ctx.save();
    ctx.translate(base.x - width / 2, base.y - 68);
    ctx.fillStyle = "#f4f7fb";
    ctx.fillRect(0, 0, width, 64);
    ctx.strokeStyle = "rgba(47, 66, 85, 0.28)";
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, width, 64);
    ctx.fillStyle = "rgba(47, 66, 85, 0.32)";
    ctx.fillRect(5, 5, width - 10, 54);
    ctx.restore();
  }

  drawWindowOnSideWall(offset, width) {
    const ctx = this.ctx;
    const base = this.screenPoint(ROOM.cols, offset);
    ctx.save();
    ctx.translate(base.x - width / 2, base.y - 66);
    ctx.fillStyle = "#f4f7fb";
    ctx.fillRect(0, 0, width, 60);
    ctx.strokeStyle = "rgba(47, 66, 85, 0.24)";
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, width, 60);
    ctx.fillStyle = "rgba(134, 215, 245, 0.62)";
    ctx.fillRect(4, 4, width - 8, 52);
    ctx.restore();
  }

  drawPartitions() {
    this.drawPartitionBox(4.2, 0.8, 2.5, 2.4, "#8f2f28", "#b5453e");
    this.drawPartitionBox(6.8, 1.1, 1.4, 2.1, "#93423b", "#b85449");
  }

  drawPartitionBox(x, y, w, h, side, top) {
    const ctx = this.ctx;
    const lift = 58;
    const a = this.screenPoint(x, y);
    const b = this.screenPoint(x + w, y);
    const c = this.screenPoint(x + w, y + h);
    const d = this.screenPoint(x, y + h);

    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.lineTo(b.x, b.y - lift);
    ctx.lineTo(a.x, a.y - lift);
    ctx.closePath();
    ctx.fillStyle = side;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(d.x, d.y);
    ctx.lineTo(d.x, d.y - lift);
    ctx.lineTo(a.x, a.y - lift);
    ctx.closePath();
    ctx.fillStyle = "#7c2721";
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(a.x, a.y - lift);
    ctx.lineTo(b.x, b.y - lift);
    ctx.lineTo(c.x, c.y - lift);
    ctx.lineTo(d.x, d.y - lift);
    ctx.closePath();
    ctx.fillStyle = top;
    ctx.fill();
  }

  drawFurniture() {
    const deskPositions = [
      [2.4, 5.2],
      [4.8, 5.5],
      [7.9, 5.0],
      [2.7, 7.0],
      [5.8, 7.3],
      [8.7, 7.1],
      [4.1, 8.6],
      [7.0, 8.8]
    ];
    deskPositions.forEach(([x, y]) => this.drawDesk(x, y));
    this.drawMeetingTable(5.5, 3.6);
    this.drawSofa(0.9, 6.4, "#7b9254");
    this.drawSofa(10.3, 2.2, "#97bb68");
    this.drawBeanBag(0.8, 7.6, "#ab73ff");
    this.drawBeanBag(9.4, 2.4, "#bb8bff");
    this.drawArcade(2.2, 2.3);
    this.drawShelf(6.2, 0.55);
  }

  drawDesk(x, y) {
    const ctx = this.ctx;
    const top = this.screenPoint(x, y, 18);
    const front = this.screenPoint(x, y);
    const width = 52;
    const depth = 24;

    ctx.fillStyle = "rgba(78, 53, 34, 0.12)";
    ctx.beginPath();
    ctx.ellipse(front.x + 6, front.y + 20, 40, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ebc6a0";
    this.roundRect(top.x - width / 2, top.y - depth / 2, width, depth, 6, true);
    ctx.fillStyle = "#8b6846";
    ctx.fillRect(top.x - width / 2 + 4, top.y + depth / 2 - 1, 5, 22);
    ctx.fillRect(top.x + width / 2 - 9, top.y + depth / 2 - 1, 5, 22);

    ctx.fillStyle = "#2e3137";
    this.roundRect(top.x - 18, top.y - 10, 20, 14, 3, true);
    ctx.fillStyle = "#41454e";
    ctx.fillRect(top.x - 10, top.y + 2, 4, 8);

    ctx.fillStyle = "#5d5b90";
    ctx.beginPath();
    ctx.ellipse(top.x + 25, top.y + 6, 10, 14, -0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(top.x + 18, top.y + 5, 5, 18);
  }

  drawMeetingTable(x, y) {
    const ctx = this.ctx;
    const p = this.screenPoint(x, y, 20);
    ctx.fillStyle = "#d7b190";
    this.roundRect(p.x - 36, p.y - 12, 72, 28, 8, true);
    ctx.fillStyle = "#9a724f";
    ctx.fillRect(p.x - 28, p.y + 12, 6, 24);
    ctx.fillRect(p.x + 22, p.y + 12, 6, 24);
  }

  drawSofa(x, y, color) {
    const ctx = this.ctx;
    const p = this.screenPoint(x, y, 12);
    ctx.fillStyle = "rgba(63, 88, 104, 0.1)";
    ctx.beginPath();
    ctx.ellipse(p.x + 6, p.y + 16, 30, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color;
    this.roundRect(p.x - 28, p.y - 6, 56, 24, 8, true);
    ctx.fillStyle = "rgba(255,255,255,0.14)";
    this.roundRect(p.x - 20, p.y - 2, 40, 16, 6, true);
  }

  drawBeanBag(x, y, color) {
    const ctx = this.ctx;
    const p = this.screenPoint(x, y, 8);
    ctx.fillStyle = "rgba(63, 88, 104, 0.12)";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 12, 22, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 18, 14, -0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  drawArcade(x, y) {
    const ctx = this.ctx;
    const p = this.screenPoint(x, y, 38);
    ctx.fillStyle = "#d5544a";
    this.roundRect(p.x - 16, p.y - 36, 32, 46, 6, true);
    ctx.fillStyle = "#3c2b2d";
    ctx.fillRect(p.x - 10, p.y - 24, 20, 16);
  }

  drawShelf(x, y) {
    const ctx = this.ctx;
    const p = this.screenPoint(x, y, 48);
    ctx.fillStyle = "#7b5039";
    ctx.fillRect(p.x - 16, p.y - 30, 32, 50);
    ctx.fillStyle = "#c6d567";
    ctx.fillRect(p.x - 12, p.y - 24, 24, 5);
    ctx.fillStyle = "#6ab0ff";
    ctx.fillRect(p.x - 12, p.y - 12, 20, 5);
  }

  drawAgents(state, agents) {
    const ctx = this.ctx;
    const time = state.now;
    const sorted = [...agents].sort((a, b) => a.x + a.y - (b.x + b.y));
    sorted.forEach((agent) => {
      const p = this.screenPoint(agent.x, agent.y, 12);
      const bob =
        agent.status === "walking"
          ? Math.sin(time * 14 + agent.x * 1.7) * 3
          : agent.status === "working"
            ? Math.sin(time * 7 + agent.y * 1.2) * 1.4
            : 0;

      ctx.fillStyle = "rgba(20, 31, 45, 0.14)";
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 18, 13, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      if (state.selectedAgentId === agent.id) {
        ctx.strokeStyle = "rgba(74, 121, 255, 0.4)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 18, 18, 10, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = "#2a2d35";
      ctx.fillRect(p.x - 5, p.y + 8 + bob, 3, 12);
      ctx.fillRect(p.x + 2, p.y + 8 + bob, 3, 12);

      ctx.fillStyle = agent.color;
      this.roundRect(p.x - 10, p.y - 6 + bob, 20, 18, 6, true);

      ctx.fillStyle = "#f5d6b1";
      ctx.beginPath();
      ctx.arc(p.x, p.y - 12 + bob, 9, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#8d5f2a";
      ctx.beginPath();
      ctx.arc(p.x, p.y - 15 + bob, 9, Math.PI, 0);
      ctx.fill();

      if (agent.status === "working") {
        ctx.fillStyle = "rgba(35, 177, 93, 0.9)";
        ctx.beginPath();
        ctx.arc(p.x + 16, p.y - 16, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  syncFloatingCards(state, agents) {
    this.floatingLayer.innerHTML = "";
    const workflow = state.activeWorkflow;
    const steps = workflow ? workflow.steps : [];

    agents.forEach((agent) => {
      const activeStep = steps.find((step) => step.id === agent.stepId);
      if (!activeStep && agent.bubbleTimer <= 0 && state.selectedAgentId !== agent.id) {
        return;
      }
      const p = this.screenPoint(agent.x, agent.y, 26);
      const card = document.createElement("div");
      card.className = "office-floating-card";
      card.style.left = `${p.x}px`;
      card.style.top = `${p.y}px`;
      const title = activeStep ? `${agent.short} · ${activeStep.taskLabel}` : `${agent.short}`;
      const subtitle = activeStep ? activeStep.bubble : agent.bubble;
      const progress =
        activeStep && activeStep.status === "working"
          ? Math.round(activeStep.progress * 100)
          : activeStep && activeStep.status === "moving"
            ? 16
            : 0;
      card.innerHTML = `
        <strong>${title}</strong>
        <span>${subtitle}</span>
        ${activeStep ? `<div class="office-floating-progress"><i style="width:${progress}%"></i></div>` : ""}
      `;
      this.floatingLayer.appendChild(card);
    });
  }

  roundRect(x, y, width, height, radius, fill) {
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + width, y, x + width, y + height, radius);
    ctx.arcTo(x + width, y + height, x, y + height, radius);
    ctx.arcTo(x, y + height, x, y, radius);
    ctx.arcTo(x, y, x + width, y, radius);
    ctx.closePath();
    if (fill) ctx.fill();
  }
}

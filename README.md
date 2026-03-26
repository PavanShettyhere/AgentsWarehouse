# AgentsWarehouse

AI-powered content production office with a tycoon-style interface. Users submit one high-level brief, then watch a team of specialized agents move through a virtual office, hand work off to each other, and produce concrete content assets.

![Content Creation Office Preview](docs/images/office-preview.svg)

## Overview

This project is built as a browser-based simulation that combines:

- A centered isometric office inspired by management and tycoon games
- Seven specialized AI worker roles with visible movement and task handoffs
- Real work artifacts for strategy, research, writing, design, editing, publishing, and analytics
- A game-like HUD for cash flow, office efficiency, productivity, queue depth, and upgrades
- A modular front-end structure designed to be swapped later with real backend agent orchestration

## Why this project exists

Most AI content tools feel like forms and output boxes. This project makes the pipeline visible. The office does not just show status. It simulates who is doing the work, where the handoffs happen, and what artifacts are being created at each stage.

## Product Direction

The target experience is:

1. The user enters a single business-level brief.
2. The strategist converts that into a campaign direction.
3. Research, writing, design, editing, publishing, and analytics execute in sequence with visible transitions.
4. The user sees both the simulation and the actual content package being assembled.

## Current UI

![Workflow and UI Map](docs/images/workflow-map.svg)

What is already implemented:

- Centered office board with a raised room platform, warm walls, partitions, desks, lounge furniture, and faux-3D layout
- Seven animated agents with individual roles, personalities, movement, idle states, and live task bubbles
- Queueable mission briefs
- Real workbench outputs for each step of the pipeline
- Live agent handoff log
- Final package panel with compiled deliverables
- Simple office upgrade loop

## Agent Roles

### 1. Strategist Agent
- Defines the mission and audience
- Builds the campaign brief
- Frames the commercial angle

### 2. Research Agent
- Collects keyword clusters and research angles
- Surfaces evidence and positioning inputs
- Hands structured findings to the writer

### 3. Script Writer Agent
- Turns research into titles, hooks, narrative beats, and calls to action
- Produces a usable draft rather than just a status message

### 4. Designer Agent
- Defines the visual system
- Creates thumbnail and UI direction
- Pushes for stronger visual clarity

### 5. Video Editor Agent
- Blocks timeline and pacing
- Plans retention devices and cut structure

### 6. Publisher Agent
- Builds the release package
- Prepares distribution assets and quality checks

### 7. Analytics Agent
- Forecasts performance
- Suggests optimization loops and follow-up tests

## Work Artifacts Generated

For each mission, the office currently produces:

- Campaign Strategy Brief
- Research Packet
- Script Draft
- Visual Direction Board
- Edit Timeline Plan
- Distribution Package
- Performance Forecast
- Final Compiled Package

## Tech Stack

- HTML
- CSS
- Vanilla JavaScript with ES modules
- Canvas rendering for the office scene
- Lightweight Node.js static server

## Project Structure

```text
AgentsWarehouse/
|-- public/
|   |-- index.html
|   `-- assets/
|       |-- js/
|       |   |-- config.js
|       |   |-- workflow.js
|       |   |-- renderer.js
|       |   `-- main.js
|       `-- styles/
|           `-- main.css
|-- docs/
|   `-- images/
|       |-- office-preview.svg
|       `-- workflow-map.svg
|-- server.js
|-- package.json
`-- README.md
```

## Module Breakdown

### `public/index.html`
- Main app shell
- Centered simulation layout
- Mission console, team strip, workbench, package panel

### `public/assets/styles/main.css`
- Tycoon-inspired page styling
- Centering and layout rules
- Floating cards, HUD cards, team panels, responsive behavior

### `public/assets/js/config.js`
- Agent definitions
- Room and station coordinates
- Quick prompts and upgrade definitions

### `public/assets/js/workflow.js`
- Workflow construction
- Role-specific output generation
- Final package compilation

### `public/assets/js/renderer.js`
- Canvas-based room rendering
- Faux-isometric platform, walls, furniture, and agents
- Floating in-office work cards

### `public/assets/js/main.js`
- Main simulation loop
- State management
- Task queueing, handoffs, movement, and UI updates

## How to Run

```bash
node server.js
```

Open:

```text
http://localhost:4173
```

## Development Notes

- The current app is intentionally dependency-light.
- The simulation is front-end driven and uses generated artifacts as stand-ins for real backend agent responses.
- The architecture is ready to evolve into a real orchestration system with APIs, persistent memory, WebSockets, and model-backed worker roles.

## Recommended Next Steps

- Replace generated artifacts with real LLM agent calls
- Persist mission history and files
- Add click-to-open workstations inside the office
- Upgrade character art from simple rendered figures to sprite-based workers
- Add saving, loading, and office progression systems
- Introduce multi-user monitoring or supervisory controls

## Status

This repository currently contains a polished prototype focused on:

- Visual direction
- Interaction flow
- File structure
- Agent workflow simulation

The next stage is backend-connected autonomous execution.

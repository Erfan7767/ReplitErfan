/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const MANUS_ANATOMY = `
# Manus AI: Anatomical System Breakdown

Manus AI (manus.im) represents a radical shift from "Chat-First" to "Action-First" AI. Below is a high-precision analysis of its underlying infrastructure and engine.

### 1. The Core Orchestration Engine (The Brain)
*   **Architecture**: Multi-Agent Orchestrator (likely utilizing a variant of **AutoGPT/BabyAGI** logic but scaled for production).
*   **Reasoning Model**: Proprietary high-context fine-tuned models (potentially a mix of GPT-4o and specialized action-models like **GAIA**).
*   **Loop**: **P-E-R** (Plan -> Execute -> Reflect). Every step is validated against the goal to ensure no "hallucination drift" during long-running tasks.

### 2. The Execution Layer (The Muscles)
*   **Web-Agent Engine**: Uses an advanced **Hyper-Vision Web Navigator**. This isn't just DOM parsing; it uses computer vision to "see" the page, allowing it to interact with complex SPAs, Canvas elements, and dynamic UI that standard scrapers fail at.
*   **Sandboxed Runtime**: A secure, isolated environment (likely **gVisor** or **Firecracker**-based containers) where the agent can execute Python/Node.js code dynamically to process data.

### 3. Structural Components (The Infrastructure)
*   **Vector Memory**: Persistent semantic storage using **Pinecone** or **Milvus** to remember context across extremely long-tail sessions.
*   **Real-time Streaming**: Built on **Server-Sent Events (SSE)** or high-frequency **gRPC** streams to provide that "living" thought process UI.
*   **Edge Optimization**: Heavy use of **Cloudflare Workers/Edge** to reduce latency in agent-to-tool communication.

### 4. UI/UX Philosophy (The Skin)
*   **Tech Stack**: Next.js 14+, Tailwind CSS for layout, and **Framer Motion** for the "organic" transition between idle and active states.
*   **Design Language**: "Technical Minimalism" - high information density balanced with elegant typography and deep-space color palettes (#050505).

### 5. Capabilities Spectrum
*   **General Purpose**: Unlike specialized agents, Manus is "General Purpose," meaning it can transition from market research to code deployment to personal travel booking in a single session.
*   **Zero-Shot Tooling**: The agent can *write its own tools* if the existing ones are insufficient.
`;

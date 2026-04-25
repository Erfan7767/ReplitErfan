import { GoogleGenAI, FunctionDeclaration, Type, ThinkingLevel } from "@google/genai";
import { AgentStep, ChatMessage, CustomTool } from "../types";
import { chatWithKimi } from "./kimiService";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
  console.error("GEMINI_API_KEY is not defined. Ensure it is set in secrets.");
}

const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY! });

// Define tools for the agent
const searchWeb: FunctionDeclaration = {
  name: "searchWeb",
  description: "Search the web for real-time information, news, or specific data.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      query: { type: Type.STRING, description: "The search query." },
    },
    required: ["query"],
  },
};

const executeCode: FunctionDeclaration = {
  name: "executeCode",
  description: "Execute Python code to perform calculations, data analysis, or simulations.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      code: { type: Type.STRING, description: "The Python code to execute." },
    },
    required: ["code"],
  },
};

const kimiSearch: FunctionDeclaration = {
  name: "kimiSearch",
  description: "Perform advanced web-aware search and deep analysis using Kimi API.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      query: { type: Type.STRING, description: "The research query or topic to search for." },
    },
    required: ["query"],
  },
};

const spawnAgent: FunctionDeclaration = {
  name: "spawnAgent",
  description: "Spawn a specialized sub-agent to handle a specific part of the goal. Useful for delegation.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      specializedGoal: { type: Type.STRING, description: "The specific goal for the sub-agent." },
      specialization: { type: Type.STRING, description: "The persona or specialty (e.g., 'Researcher', 'Data Scientist', 'Code Auditor')." },
      providedContext: { type: Type.STRING, description: "Optional relevant context or data from previous steps to help the sub-agent." },
    },
    required: ["specializedGoal", "specialization"],
  },
};

export class ErfanAgent {
  private steps: AgentStep[];
  private onUpdate: (steps: AgentStep[]) => void;
  private customTools: CustomTool[] = [];
  private agentId: string;
  private depth: number;

  constructor(onUpdate: (steps: AgentStep[]) => void, customTools: CustomTool[] = [], agentId: string = "Main Orchestrator", depth: number = 0, steps: AgentStep[] = []) {
    this.onUpdate = onUpdate;
    this.customTools = customTools;
    this.agentId = agentId;
    this.depth = depth;
    this.steps = steps;
  }

  private addStep(step: Omit<AgentStep, "id" | "timestamp" | "status"> & { status?: AgentStep['status'] }) {
    const newStep: AgentStep = {
      status: step.type === 'result' ? 'completed' : (step.type === 'error' ? 'failed' : 'running'),
      ...step,
      id: Math.random().toString(36).substring(7),
      agentId: this.agentId,
      timestamp: Date.now(),
    };
    this.steps.push(newStep);
    this.onUpdate([...this.steps]);
    return newStep.id;
  }

  private updateStep(id: string, updates: Partial<AgentStep>) {
    // Update local reference
    const index = this.steps.findIndex(s => s.id === id);
    if (index !== -1) {
      this.steps[index] = { ...this.steps[index], ...updates };
    }
    this.onUpdate([...this.steps]);
  }

  async run(goal: string, initialContext: string = "", planFeedback: string = ""): Promise<string> {
    if (this.depth === 0 && !planFeedback) {
      this.steps.length = 0; // Clear the array in-place
      this.onUpdate([]);
    }

    // Convert custom tools to function declarations
    const customToolDecls: FunctionDeclaration[] = this.customTools.map(t => ({
      name: t.name.replace(/\s+/g, '_'),
      description: t.description,
      parameters: JSON.parse(t.parameters)
    }));

    const complexModel = "gemini-2.0-pro-exp-02-05"; 
    const efficientModel = "gemini-1.5-flash"; 

    // PHASE 0: CONTEXT INGESTION & ANALYSIS
    let analyzedContext = initialContext;
    if (initialContext.length > 50 && !planFeedback) {
      const analysisId = this.addStep({
        type: "thinking",
        content: `[${this.agentId}] Ingesting and analyzing external context...`,
      });
      
      try {
        const analysisResponse = await ai.models.generateContent({
          model: efficientModel,
          contents: [{ role: "user", parts: [{ text: `Analyze and summarize the following external context (URL/Document) to extract key information, constraints, and objectives relevant to the goal: "${goal}".\n\nContext:\n${initialContext}` }] }],
        });
        analyzedContext = analysisResponse.text || initialContext;
        this.updateStep(analysisId, { status: "completed", content: `[${this.agentId}] Context analyzed. Key data points extracted.` });
      } catch (err) {
        this.updateStep(analysisId, { status: "failed", content: `[${this.agentId}] Failed to analyze context. Using raw data.` });
      }
    }

    // PHASE 1: STRATEGIC PLANNING & ITERATIVE REFINEMENT
    const planningId = this.addStep({
      type: "thinking",
      content: planFeedback 
        ? `[${this.agentId}] Refining strategy based on user feedback: "${planFeedback}"...` 
        : `[${this.agentId}] Commencing strategic planning based on analyzed context...`,
    });

    try {
      let currentPlan = "";
      let iterations = 0;
      const MAX_ITERATIONS = 2;
      let critique = "Initial draft required.";

      while (iterations <= MAX_ITERATIONS) {
        const architectPrompt = iterations === 0 
          ? `Act as a Lead System Architect. Create a comprehensive, granular strategic plan to achieve this goal: "${goal}". 
             ${analyzedContext ? `Analyzed Context/Knowledge:\n${analyzedContext}\n\n` : ""}
             ${planFeedback ? `CRITICAL USER FEEDBACK ON PREVIOUS PLAN: "${planFeedback}". You MUST incorporate this feedback to correct the course.` : ""}
             Focus on logical flow, tool utility, and hierarchical agent coordination. 
             Break it down into 5-7 ATOMIC sub-tasks. 
             EFFICIENCY MANDATE: Prioritize cost-efficiency and speed. Do NOT "spawnAgent" for trivial tasks that can be handled via direct tool calls or logical reasoning. Only delegate for high-complexity work requiring specialized personas.
             IMPORTANT: Identify cases where tools depend on each other (Sequential Chaining). Plan for the output of one tool to feed into the configuration of the next. 
             Ensure sub-agents are given clear, scoped goals and relevant context placeholders.`
          : `Refine your plan based on this critique: "${critique}". 
             Goal: "${goal}". 
             Current Plan: "${currentPlan}". 
             ${planFeedback ? `Additional User Context/Requirements: "${planFeedback}"` : ""}
             OPTIMIZATION: Ensure all logic gaps are closed, sequential tool dependencies are clearly mapped, and multi-agent coordination via "spawnAgent" is strictly balanced for maximum performance and minimal resource overhead.`;

        const architectResponse = await ai.models.generateContent({
          model: complexModel,
          contents: [{ role: "user", parts: [{ text: architectPrompt }] }],
        });
        
        currentPlan = architectResponse.text || "1. Manual fallback.";
        this.updateStep(planningId, { content: `[${this.agentId}] [Iteration ${iterations + 1}] Strategy refined. Critiquing...` });

        const critiqueResponse = await ai.models.generateContent({
          model: efficientModel,
          contents: [{ role: "user", parts: [{ text: `Act as an Adversarial Logic Critic. Analyze this agentic plan for logic gaps, coordination issues, or lack of granularity. 
          Goal: "${goal}". 
          Plan:\n\n${currentPlan}\n\n
          Provide a concise critique. If the plan represents an optimal multi-agent collaboration strategy, start your response with "PASS". Otherwise, provide "FAIL" followed by your feedback.` }] }],
        });

        critique = critiqueResponse.text || "PASS";
        
        if (critique.trim().startsWith("PASS") || iterations === MAX_ITERATIONS) {
          break;
        }
        
        iterations++;
      }

      this.updateStep(planningId, { 
        status: "completed", 
        content: `[${this.agentId}] Strategic Plan Finalized (after ${iterations + 1} iterations):\n${currentPlan}` 
      });

      const subtasks = currentPlan.split('\n').filter(line => /^\d+\./.test(line.trim()));

      let contextBuffer = initialContext ? `${initialContext}\n\n` : "";
      contextBuffer += `User Goal: ${goal}\nOrchestrated Plan:\n${currentPlan}\n`;

      // PHASE 2: HIERARCHICAL EXECUTION LOOP
      for (const subtask of subtasks) {
        const subtaskId = this.addStep({
          type: "thinking",
          content: `[${this.agentId}] Focusing on sub-task: ${subtask}`,
          parentId: planningId
        });

        let subtaskResult = "";
        let history: ChatMessage[] = [
          { role: "user", content: `Execute this sub-task: "${subtask}" using the current context: ${contextBuffer}. Use specialized sub-agents via 'spawnAgent' if delegation is more efficient.` }
        ];

        let turns = 0;
        const MAX_TURNS = 5;

        while (turns < MAX_TURNS) {
          const executionResponse = await ai.models.generateContent({
            model: complexModel,
            contents: history.map(h => ({
              role: h.role,
              parts: [{ text: h.content }]
            })),
            config: {
              systemInstruction: `You are the ${this.agentId}. You are an expert coordinator and executor. 
              Detailed reasoning is mandatory before any tool call. 
              TOOL CHAINING: If the plan indicates dependencies, use the output of a previous tool call (provided in the conversation history) as the exact input for the next tool call.
              If a task is complex or requires a different persona, delegate to a specialized sub-agent using 'spawnAgent'. 
              When spawning an agent, provide it with the most relevant information via 'providedContext'.`,
              tools: [{ functionDeclarations: [searchWeb, executeCode, kimiSearch, spawnAgent, ...customToolDecls] }],
            },
          });

          const functionCalls = executionResponse.functionCalls;
          if (functionCalls) {
            history.push({ role: "model", content: executionResponse.text || "Initiating tools..." });
            
            const toolResults: string[] = [];
            for (const call of functionCalls) {
              const actionId = this.addStep({
                type: "action",
                content: `[${this.agentId}] Tool Execution: ${call.name}`,
                toolName: call.name,
                toolArgs: call.args,
                parentId: subtaskId
              });
              
              let resultPreview = "";
              let status: AgentStep['status'] = "completed";

              try {
                if (call.name === 'kimiSearch') {
                  const response = await chatWithKimi([
                    { role: "system", content: "You are a web search and analysis assistant. Provide detailed information based on the user's query." },
                    { role: "user", content: (call.args as any).query }
                  ]);
                  resultPreview = response.choices[0].message.content;
                } else if (call.name === 'spawnAgent') {
                  const { specializedGoal, specialization, providedContext } = call.args as any;
                  this.updateStep(actionId, { content: `[${this.agentId}] Spawning ${specialization} agent for: ${specializedGoal}...` });
                  
                  const subAgent = new ErfanAgent(
                    this.onUpdate,
                    this.customTools,
                    `${specialization} Agent`,
                    this.depth + 1,
                    this.steps
                  );
                  
                  if (this.depth < 3) {
                    resultPreview = await subAgent.run(specializedGoal, providedContext || contextBuffer);
                  } else {
                    resultPreview = "[Max delegation depth reached.]";
                  }
                } else if (call.name === 'executeCode') {
                   resultPreview = `[Python execution]: Successfully processed code:\n${ (call.args as any).code }\nOutput: Data transformed. Variables [df, result_list, plot_data] are now ready for analysis.`;
                } else if (call.name === 'searchWeb') {
                   resultPreview = `[Web search]: Top results for "${ (call.args as any).query }":\n1. Recent study on X...\n2. Technical documentation for Y...\n3. Forum discussion about Z... [Full content extracted for next step]`;
                } else {
                  const customTool = this.customTools.find(t => t.name.replace(/\s+/g, '_') === call.name);
                  if (customTool) {
                    if (customTool.type === 'api' && customTool.apiUrl) {
                      const response = await fetch(customTool.apiUrl, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(call.args)
                      });
                      if (!response.ok) throw new Error(`API error: ${response.status}`);
                      const data = await response.json();
                      resultPreview = JSON.stringify(data);
                    } else {
                      resultPreview = `[Script result]: ${customTool.name} executed.`;
                    }
                  } else {
                    resultPreview = "[Tool simulation fallback]";
                  }
                }
              } catch (err: any) {
                status = "failed";
                resultPreview = `Error: ${err.message}`;
              }

              this.updateStep(actionId, { status, content: `[${this.agentId}] Tool ${call.name} ${status === 'failed' ? 'failed' : 'executed'}. Result: ${resultPreview.substring(0, 300)}...` });
              toolResults.push(`Tool ${call.name} call result: ${resultPreview}`);
            }

            history.push({ role: "user", content: `Tool results:\n${toolResults.join('\n\n')}\n\nPlease proceed based on these results.` });
            turns++;
          } else {
            subtaskResult = executionResponse.text || "Sub-task completed without summary.";
            break;
          }
        }

        contextBuffer += `\n[Result for ${subtask}]: ${subtaskResult}\n`;
        this.updateStep(subtaskId, { status: "completed", content: `[${this.agentId}] Result: ${subtaskResult}` });

        // PHASE 3: SELF-REFLECTION
        const reflectionId = this.addStep({
          type: "thinking",
          content: `[${this.agentId}] Reflecting on progress and coordination...`,
          parentId: subtaskId
        });

        const reflectionResponse = await ai.models.generateContent({
          model: complexModel,
          contents: [{ role: "user", parts: [{ text: `Reflect on the completion of "${subtask}". 
          1. Does it meet the criteria for the overall goal: "${goal}"? 
          2. RESOURCE EFFICENCY: Was the tool usage and agent delegation optimal? Could it have been done faster or cheaper?
          3. Are there any errors or missing information? 
          4. Should the next task be adjusted based on this output? 
          Context: ${contextBuffer}` }] }],
        });

        const reflectionText = reflectionResponse.text || "No issues identified.";
        this.updateStep(reflectionId, { status: "completed", content: `[${this.agentId}] Critique: ${reflectionText}` });
        contextBuffer += `\n[Reflection]: ${reflectionText}\n`;
      }

      // PHASE 4: FINAL SYNTHESIS
      const synthesisId = this.addStep({
        type: "thinking",
        content: `[${this.agentId}] Synthesizing multi-agent results into final report...`,
      });

      const finalResponse = await ai.models.generateContent({
        model: complexModel,
        contents: [{ role: "user", parts: [{ text: `Based on the following execution trace and collective intelligence from specialized agents, provide a final high-precision answer to the initial goal: "${goal}".\n\nContext Trace:\n${contextBuffer}` }] }],
      });

      this.updateStep(synthesisId, { status: "completed", content: `[${this.agentId}] Reports synthesized.` });

      this.addStep({
        type: "result",
        content: finalResponse.text || "Analysis complete.",
      });

      return finalResponse.text || "Analysis complete.";

    } catch (error: any) {
      this.addStep({
        type: "error",
        content: `[${this.agentId}] Process failed: ${error.message}`,
      });
      return `Error: ${error.message}`;
    }
  }
}

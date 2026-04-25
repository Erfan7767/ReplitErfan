/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface AgentStep {
  id: string;
  agentId?: string;
  type: 'thinking' | 'action' | 'result' | 'error';
  status: 'pending' | 'running' | 'completed' | 'failed';
  content: string;
  toolName?: string;
  toolArgs?: any;
  timestamp: number;
  parentId?: string;
}

export interface CustomTool {
  id: string;
  name: string;
  description: string;
  parameters: string; // JSON string of parameters
  code?: string; // For execution tools
  apiUrl?: string; // For API tools
  type: 'script' | 'api';
}

export interface ToolChainStep {
  toolId: string;
  sourceMapping: { [targetParam: string]: string }; // Maps target param to source output property name or "PREVIOUS_OUTPUT"
}

export interface ToolChain {
  id: string;
  name: string;
  description: string;
  steps: ToolChainStep[];
}

export interface AgentState {
  isBusy: boolean;
  steps: AgentStep[];
  goal: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system' | 'model';
  content: string;
  timestamp?: number;
}

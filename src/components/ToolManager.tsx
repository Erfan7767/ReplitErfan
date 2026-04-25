/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Plus, Trash2, Code, Globe, Save, X, Link, ArrowRight, Settings, Workflow, Cpu } from 'lucide-react';
import { CustomTool, ToolChain, ToolChainStep } from '../types';
import { cn } from '../lib/utils';

interface ToolManagerProps {
  tools: CustomTool[];
  onAddTool: (tool: CustomTool) => void;
  onRemoveTool: (id: string) => void;
  chains: ToolChain[];
  onAddChain: (chain: ToolChain) => void;
  onRemoveChain: (id: string) => void;
}

export const ToolManager: React.FC<ToolManagerProps> = ({ 
  tools, onAddTool, onRemoveTool, 
  chains, onAddChain, onRemoveChain 
}) => {
  const [isAddingTool, setIsAddingTool] = useState(false);
  const [isAddingChain, setIsAddingChain] = useState(false);
  
  const [newTool, setNewTool] = useState<Partial<CustomTool>>({
    name: '',
    description: '',
    parameters: '{\n  "type": "OBJECT",\n  "properties": {\n    "query": { "type": "STRING", "description": "Search query" }\n  },\n  "required": ["query"]\n}',
    type: 'api',
    apiUrl: ''
  });

  const [newChain, setNewChain] = useState<Partial<ToolChain>>({
    name: '',
    description: '',
    steps: []
  });

  const handleSaveTool = () => {
    if (newTool.name && newTool.description && newTool.parameters) {
      onAddTool({
        ...newTool as CustomTool,
        id: Math.random().toString(36).substring(7)
      });
      setIsAddingTool(false);
      setNewTool({
        name: '',
        description: '',
        parameters: '{\n  "type": "OBJECT",\n  "properties": {\n    "query": { "type": "STRING", "description": "Search query" }\n  },\n  "required": ["query"]\n}',
        type: 'api',
        apiUrl: ''
      });
    }
  };

  const handleSaveChain = () => {
    if (newChain.name && newChain.description && newChain.steps && newChain.steps.length > 0) {
      onAddChain({
        ...newChain as ToolChain,
        id: Math.random().toString(36).substring(7)
      });
      setIsAddingChain(false);
      setNewChain({ name: '', description: '', steps: [] });
    }
  };

  const addStepToChain = () => {
    if (tools.length > 0) {
      const firstTool = tools[0];
      const sourceMapping: { [key: string]: string } = {};
      
      try {
        const params = JSON.parse(firstTool.parameters);
        if (params.properties) {
          Object.keys(params.properties).forEach(key => {
            sourceMapping[key] = 'PREVIOUS_OUTPUT'; // Default mapping
          });
        }
      } catch (err) {
        console.error("Invalid tool parameters", err);
      }

      setNewChain({
        ...newChain,
        steps: [...(newChain.steps || []), { toolId: firstTool.id, sourceMapping }]
      });
    }
  };

  return (
    <div className="space-y-8">
      {/* Custom Tools Section */}
      <div className="space-y-5">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <Settings className="w-3.5 h-3.5 text-white/30" />
            <h3 className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em]">Custom Intelligence</h3>
          </div>
          <button 
            onClick={() => setIsAddingTool(true)}
            className="w-6 h-6 flex items-center justify-center rounded-lg bg-white/5 hover:bg-brand/10 text-brand-light transition-all border border-transparent hover:border-brand/20"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2.5">
          {tools.map(tool => (
            <div key={tool.id} className="group flex items-center justify-between p-3.5 rounded-2xl glass border-white/5 hover:border-brand/30 transition-all duration-300">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-brand/10 border border-brand/10 flex items-center justify-center text-brand-light group-hover:bg-brand/20 transition-all">
                  {tool.type === 'api' ? <Globe className="w-5 h-5" /> : <Code className="w-5 h-5" />}
                </div>
                <div>
                  <div className="text-sm font-bold text-white/90 group-hover:text-white transition-colors">{tool.name}</div>
                  <div className="text-[10px] text-white/30 truncate max-w-[140px] uppercase font-bold tracking-wider mt-0.5">{tool.description}</div>
                </div>
              </div>
              <button 
                onClick={() => onRemoveTool(tool.id)}
                className="p-2 opacity-0 group-hover:opacity-100 hover:bg-red-500/10 rounded-lg text-white/20 hover:text-red-500 transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}

          {tools.length === 0 && !isAddingTool && (
            <div className="text-center py-6 px-4 rounded-3xl border border-dashed border-white/5 group">
              <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-3 text-white/10 group-hover:text-white/20 transition-colors">
                <Cpu className="w-5 h-5" />
              </div>
              <p className="text-[10px] text-white/20 uppercase tracking-[0.15em] font-bold">Awaiting tool integration</p>
            </div>
          )}
        </div>
      </div>

      {/* Tool Chains Section */}
      <div className="space-y-5">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <Workflow className="w-3.5 h-3.5 text-white/30" />
            <h3 className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em]">Workflow Orchestration</h3>
          </div>
          <button 
            onClick={() => setIsAddingChain(true)}
            className={cn(
              "w-6 h-6 flex items-center justify-center rounded-lg transition-all border border-transparent",
              tools.length > 0 ? "bg-white/5 hover:bg-purple-500/10 text-purple-400 hover:border-purple-500/20" : "text-white/5 cursor-not-allowed"
            )}
            disabled={tools.length === 0}
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2.5">
          {chains.map(chain => (
            <div key={chain.id} className="group flex items-center justify-between p-3.5 rounded-2xl glass border-white/5 hover:border-purple-500/30 transition-all duration-300">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/10 flex items-center justify-center text-purple-400 group-hover:bg-purple-500/20 transition-all">
                  <Link className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white/90 group-hover:text-white transition-colors">{chain.name}</div>
                  <div className="text-[10px] text-white/30 uppercase font-black tracking-widest mt-0.5">{chain.steps.length} Parallel Steps</div>
                </div>
              </div>
              <button 
                onClick={() => onRemoveChain(chain.id)}
                className="p-2 opacity-0 group-hover:opacity-100 hover:bg-red-500/10 rounded-lg text-white/20 hover:text-red-500 transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}

          {chains.length === 0 && !isAddingChain && (
            <div className="text-center py-6 px-4 rounded-3xl border border-dashed border-white/5 group">
              <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-3 text-white/10 group-hover:text-white/20 transition-colors">
                <Link className="w-5 h-5" />
              </div>
              <p className="text-[10px] text-white/20 uppercase tracking-[0.15em] font-bold">Orchestration bridge idle</p>
            </div>
          )}
        </div>
      </div>

      {isAddingTool && (
        <div className="p-6 rounded-3xl glass border-brand/20 space-y-5 shadow-2xl shadow-brand/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
            <Cpu className="w-16 h-16 text-brand-light" />
          </div>
          <div className="space-y-2 relative z-10">
            <label className="text-[10px] uppercase tracking-[0.25em] text-white/30 font-black">Tool Identity</label>
            <input 
              value={newTool.name}
              onChange={e => setNewTool({ ...newTool, name: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-brand/40 outline-none transition-all placeholder:text-white/10"
              placeholder="e.g. Analysis Module v1"
            />
          </div>
          <div className="space-y-2 relative z-10">
            <label className="text-[10px] uppercase tracking-[0.25em] text-white/30 font-black">Protocol Description</label>
            <textarea 
              value={newTool.description}
              onChange={e => setNewTool({ ...newTool, description: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-brand/40 outline-none h-24 resize-none transition-all placeholder:text-white/10"
              placeholder="Define tool operational scope..."
            />
          </div>
          <div className="flex gap-2.5 relative z-10">
            <button 
              onClick={() => setNewTool({ ...newTool, type: 'api' })}
              className={`flex-1 flex items-center justify-center gap-2.5 py-3 rounded-xl text-[11px] font-black uppercase tracking-widest border transition-all ${newTool.type === 'api' ? 'bg-brand/20 border-brand/40 text-brand-light shadow-lg shadow-brand/10' : 'bg-white/3 border-white/10 text-white/30 hover:bg-white/5'}`}
            >
              <Globe className="w-4 h-4" /> API
            </button>
            <button 
              onClick={() => setNewTool({ ...newTool, type: 'script' })}
              className={`flex-1 flex items-center justify-center gap-2.5 py-3 rounded-xl text-[11px] font-black uppercase tracking-widest border transition-all ${newTool.type === 'script' ? 'bg-brand/20 border-brand/40 text-brand-light shadow-lg shadow-brand/10' : 'bg-white/3 border-white/10 text-white/30 hover:bg-white/5'}`}
            >
              <Code className="w-4 h-4" /> Script
            </button>
          </div>
          {newTool.type === 'api' && (
            <div className="space-y-2 relative z-10">
              <label className="text-[10px] uppercase tracking-[0.25em] text-white/30 font-black">Endpoint Authority</label>
              <input 
                value={newTool.apiUrl}
                onChange={e => setNewTool({ ...newTool, apiUrl: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-brand/40 outline-none transition-all placeholder:text-white/10"
                placeholder="https://..."
              />
            </div>
          )}
          <div className="space-y-2 relative z-10">
            <label className="text-[10px] uppercase tracking-[0.25em] text-white/30 font-black">Parameters [JSON]</label>
            <textarea 
              value={newTool.parameters}
              onChange={e => setNewTool({ ...newTool, parameters: e.target.value })}
              className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-[10px] font-mono focus:border-brand/40 outline-none h-40 resize-none transition-all no-scrollbar"
            />
          </div>
          <div className="flex gap-3 relative z-10">
            <button 
              onClick={() => setIsAddingTool(false)}
              className="flex-1 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-white transition-all border border-white/5"
            >
              Abuse
            </button>
            <button 
              onClick={handleSaveTool}
              className="flex-1 py-3.5 rounded-xl bg-brand hover:bg-brand-light text-[10px] font-black uppercase tracking-widest text-white transition-all shadow-xl shadow-brand/20"
            >
              Register Tool
            </button>
          </div>
        </div>
      )}

      {isAddingChain && (
        <div className="p-6 rounded-3xl glass border-purple-500/20 space-y-5 shadow-2xl shadow-purple-500/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
            <Workflow className="w-16 h-16 text-purple-400" />
          </div>
          <div className="space-y-2 relative z-10">
            <label className="text-[10px] uppercase tracking-[0.25em] text-white/30 font-black">Chain Designation</label>
            <input 
              value={newChain.name}
              onChange={e => setNewChain({ ...newChain, name: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-purple-500/40 outline-none transition-all placeholder:text-white/10"
              placeholder="e.g. Data Flow Engine"
            />
          </div>

          <div className="space-y-4 relative z-10">
            <div className="flex items-center justify-between">
              <label className="text-[10px] uppercase tracking-[0.25em] text-white/30 font-black">Topology Mapping</label>
              <button 
                onClick={addStepToChain}
                className="text-[10px] text-purple-400 font-black uppercase tracking-widest hover:text-white transition-colors"
              >
                + Append Step
              </button>
            </div>
            
            <div className="space-y-3">
              {newChain.steps?.map((step, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-white/3 border border-white/5 relative group/step">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 rounded-lg bg-purple-500/10 flex items-center justify-center text-[10px] font-black text-purple-400 border border-purple-500/20 ring-4 ring-purple-500/5">{idx + 1}</div>
                      <select 
                        value={step.toolId}
                        onChange={e => {
                          const steps = [...(newChain.steps || [])];
                          const selectedToolId = e.target.value;
                          const selectedTool = tools.find(t => t.id === selectedToolId);
                          
                          const newMapping: { [key: string]: string } = {};
                          if (selectedTool) {
                            try {
                              const params = JSON.parse(selectedTool.parameters);
                              if (params.properties) {
                                Object.keys(params.properties).forEach(key => {
                                  newMapping[key] = 'PREVIOUS_OUTPUT';
                                });
                              }
                            } catch (err) {
                              console.error("Invalid tool parameters", err);
                            }
                          }
                          
                          steps[idx] = { 
                            ...steps[idx], 
                            toolId: selectedToolId, 
                            sourceMapping: newMapping 
                          };
                          setNewChain({ ...newChain, steps });
                        }}
                        className="bg-transparent text-sm font-bold outline-none text-white/80 cursor-pointer"
                      >
                        {tools.map(t => <option key={t.id} value={t.id} className="bg-[#050505]">{t.name}</option>)}
                      </select>
                    </div>
                    <button 
                      onClick={() => {
                        const steps = (newChain.steps || []).filter((_, i) => i !== idx);
                        setNewChain({ ...newChain, steps });
                      }}
                      className="text-white/10 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-2 ml-9 border-l-2 border-purple-500/10 pl-4 py-1">
                    {Object.entries(step.sourceMapping).map(([param, source]) => (
                      <div key={param} className="flex items-center gap-3 text-[10px]">
                        <span className="text-white/30 font-black tracking-widest uppercase">{param}</span>
                        <ArrowRight className="w-2 h-2 text-white/10" />
                        <select 
                          value={source}
                          onChange={e => {
                            const steps = [...(newChain.steps || [])];
                            steps[idx].sourceMapping[param] = e.target.value;
                            setNewChain({ ...newChain, steps });
                          }}
                          className="bg-purple-500/5 text-purple-300 rounded-lg px-2 py-1 outline-none border border-purple-500/10 cursor-pointer hover:bg-purple-500/10 transition-colors"
                        >
                          <option value="PREVIOUS_OUTPUT" className="bg-[#050505]">PIPE_PREV_OUT</option>
                          <option value="USER_INPUT" className="bg-[#050505]">STREAM_USER_IN</option>
                        </select>
                      </div>
                    ))}
                  </div>
                  
                  {idx < (newChain.steps?.length || 0) - 1 && (
                    <div className="absolute -bottom-5 left-[22px] z-10 w-5 h-5 bg-purple-500/20 rounded-full flex items-center justify-center border border-purple-500/40 shadow-[0_0_10px_rgba(168,85,247,0.3)]">
                      <ArrowRight className="w-2.5 h-2.5 text-purple-400 rotate-90" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3 relative z-10 pt-2">
            <button 
              onClick={() => setIsAddingChain(false)}
              className="flex-1 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-white transition-all border border-white/5"
            >
              Abuse
            </button>
            <button 
              onClick={handleSaveChain}
              className="flex-1 py-3.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-[10px] font-black uppercase tracking-widest text-white transition-all shadow-xl shadow-purple-600/20"
            >
              Deploy Chain
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from "react";
import { 
  Search, 
  Terminal, 
  Brain, 
  Send, 
  CheckCircle2, 
  XCircle, 
  Loader2, 
  ChevronRight,
  Workflow,
  Sparkles,
  Command,
  Globe,
  Cpu,
  History,
  Zap
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import ReactMarkdown from "react-markdown";
import { ErfanAgent } from "./services/agentService";
import { AgentStep, ChatMessage, CustomTool, ToolChain } from "./types";
import { cn } from "./lib/utils";
import { ToolManager } from "./components/ToolManager";

import { MANUS_ANATOMY } from "./constants";

export default function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [steps, setSteps] = useState<AgentStep[]>([]);
  const [isBusy, setIsBusy] = useState(false);
  const [showAnatomy, setShowAnatomy] = useState(false);
  const [customTools, setCustomTools] = useState<CustomTool[]>([]);
  const [customChains, setCustomChains] = useState<ToolChain[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const stepsEndRef = useRef<HTMLDivElement>(null);

  const agentRef = useRef<ErfanAgent | null>(null);

  useEffect(() => {
    agentRef.current = new ErfanAgent((newSteps) => {
      setSteps(newSteps);
    }, customTools);
    // Ideally ErfanAgent should also know about chains if they are to be used autonomously,
    // but the request is about the UI for linking them.
  }, [customTools]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    stepsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [steps]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim() || isBusy) return;

    const query = inputValue;
    setInputValue("");
    setIsBusy(true);

    const userMessage: ChatMessage = {
      role: "user",
      content: query,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMessage]);
    
    if (agentRef.current) {
      await agentRef.current.run(query);
    }

    setIsBusy(false);
  };

  return (
    <div className="flex h-screen bg-[#050505] text-white font-sans overflow-hidden">
      {/* Sidebar: History/Branding */}
      <div className="w-16 md:w-72 border-r border-white/5 flex flex-col bg-surface-bg relative overflow-hidden">
        <div className="absolute inset-0 bg-brand/5 blur-[100px] -translate-x-1/2 -translate-y-1/2" />
        
        <div className="p-6 pb-2 flex items-center gap-3 relative z-10">
          <div className="w-10 h-10 rounded-xl bg-brand flex items-center justify-center shadow-lg shadow-brand/20">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div className="hidden md:block">
            <span className="font-display font-bold text-xl tracking-tight leading-none block">ErfanAI</span>
            <span className="text-[10px] text-white/30 uppercase tracking-[0.3em] font-bold">Autonomous v1.0</span>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-8 relative z-10 no-scrollbar">
          <div className="space-y-4">
            <div className="px-2 flex items-center justify-between">
              <div className="text-[10px] uppercase tracking-[0.2em] text-white/30 font-bold">Diagnostics</div>
              <div className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse" />
            </div>
            <button 
              onClick={() => setShowAnatomy(true)}
              className="w-full text-left p-3.5 rounded-2xl bg-white/5 border border-white/5 flex items-center gap-4 group transition-all hover:bg-white/10 hover:border-white/10"
            >
              <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 group-hover:scale-110 transition-transform">
                <Cpu className="w-4 h-4" />
              </div>
              <div className="hidden md:block overflow-hidden">
                <p className="text-sm font-semibold text-white/80 group-hover:text-white transition-colors">Manus Anatomy</p>
                <p className="text-[10px] text-white/30 truncate">System Core Mapping</p>
              </div>
            </button>
          </div>
          
          <div className="space-y-4">
            <ToolManager 
              tools={customTools} 
              onAddTool={(tool) => setCustomTools([...customTools, tool])} 
              onRemoveTool={(id) => setCustomTools(customTools.filter(t => t.id !== id))} 
              chains={customChains}
              onAddChain={(chain) => setCustomChains([...customChains, chain])}
              onRemoveChain={(id) => setCustomChains(customChains.filter(c => c.id !== id))}
            />
          </div>

          <div className="space-y-4">
            <div className="px-2 text-[10px] uppercase tracking-[0.2em] text-white/30 font-bold">Recent History</div>
            <div className="space-y-1">
              <button className="w-full text-left p-2.5 rounded-xl hover:bg-white/5 transition-all flex items-center gap-3 group">
                <div className="p-1.5 rounded-lg bg-white/5 text-white/20 group-hover:text-brand-light group-hover:bg-brand/10 transition-all">
                  <History className="w-3.5 h-3.5" />
                </div>
                <span className="text-sm text-white/50 group-hover:text-white truncate hidden md:block">Market Analysis 2026</span>
              </button>
              <button className="w-full text-left p-2.5 rounded-xl hover:bg-white/5 transition-all flex items-center gap-3 group">
                <div className="p-1.5 rounded-lg bg-white/5 text-white/20 group-hover:text-brand-light group-hover:bg-brand/10 transition-all">
                  <History className="w-3.5 h-3.5" />
                </div>
                <span className="text-sm text-white/50 group-hover:text-white truncate hidden md:block">Website Optimizer</span>
              </button>
            </div>
          </div>
        </div>

        <div className="p-4 relative z-10">
          <div className="flex items-center gap-3 p-3 rounded-2xl glass hover:bg-white/10 transition-all cursor-not-allowed group">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-brand to-purple-500 p-px">
              <div className="w-full h-full rounded-full bg-surface-bg flex items-center justify-center p-1">
                <div className="w-full h-full rounded-full bg-gradient-to-br from-brand/80 to-purple-500/80" />
              </div>
            </div>
            <div className="hidden md:block overflow-hidden flex-1">
              <p className="text-xs font-bold text-white group-hover:text-brand-light transition-colors">Erfan Moharam</p>
              <p className="text-[10px] text-white/40 uppercase tracking-widest leading-none mt-1">Tier: Pro</p>
            </div>
            <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-white transition-all hidden md:block" />
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-20 border-b border-white/5 flex items-center justify-between px-8 bg-surface-bg/50 backdrop-blur-3xl sticky top-0 z-50">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3 px-4 py-2 bg-brand/10 border border-brand/20 rounded-2xl group cursor-default">
              <div className="w-2.5 h-2.5 rounded-full bg-brand shadow-[0_0_12px_rgba(79,70,229,0.8)] animate-pulse" />
              <span className="text-[11px] uppercase underline-offset-4 tracking-[0.1em] text-brand-light font-bold">Autonomous Strategy Active</span>
            </div>
          </div>
          <div className="flex items-center gap-5">
            <div className="hidden xl:flex items-center gap-3">
              <div className="flex items-center gap-2 group cursor-help">
                <div className="p-1 px-2 rounded-lg bg-green-500/10 border border-green-500/20 flex items-center gap-2 transition-all hover:bg-green-500/20">
                  <Globe className="w-3 h-3 text-green-500" />
                  <span className="text-[10px] uppercase tracking-wider text-green-500 font-bold">Global Search</span>
                </div>
              </div>
              <div className="flex items-center gap-2 group cursor-help">
                <div className="p-1 px-2 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center gap-2 transition-all hover:bg-orange-500/20">
                  <Zap className="w-3 h-3 text-orange-500" />
                  <span className="text-[10px] uppercase tracking-wider text-orange-500 font-bold">Turbo LPU</span>
                </div>
              </div>
            </div>
            
            <div className="h-6 w-px bg-white/5" />
            
            <div className="flex items-center gap-2">
              <button className="p-2.5 hover:bg-white/5 border border-transparent hover:border-white/5 rounded-xl text-white/40 hover:text-white transition-all">
                <Command className="w-5 h-5" />
              </button>
              <button className="px-5 py-2.5 bg-brand hover:bg-brand-light rounded-xl text-sm font-bold transition-all shadow-xl shadow-brand/20 hover:scale-[1.02] active:scale-[0.98]">
                Export Report
              </button>
            </div>
          </div>
        </header>

        <div className="flex-1 flex min-h-0">
          {/* Chat Pane */}
          <div className="flex-1 flex flex-col border-r border-white/5 min-w-0">
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-8 space-y-8 scroll-smooth"
            >
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-10 max-w-xl mx-auto py-20">
                  <div className="relative">
                    <div className="absolute inset-0 bg-brand/30 blur-3xl animate-pulse" />
                    <div className="w-24 h-24 rounded-[2.5rem] glass-indigo flex items-center justify-center border border-brand/30 relative z-10 shadow-2xl">
                      <Workflow className="w-12 h-12 text-brand-light" />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h2 className="text-4xl font-display font-bold tracking-tight text-white leading-tight">
                      Orchestrate Parallel <br />
                      <span className="text-brand-light">Intelligence Engines</span>
                    </h2>
                    <p className="text-white/40 text-lg leading-relaxed font-medium">
                      Leverage advanced autonomous reasoning to execute <br/>
                      complex research, coding, and multi-tool orchestration.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4 w-full">
                    <button onClick={() => setInputValue("Analyze the current top tech trends in 2026 and provide a full anatomical report.")} className="p-5 rounded-3xl glass border border-white/5 hover:border-brand/30 hover:bg-brand/5 transition-all text-left group relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-3 opacity-5 group-hover:opacity-20 transition-opacity">
                        <Globe className="w-12 h-12 text-brand-light" />
                      </div>
                      <p className="text-[10px] text-brand-light uppercase tracking-widest font-bold mb-2">Primary Objective</p>
                      <p className="text-[13px] font-bold text-white/80 group-hover:text-white transition-colors">Strategic Tech Analysis 2026</p>
                    </button>
                    <button onClick={() => setInputValue("Browse manus.im and explain its backend architecture in detail.")} className="p-5 rounded-3xl glass border border-white/5 hover:border-brand/30 hover:bg-brand/5 transition-all text-left group relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-3 opacity-5 group-hover:opacity-20 transition-opacity">
                        <Terminal className="w-12 h-12 text-brand-light" />
                      </div>
                      <p className="text-[10px] text-brand-light uppercase tracking-widest font-bold mb-2">Technical Audit</p>
                      <p className="text-[13px] font-bold text-white/80 group-hover:text-white transition-colors">Reverse Engineer Architecture</p>
                    </button>
                  </div>
                </div>
              ) : (
                messages.map((msg, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn(
                      "flex gap-4 max-w-3xl",
                      msg.role === 'user' ? "ml-auto flex-row-reverse text-right" : "mr-auto"
                    )}
                  >
                    <div className={cn(
                      "w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center",
                      msg.role === 'user' ? "bg-white/10" : "bg-indigo-600"
                    )}>
                      {msg.role === 'user' ? <Command className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                    </div>
                    <div className={cn(
                      "p-5 rounded-[2rem] text-[15px] leading-relaxed shadow-xl",
                      msg.role === 'user' ? "glass border border-white/10" : "glass-indigo"
                    )}>
                      {msg.content}
                    </div>
                  </motion.div>
                ))
              )}

              {/* Agent's Final Response Rendering */}
              {steps.find(s => s.type === 'result') && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mr-auto w-full max-w-4xl space-y-4"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-brand flex items-center justify-center flex-shrink-0 shadow-lg shadow-brand/20 border border-brand/30">
                      <Terminal className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <span className="text-[10px] uppercase tracking-[0.3em] text-brand-light font-black block">Strategy Finalization</span>
                      <h3 className="text-xl font-display font-bold text-white tracking-tight">Execution Intelligence Report</h3>
                    </div>
                  </div>
                  <div className="glass border-white/10 rounded-[2.5rem] p-10 shadow-3xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-10 transition-opacity pointer-events-none">
                      <Cpu className="w-48 h-48 text-brand-light" />
                    </div>
                    <div className="absolute top-0 right-0 w-32 h-32 bg-brand/10 blur-[80px] -translate-y-1/2 translate-x-1/2" />
                    <div className="prose prose-invert max-w-none prose-p:text-white/70 prose-headings:text-white prose-headings:font-display prose-headings:tracking-tight prose-code:text-brand-light prose-code:bg-brand/10 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:border prose-code:border-brand/20 prose-strong:text-brand-light">
                      <ReactMarkdown>{steps.find(s => s.type === 'result')?.content || ""}</ReactMarkdown>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>

            <div className="p-8 pt-0">
              <form 
                onSubmit={handleSubmit}
                className="max-w-4xl mx-auto relative group"
              >
                <div className="absolute inset-0 bg-brand/10 blur-3xl group-focus-within:bg-brand/20 transition-all rounded-full opacity-50" />
                <div className="relative flex items-center gap-3 bg-surface-card/80 backdrop-blur-2xl border border-white/5 focus-within:border-brand/50 p-2.5 rounded-[2rem] transition-all shadow-2xl">
                  <div className="w-12 h-12 rounded-[1.25rem] bg-white/5 flex items-center justify-center text-white/30 group-focus-within:text-brand-light transition-colors">
                    <Search className="w-6 h-6" />
                  </div>
                  <input 
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Ask ErfanAI to perform a high-precision task..."
                    className="flex-1 bg-transparent outline-none py-4 text-base font-medium placeholder:text-white/20"
                    disabled={isBusy}
                  />
                  <button 
                    type="submit"
                    disabled={isBusy || !inputValue.trim()}
                    className={cn(
                      "w-14 h-14 rounded-[1.25rem] flex items-center justify-center transition-all duration-300",
                      inputValue.trim() && !isBusy 
                        ? "bg-brand hover:bg-brand-light text-white shadow-xl shadow-brand/30 scale-100 hover:scale-105 active:scale-95" 
                        : "bg-white/5 text-white/10 cursor-not-allowed"
                    )}
                  >
                    {isBusy ? <Loader2 className="w-6 h-6 animate-spin" /> : <Send className="w-6 h-6" />}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Action Log / Evolution Side (Manus AI Style) */}
          <div className="w-[450px] bg-[#030303] flex flex-col border-l border-white/5 hidden lg:flex">
            <div className="p-6 border-b border-white/5 flex items-center justify-between bg-surface-card/30">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-brand/10 text-brand-light">
                  <Brain className="w-5 h-5" />
                </div>
                <div className="hidden xl:block">
                  <span className="text-[11px] uppercase tracking-[0.2em] font-black text-white/80 block leading-none">Autonomous Engine</span>
                  <span className="text-[9px] font-mono text-white/20 mt-1 block">REAL_TIME_COORDINATION_LOG</span>
                </div>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand/5 border border-brand/10">
                <div className="w-1.5 h-1.5 rounded-full bg-brand shadow-[0_0_8px_rgba(79,70,229,0.8)] animate-pulse" />
                <span className="text-[10px] font-bold text-brand-light uppercase tracking-wider">Sync Active</span>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5 scroll-smooth no-scrollbar">
              {steps.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center opacity-20 filter grayscale">
                  <Workflow className="w-12 h-12 mb-4" />
                  <p className="text-sm font-mono tracking-tighter">AGENT_IDLE_V1.0</p>
                </div>
              ) : (
                <AnimatePresence mode="popLayout">
                  {steps.filter(s => s.type !== 'result').map((step) => (
                    <motion.div
                      key={step.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className={cn(
                        "p-5 rounded-2xl border transition-all relative overflow-hidden",
                        step.status === 'running' 
                          ? "bg-brand/5 border-brand/30 shadow-[0_4px_30px_rgba(79,70,229,0.1)] ring-1 ring-brand/20" 
                          : "glass border-white/5 hover:border-white/10",
                        step.parentId && "ml-4 pl-6"
                      )}
                    >
                      {step.status === 'running' && (
                        <div className="absolute top-0 left-0 w-full h-0.5 bg-brand/20">
                          <motion.div 
                            className="h-full bg-brand"
                            animate={{ x: ['-100%', '200%'] }}
                            transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                          />
                        </div>
                      )}
                      
                      {step.parentId && (
                        <div className="absolute left-2 top-0 bottom-0 w-[1px] bg-white/5" />
                      )}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            "w-8 h-8 rounded-xl flex items-center justify-center shadow-sm",
                            step.type === 'thinking' ? "bg-amber-500/10 text-amber-500 border border-amber-500/10" :
                            step.type === 'action' ? "bg-brand/10 text-brand-light border border-brand/10" :
                            step.type === 'error' ? "bg-red-500/10 text-red-500 border border-red-500/10" :
                            "bg-white/5 text-white/40 border border-white/5"
                          )}>
                            {step.type === 'thinking' && <Brain className="w-4 h-4" />}
                            {step.type === 'action' && <Terminal className="w-4 h-4" />}
                            {step.type === 'error' && <XCircle className="w-4 h-4" />}
                          </div>
                          <div>
                            <span className="text-[10px] uppercase font-black tracking-[0.2em] text-white/40 block leading-none">
                              {step.type}
                            </span>
                            <span className="text-[9px] font-mono text-white/20 mt-1 block">ID: {step.id.slice(0, 8)}</span>
                          </div>
                        </div>
                        {step.status === 'running' ? (
                          <div className="p-1.5 rounded-lg bg-brand/10">
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-brand-light" />
                          </div>
                        ) : step.status === 'completed' ? (
                          <div className="p-1.5 rounded-lg bg-green-500/10">
                            <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                          </div>
                        ) : (
                          <div className="p-1.5 rounded-lg bg-red-500/10">
                            <XCircle className="w-3.5 h-3.5 text-red-500" />
                          </div>
                        )}
                      </div>
                      
                      <p className="text-[13px] font-medium leading-relaxed text-white/80">
                        {step.content}
                      </p>

                      {step.toolName && (
                        <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                             <div className="w-6 h-6 rounded-lg bg-white/5 flex items-center justify-center">
                              {step.toolName === 'searchWeb' ? <Globe className="w-3 h-3 text-brand-light" /> : <Terminal className="w-3 h-3 text-brand-light" />}
                             </div>
                            <span className="text-[10px] font-black text-brand-light uppercase tracking-widest">{step.toolName}</span>
                          </div>
                          <button className="text-[10px] font-black text-white/20 hover:text-white transition-all uppercase tracking-widest flex items-center gap-1.5 group/btn">
                            Inspect Payload <ChevronRight className="w-3 h-3 group-hover/btn:translate-x-1 transition-transform" />
                          </button>
                        </div>
                      )}
                    </motion.div>
                  ))}
                  <div ref={stepsEndRef} />
                </AnimatePresence>
              )}
            </div>

            <div className="p-8 glass border-t border-white/5 space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Cpu className="w-3.5 h-3.5 text-white/30" />
                  <span className="text-[10px] text-white/40 uppercase tracking-[0.2em] font-black">Neural Load</span>
                </div>
                <span className="text-[10px] font-mono text-brand-light font-bold">CORE_01: {isBusy ? "78%" : "12%"}</span>
              </div>
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5 relative">
                {isBusy && (
                  <motion.div 
                    initial={{ x: '-100%' }}
                    animate={{ x: '100%' }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="absolute inset-0 bg-brand/20 z-0"
                  />
                )}
                <motion.div 
                  initial={{ width: '10%' }}
                  animate={{ width: isBusy ? '78%' : '12%' }}
                  className="h-full bg-brand shadow-[0_0_15px_rgba(79,70,229,0.8)] relative z-10 transition-all duration-500" 
                />
              </div>
              <div className="flex justify-between items-center text-[8px] font-mono text-white/20 uppercase tracking-widest">
                <span>0.00 MS</span>
                <span>SYNC_WAIT_DONE</span>
                <span>8.43 GB</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Anatomy Modal */}
      <AnimatePresence>
        {showAnatomy && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-12">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAnatomy(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.98, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 30 }}
              className="relative w-full max-w-5xl max-h-[90vh] glass border border-white/10 rounded-[3rem] overflow-hidden shadow-[0_30px_100px_rgba(0,0,0,0.8)] flex flex-col"
            >
              <div className="p-8 border-b border-white/5 flex items-center justify-between bg-white/5 backdrop-blur-3xl">
                <div className="flex items-center gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-brand flex items-center justify-center shadow-2xl shadow-brand/20">
                    <Cpu className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-2xl tracking-tight">System Anatomical Analysis</h3>
                    <p className="text-xs text-white/30 uppercase tracking-[0.2em] font-bold mt-1">Infrastructure Teardown Protocol v1.4</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowAnatomy(false)}
                  className="w-12 h-12 flex items-center justify-center hover:bg-white/5 rounded-2xl text-white/20 hover:text-white transition-all border border-transparent hover:border-white/5"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-12 no-scrollbar">
                <div className="prose prose-invert max-w-none prose-p:text-white/60 prose-p:text-lg prose-p:leading-relaxed prose-headings:text-white prose-headings:font-display prose-headings:tracking-tight prose-strong:text-brand-light prose-li:text-white/60">
                  <ReactMarkdown>{MANUS_ANATOMY}</ReactMarkdown>
                </div>
              </div>
              <div className="p-8 border-t border-white/5 bg-white/5 flex justify-end items-center gap-6">
                <div className="text-[10px] font-mono text-white/20 uppercase tracking-widest animate-pulse">Waiting for session confirmation...</div>
                <button 
                  onClick={() => setShowAnatomy(false)}
                  className="px-10 py-4 bg-brand hover:bg-brand-light rounded-2xl text-sm font-black uppercase tracking-widest text-white transition-all shadow-2xl shadow-brand/30 hover:scale-105 active:scale-95"
                >
                  Terminate View
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

import { useState, useRef, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import ReactMarkdown from "react-markdown"; // <--- ADDED
import remarkGfm from "remark-gfm";         // <--- ADDED
import {
  Send,
  Mic,
  ThumbsUp,
  ThumbsDown,
  MessageSquare,
  Menu,
  Plus,
  Bot,
  User,
  Trash2,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

// --- CONFIGURATION ---
const N8N_WEBHOOK_URL = "https://manal-mukhtar.app.n8n.cloud/webhook/campus-query"; 
const HISTORY_API_URL = "https://manal-mukhtar.app.n8n.cloud/webhook-test/chat-history"; 

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  feedback?: "up" | "down";
}

interface ChatSession {
  id: string;
  query: string;
  response: string;
  timestamp: Date;
}

const SUGGESTIONS = [
  "Best teacher for OOP?",
  "Where is the CS Lab?",
  "Cafeteria menu today",
  "Exam schedule",
];

export default function Chat() {
  const [searchParams] = useSearchParams();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // State
  const [messages, setMessages] = useState<Message[]>([]);
  const [historySessions, setHistorySessions] = useState<ChatSession[]>([]);
  
  const [input, setInput] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [userId, setUserId] = useState("");

  // 1. Initialize User ID
  useEffect(() => {
    let storedId = localStorage.getItem("campus_agent_userid");
    if (!storedId) {
      storedId = "user-" + Math.random().toString(36).substr(2, 9);
      localStorage.setItem("campus_agent_userid", storedId);
    }
    setUserId(storedId);
  }, []);

  // 2. Fetch History
  useEffect(() => {
    const fetchHistory = async () => {
      if (!userId) return; 
      try {
        const response = await fetch(`${HISTORY_API_URL}?userId=${userId}`);
        const data = await response.json();

        if (data.success && Array.isArray(data.history)) {
          // Map DB rows to ChatSession. Expecting: id, query, response, created_at
          const historyData: ChatSession[] = data.history.map((row: any) => ({
            id: row.id.toString(),
            query: row.query,
            response: row.response,
            timestamp: new Date(row.created_at || row.timestamp), // Handle both naming conventions
          }));
          
          // Sort by newest first
          setHistorySessions(historyData.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()));
        }
      } catch (error) {
        console.error("Failed to load history:", error);
      }
    };
    fetchHistory();
  }, [userId]);

  // Handle URL params
  useEffect(() => {
    const query = searchParams.get("q");
    if (query) {
      handleSend(query);
    }
  }, [searchParams]);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  // --- ACTIONS ---

  const startNewChat = () => {
    setActiveSessionId(null);
    setMessages([]); // Clear messages to show welcome screen
    setInput("");
    if (window.innerWidth < 768) setIsSidebarOpen(false);
  };

  const handleSidebarClick = (session: ChatSession) => {
    setActiveSessionId(session.id);
    setMessages([
      {
        id: session.id + "-q",
        role: "user",
        content: session.query,
        timestamp: session.timestamp,
      },
      {
        id: session.id + "-a",
        role: "assistant",
        content: session.response,
        timestamp: new Date(session.timestamp.getTime() + 1000),
      }
    ]);
    if (window.innerWidth < 768) setIsSidebarOpen(false);
  };

  const handleVoiceInput = () => setIsRecording(!isRecording);

  // --- HELPER: Group History by Date ---
  const getGroupedSessions = () => {
    const groups: { label: string; sessions: ChatSession[] }[] = [
      { label: "Today", sessions: [] },
      { label: "Yesterday", sessions: [] },
      { label: "Previous 7 Days", sessions: [] },
      { label: "Older", sessions: [] },
    ];

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const yesterdayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1).getTime();
    const lastWeekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7).getTime();

    historySessions.forEach((session) => {
      const sessionTime = session.timestamp.getTime();

      if (sessionTime >= todayStart) {
        groups[0].sessions.push(session);
      } else if (sessionTime >= yesterdayStart) {
        groups[1].sessions.push(session);
      } else if (sessionTime >= lastWeekStart) {
        groups[2].sessions.push(session);
      } else {
        groups[3].sessions.push(session);
      }
    });

    // Filter out empty groups
    return groups.filter(g => g.sessions.length > 0);
  };

  // --- RESPONSE EXTRACTOR ---
  const extractResponseText = (data: any): string => {
    if (!data) return "";
    if (typeof data === "string") return data;
    if (Array.isArray(data)) return data.length > 0 ? extractResponseText(data[0]) : "";
    if (typeof data === "object") {
      const keys = ['response', 'output', 'text', 'message', 'content', 'answer'];
      for (const key of keys) {
        if (data[key] && typeof data[key] === 'string') return data[key];
      }
      if (data.json) return extractResponseText(data.json);
      if (data.data) return extractResponseText(data.data);
    }
    return "";
  };

  // --- SEND LOGIC ---
  const handleSend = async (textOverride?: string) => {
    const textToSend = textOverride || input;
    if (!textToSend.trim()) return;

    // Generate a temp ID or use DB logic later
    const tempId = Date.now().toString(); 

    // 1. Immediate User Message
    const userMessage: Message = {
      id: tempId + "-q",
      role: "user",
      content: textToSend,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true); 
    setActiveSessionId(tempId); // Set this as active so it highlights in sidebar

    try {
      const response = await fetch(N8N_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: textToSend, userId: userId }),
      });

      if (!response.ok) throw new Error(`Server Error: ${response.statusText}`);

      const rawData = await response.json();
      let responseContent = extractResponseText(rawData);

      if (!responseContent && rawData) {
        responseContent = typeof rawData === 'string' ? rawData : JSON.stringify(rawData, null, 2);
      }

      // 2. Assistant Response
      const assistantMessage: Message = {
        id: tempId + "-a",
        role: "assistant",
        content: responseContent || "Empty response received.", 
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);

      // 3. Update Sidebar History
      // We add this session to the top of the list so it appears under "Today"
      const newSession: ChatSession = {
        id: tempId,
        query: textToSend,
        response: responseContent,
        timestamp: new Date()
      };
      setHistorySessions(prev => [newSession, ...prev]);

    } catch (error) {
      console.error("Chat Error:", error);
      const errorMessage: Message = {
        id: Date.now().toString(),
        role: "assistant",
        content: "Sorry, connection failed. Please try again.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false); 
    }
  };

  const handleFeedback = (messageId: string, feedback: "up" | "down") => {
    setMessages((prev) =>
      prev.map((msg) => (msg.id === messageId ? { ...msg, feedback } : msg))
    );
  };

  return (
    <div className="flex h-[calc(100vh-3.5rem)] overflow-hidden bg-background">
      {/* Sidebar */}
      <aside
        className={cn(
          "bg-muted/30 border-r border-border transition-all duration-300 flex flex-col fixed md:relative z-20 h-full",
          isSidebarOpen ? "w-72 translate-x-0" : "w-0 -translate-x-full md:w-0 opacity-0 md:opacity-100 overflow-hidden"
        )}
      >
        <div className="p-4 border-b border-border">
          <Button onClick={startNewChat} className="w-full justify-start gap-2 bg-primary text-primary-foreground hover:bg-primary/90" variant="default">
            <Plus className="h-4 w-4" /> New Chat
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          {historySessions.length === 0 ? (
             <div className="text-xs text-muted-foreground px-2 text-center py-4">No recent history</div>
          ) : (
            <div className="space-y-6">
              {getGroupedSessions().map((group) => (
                <div key={group.label}>
                  <h3 className="text-xs font-semibold text-muted-foreground px-3 mb-2 uppercase tracking-wider">
                    {group.label}
                  </h3>
                  <div className="space-y-1">
                    {group.sessions.map((session) => (
                      <button
                        key={session.id}
                        onClick={() => handleSidebarClick(session)}
                        className={cn(
                          "w-full text-left px-3 py-2.5 rounded-md text-sm flex items-center gap-3 transition-colors group",
                          activeSessionId === session.id 
                            ? "bg-accent text-accent-foreground font-medium shadow-sm" 
                            : "hover:bg-muted text-muted-foreground hover:text-foreground"
                        )}
                      >
                        <MessageSquare className={cn("h-4 w-4 flex-shrink-0", activeSessionId === session.id ? "text-primary" : "opacity-50 group-hover:opacity-100")} />
                        <span className="truncate block flex-1">
                          {session.query}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col min-w-0 bg-background relative w-full h-full">
        <header className="h-14 flex-shrink-0 border-b border-border flex items-center justify-between px-4 bg-background/95 backdrop-blur z-10">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={toggleSidebar} className="md:hidden">
              <Menu className="h-5 w-5" />
            </Button>
            <span className="font-semibold text-sm">FAST Campus Advisor</span>
          </div>
          {messages.length > 0 && (
            <Button variant="ghost" size="icon" onClick={startNewChat} title="Clear Chat">
              <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
            </Button>
          )}
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-6 scroll-smooth">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 animate-in fade-in zoom-in-95 duration-300">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
                <Bot className="h-8 w-8 text-primary" />
              </div>
              <h2 className="text-2xl font-bold mb-2">How can I help you?</h2>
              <p className="text-muted-foreground max-w-md mb-8">
                Ask about teachers, locations, schedules, or campus facilities.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-2xl">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => handleSend(suggestion)}
                    className="p-4 text-sm text-left border rounded-xl hover:bg-muted/50 hover:border-primary/50 transition-all flex justify-between group bg-card shadow-sm hover:shadow-md"
                  >
                    {suggestion}
                    <Send className="h-3 w-3 opacity-0 group-hover:opacity-100 text-primary transition-opacity" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6 max-w-3xl mx-auto pb-4">
              {messages.map((message) => (
                <div key={message.id} className={cn("flex gap-4 w-full animate-in slide-in-from-bottom-2 duration-300", message.role === "user" ? "justify-end" : "justify-start")}>
                  {message.role === "assistant" && (
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex-shrink-0 flex items-center justify-center mt-1 border border-primary/20">
                      <Bot className="h-5 w-5 text-primary" />
                    </div>
                  )}
                  <div className={cn("flex flex-col max-w-[85%] md:max-w-[75%]", message.role === "user" ? "items-end" : "items-start")}>
                    <Card className={cn("p-4 shadow-sm border-0", message.role === "user" ? "bg-primary text-primary-foreground rounded-2xl rounded-tr-sm" : "bg-muted/50 rounded-2xl rounded-tl-sm")}>
                      
                      {/* --- MARKDOWN RENDERING START --- */}
                      <div className="text-sm md:text-base leading-relaxed break-words font-normal">
                        <ReactMarkdown 
                          remarkPlugins={[remarkGfm]}
                          components={{
                            p: ({node, ...props}) => <p className="mb-2 last:mb-0" {...props} />,
                            ul: ({node, ...props}) => <ul className="list-disc pl-5 mb-2 space-y-1" {...props} />,
                            ol: ({node, ...props}) => <ol className="list-decimal pl-5 mb-2 space-y-1" {...props} />,
                            li: ({node, ...props}) => <li className="pl-1" {...props} />,
                            strong: ({node, ...props}) => <span className="font-bold" {...props} />,
                            a: ({node, ...props}) => <a className="text-blue-500 hover:underline underline-offset-4" target="_blank" rel="noopener noreferrer" {...props} />,
                            blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-primary/50 pl-4 italic my-2" {...props} />,
                          }}
                        >
                          {message.content}
                        </ReactMarkdown>
                      </div>
                      {/* --- MARKDOWN RENDERING END --- */}

                    </Card>
                    <div className="flex items-center gap-2 mt-1 px-1">
                        <span className="text-[10px] text-muted-foreground/60">
                          {message.timestamp.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}
                        </span>
                        {message.role === "assistant" && (
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => handleFeedback(message.id, "up")} className={cn("p-1 hover:text-green-600 transition-colors", message.feedback === "up" && "text-green-600")}>
                              <ThumbsUp className="h-3 w-3" />
                            </button>
                            <button onClick={() => handleFeedback(message.id, "down")} className={cn("p-1 hover:text-red-600 transition-colors", message.feedback === "down" && "text-red-600")}>
                              <ThumbsDown className="h-3 w-3" />
                            </button>
                          </div>
                        )}
                    </div>
                  </div>
                  {message.role === "user" && (
                    <div className="w-8 h-8 rounded-full bg-muted flex-shrink-0 flex items-center justify-center mt-1 border">
                      <User className="h-5 w-5 text-muted-foreground" />
                    </div>
                  )}
                </div>
              ))}
              {isLoading && (
                 <div className="flex gap-4 w-full justify-start animate-pulse">
                   <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center mt-1"><Bot className="h-5 w-5 text-primary" /></div>
                   <div className="flex items-center mt-2 p-3 bg-muted/30 rounded-2xl rounded-tl-sm">
                       <Loader2 className="h-4 w-4 animate-spin text-muted-foreground mr-2" />
                       <span className="text-sm text-muted-foreground">Thinking...</span>
                   </div>
                 </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        <div className="flex-shrink-0 p-4 bg-background border-t border-border w-full z-10">
          <div className="max-w-3xl mx-auto relative flex items-end gap-2 bg-muted/30 p-2 rounded-2xl border border-input focus-within:ring-1 focus-within:ring-primary/50 transition-all shadow-sm">
            <Button variant="ghost" size="icon" onClick={handleVoiceInput} className={cn("h-10 w-10 rounded-xl", isRecording && "text-red-500 bg-red-50 animate-pulse")}>
              <Mic className="h-5 w-5" />
            </Button>
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
              placeholder="Ask anything about FAST NU..."
              className="min-h-[44px] max-h-[150px] w-full resize-none border-0 bg-transparent px-2 py-3 focus-visible:ring-0 shadow-none"
              disabled={isLoading}
            />
            <Button onClick={() => handleSend()} disabled={!input.trim() || isLoading} size="icon" className="h-10 w-10 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm transition-all">
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
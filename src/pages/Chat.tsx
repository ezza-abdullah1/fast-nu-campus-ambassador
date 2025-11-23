import { useState, useRef, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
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
import ReactMarkdown from "react-markdown";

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
  title: string;
  date: string;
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
  
  // NEW: State for the Sidebar History
  const [historySessions, setHistorySessions] = useState<ChatSession[]>([]);
  
  const [input, setInput] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [userId, setUserId] = useState("");

  // 1. Initialize User ID on mount
  useEffect(() => {
    let storedId = localStorage.getItem("campus_agent_userid");
    if (!storedId) {
      storedId = "user-" + Math.random().toString(36).substr(2, 9);
      localStorage.setItem("campus_agent_userid", storedId);
    }
    setUserId(storedId);
  }, []);

  // 2. Fetch History when User ID is ready
  useEffect(() => {
    const fetchHistory = async () => {
      if (!userId) return; 

      try {
        const response = await fetch(`${HISTORY_API_URL}?userId=${userId}`);
        const data = await response.json();

        if (data.success && Array.isArray(data.history)) {
          // A. Process Main Chat Messages
          const loadedMessages: Message[] = data.history.map((msg: any) => ({
            id: msg.id,
            role: msg.role,
            content: msg.content,
            timestamp: new Date(msg.timestamp),
          }));
          setMessages(loadedMessages);

          // B. Process Sidebar History (Extract User Queries)
          const sidebarData: ChatSession[] = loadedMessages
            .filter((msg) => msg.role === 'user')
            .reverse() 
            .map((msg) => ({
              id: msg.id,
              title: msg.content.length > 30 ? msg.content.substring(0, 30) + "..." : msg.content,
              date: msg.timestamp.toLocaleDateString([], { month: 'short', day: 'numeric' })
            }));
          
          setHistorySessions(sidebarData);
        }
      } catch (error) {
        console.error("Failed to load conversation history:", error);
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

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  const startNewChat = () => {
    setActiveSessionId(null);
    setInput("");
    if (window.innerWidth < 768) setIsSidebarOpen(false);
  };

  const handleSidebarClick = (id: string) => {
    setActiveSessionId(id);
    if (window.innerWidth < 768) setIsSidebarOpen(false);
  };

  // --- SEND FUNCTION ---
  const handleSend = async (textOverride?: string) => {
    const textToSend = textOverride || input;
    if (!textToSend.trim()) return;

    const tempId = Date.now().toString();

    // 1. Add User Message immediately
    const userMessage: Message = {
      id: tempId,
      role: "user",
      content: textToSend,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    
    // Update Sidebar immediately
    setHistorySessions(prev => [{
        id: tempId,
        title: textToSend.length > 30 ? textToSend.substring(0, 30) + "..." : textToSend,
        date: "Just now"
    }, ...prev]);

    setInput("");
    setIsLoading(true); 

    try {
      const response = await fetch(N8N_WEBHOOK_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: textToSend,
          userId: userId,
        }),
      });

      if (!response.ok) {
        throw new Error("Network response was not ok");
      }

      const data = await response.json();

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.response || "Sorry, I didn't get a valid response.", 
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);

    } catch (error) {
      console.error("Error:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "Sorry, I'm having trouble connecting. Please try again later.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false); 
    }
  };

  const handleVoiceInput = () => {
    setIsRecording(!isRecording);
  };

  const handleFeedback = (messageId: string, feedback: "up" | "down") => {
    setMessages((prev) =>
      prev.map((msg) => (msg.id === messageId ? { ...msg, feedback } : msg))
    );
  };

  return (
    <div className="flex h-[calc(100vh-3.5rem)] overflow-hidden bg-background">
      {/* --- Sidebar (History) --- */}
      <aside
        className={cn(
          "bg-muted/30 border-r border-border transition-all duration-300 flex flex-col fixed md:relative z-20 h-full",
          isSidebarOpen
            ? "w-64 translate-x-0"
            : "w-0 -translate-x-full md:w-0 md:translate-x-0 opacity-0 md:opacity-100 overflow-hidden"
        )}
      >
        <div className="p-4 border-b border-border flex items-center justify-between">
          <Button
            onClick={startNewChat}
            className="w-full justify-start gap-2 bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary border-0"
            variant="outline"
          >
            <Plus className="h-4 w-4" /> New Chat
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-6">
          <div>
            <h3 className="text-xs font-semibold text-muted-foreground px-2 mb-2">
              Recent
            </h3>
            <div className="space-y-1">
              {historySessions.length === 0 ? (
                 <div className="text-xs text-muted-foreground px-2">No recent chats</div>
              ) : (
                historySessions.map((session) => (
                  <button
                    key={session.id}
                    onClick={() => handleSidebarClick(session.id)}
                    className={cn(
                      "w-full text-left px-3 py-2 rounded-md text-sm flex items-center gap-3 transition-colors",
                      activeSessionId === session.id
                        ? "bg-accent text-accent-foreground"
                        : "hover:bg-muted text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <MessageSquare className="h-4 w-4 flex-shrink-0" />
                    <div className="flex-1 overflow-hidden">
                        <span className="truncate block font-medium">{session.title}</span>
                        <span className="text-[10px] opacity-70 block">{session.date}</span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* --- Main Chat Area --- */}
      <main className="flex-1 flex flex-col min-w-0 bg-background relative w-full h-full">
        {/* Header */}
        <header className="h-14 flex-shrink-0 border-b border-border flex items-center justify-between px-4 bg-background/95 backdrop-blur z-10">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleSidebar}
              className="md:hidden"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleSidebar}
              className="hidden md:flex text-muted-foreground"
            >
               <Menu className="h-5 w-5" />
            </Button>
            <span className="font-semibold text-sm">
               FAST Campus Advisor
            </span>
          </div>
          {messages.length > 0 && (
            <Button
              variant="ghost"
              size="icon"
              onClick={startNewChat}
              title="Clear Chat"
            >
              <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
            </Button>
          )}
        </header>

        {/* Messages List */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 scroll-smooth">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
                <Bot className="h-8 w-8 text-primary" />
              </div>
              <h2 className="text-2xl font-bold mb-2">FAST Campus Advisor</h2>
              <p className="text-muted-foreground max-w-md mb-8">
                Your AI guide for academics, facilities, and campus life.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-2xl">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => handleSend(suggestion)}
                    className="p-3 text-sm text-left border rounded-xl hover:bg-muted/50 hover:border-primary/50 transition-all flex items-center justify-between group"
                  >
                    {suggestion}
                    <Send className="h-3 w-3 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all text-primary" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6 max-w-3xl mx-auto pb-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "flex gap-4 w-full",
                    message.role === "user" ? "justify-end" : "justify-start"
                  )}
                >
                  {message.role === "assistant" && (
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex-shrink-0 flex items-center justify-center mt-1">
                      <Bot className="h-5 w-5 text-primary" />
                    </div>
                  )}

                  <div
                    className={cn(
                      "flex flex-col max-w-[85%] md:max-w-[75%]",
                      message.role === "user" ? "items-end" : "items-start"
                    )}
                  >
                    <Card
                      className={cn(
                        "p-4 shadow-sm border-0",
                        message.role === "user"
                          ? "bg-primary text-primary-foreground rounded-2xl rounded-tr-sm"
                          : "bg-muted/50 text-foreground rounded-2xl rounded-tl-sm"
                      )}
                    >
                      {/* MARKDOWN RENDERING HERE */}
                      <div className="text-sm md:text-base leading-relaxed markdown-content">
                        <ReactMarkdown
                          components={{
                            strong: ({node, ...props}) => <span className="font-bold" {...props} />,
                            ul: ({node, ...props}) => <ul className="list-disc ml-4 my-1" {...props} />,
                            ol: ({node, ...props}) => <ol className="list-decimal ml-4 my-1" {...props} />,
                            li: ({node, ...props}) => <li className="my-0.5" {...props} />,
                            p: ({node, ...props}) => <p className="mb-2 last:mb-0" {...props} />,
                            a: ({node, ...props}) => <a className="text-blue-500 hover:underline" target="_blank" rel="noopener noreferrer" {...props} />,
                          }}
                        >
                          {message.content}
                        </ReactMarkdown>
                      </div>
                    </Card>

                    {/* Timestamp & Feedback */}
                    <div className="flex items-center gap-2 mt-1 px-1">
                      <span className="text-[10px] text-muted-foreground opacity-70">
                        {message.timestamp.toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                      {message.role === "assistant" && (
                        <div className="flex gap-1 ml-2">
                          <button
                            onClick={() => handleFeedback(message.id, "up")}
                            className={cn(
                              "p-1 rounded hover:bg-muted transition-colors",
                              message.feedback === "up"
                                ? "text-green-600"
                                : "text-muted-foreground"
                            )}
                          >
                            <ThumbsUp className="h-3 w-3" />
                          </button>
                          <button
                            onClick={() => handleFeedback(message.id, "down")}
                            className={cn(
                              "p-1 rounded hover:bg-muted transition-colors",
                              message.feedback === "down"
                                ? "text-red-600"
                                : "text-muted-foreground"
                            )}
                          >
                            <ThumbsDown className="h-3 w-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {message.role === "user" && (
                    <div className="w-8 h-8 rounded-full bg-muted flex-shrink-0 flex items-center justify-center mt-1">
                      <User className="h-5 w-5 text-muted-foreground" />
                    </div>
                  )}
                </div>
              ))}
              
              {/* LOADING INDICATOR */}
              {isLoading && (
                 <div className="flex gap-4 w-full justify-start">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex-shrink-0 flex items-center justify-center mt-1">
                      <Bot className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex items-center mt-2">
                        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                        <span className="ml-2 text-sm text-muted-foreground">Thinking...</span>
                    </div>
                 </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="flex-shrink-0 p-4 bg-background border-t border-border w-full z-10">
          <div className="max-w-3xl mx-auto relative flex items-end gap-2 bg-muted/30 p-2 rounded-2xl border border-input focus-within:ring-1 focus-within:ring-ring transition-all">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleVoiceInput}
              className={cn(
                "h-10 w-10 rounded-xl flex-shrink-0 text-muted-foreground hover:text-foreground",
                isRecording && "text-red-500 bg-red-50 animate-pulse"
              )}
            >
              <Mic className="h-5 w-5" />
            </Button>

            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Ask anything about FAST NU..."
              className="min-h-[44px] max-h-[150px] w-full resize-none border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 px-2 py-3 scrollbar-hide"
              style={{ height: "44px" }}
              disabled={isLoading}
            />

            <Button
              onClick={() => handleSend()}
              disabled={!input.trim() || isLoading}
              size="icon"
              className="h-10 w-10 rounded-xl flex-shrink-0 bg-primary hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                 <Loader2 className="h-4 w-4 animate-spin text-white" />
              ) : (
                 <Send className="h-4 w-4 text-white" />
              )}
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
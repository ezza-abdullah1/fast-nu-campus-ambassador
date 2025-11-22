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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

// --- Types ---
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

// --- Mock Data ---
const MOCK_HISTORY: ChatSession[] = [
  { id: "1", title: "CS101 Course Outline", date: "Today" },
  { id: "2", title: "Cafeteria Menu Prices", date: "Yesterday" },
  { id: "3", title: "Bus Route for Johar Town", date: "Previous 7 Days" },
  { id: "4", title: "Scholarship Criteria", date: "Previous 7 Days" },
];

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
  const [input, setInput] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true); // Desktop default
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);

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
  }, [messages]);

  // Toggle Sidebar for mobile responsiveness
  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  const startNewChat = () => {
    setMessages([]);
    setActiveSessionId(null);
    setInput("");
    if (window.innerWidth < 768) setIsSidebarOpen(false);
  };

  const loadSession = (id: string) => {
    setActiveSessionId(id);
    const session = MOCK_HISTORY.find((s) => s.id === id);

    // Simulating loading data
    setMessages([
      {
        id: "h1",
        role: "user",
        content: session?.title || "Previous query",
        timestamp: new Date(),
      },
      {
        id: "h2",
        role: "assistant",
        content: "This is a loaded history message.",
        timestamp: new Date(),
      },
    ]);

    if (window.innerWidth < 768) setIsSidebarOpen(false);
  };

  const handleSend = (textOverride?: string) => {
    const textToSend = textOverride || input;
    if (!textToSend.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: textToSend,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");

    // Simulate AI response
    setTimeout(() => {
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: `I'm here to help you with "${textToSend}". This is a demo response from FAST Advisor.`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
    }, 1000);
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
          {/* History Groups */}
          <div>
            <h3 className="text-xs font-semibold text-muted-foreground px-2 mb-2">
              Recent
            </h3>
            <div className="space-y-1">
              {MOCK_HISTORY.map((session) => (
                <button
                  key={session.id}
                  onClick={() => loadSession(session.id)}
                  className={cn(
                    "w-full text-left px-3 py-2 rounded-md text-sm flex items-center gap-3 transition-colors",
                    activeSessionId === session.id
                      ? "bg-accent text-accent-foreground"
                      : "hover:bg-muted text-muted-foreground hover:text-foreground"
                  )}
                >
                  <MessageSquare className="h-4 w-4 flex-shrink-0" />
                  <span className="truncate">{session.title}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Removed the Profile Section here as requested */}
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
              {isSidebarOpen ? (
                <Menu className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </Button>
            <span className="font-semibold text-sm">
              {activeSessionId
                ? MOCK_HISTORY.find((s) => s.id === activeSessionId)?.title
                : "New Conversation"}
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

        {/* Messages List - This area scrolls */}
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
                      <p className="whitespace-pre-wrap leading-relaxed text-sm md:text-base">
                        {message.content}
                      </p>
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
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Area - Fixed at bottom via flex layout */}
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
            />

            <Button
              onClick={() => handleSend()}
              disabled={!input.trim()}
              size="icon"
              className="h-10 w-10 rounded-xl flex-shrink-0 bg-primary hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="h-4 w-4 text-white" />
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}

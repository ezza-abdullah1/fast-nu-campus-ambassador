// src/pages/Chat.tsx
import { useState, useRef, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Send,
  Mic,
  MicOff,
  ThumbsUp,
  ThumbsDown,
  Menu,
  Bot,
  User,
  Loader2,
  Volume2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ChatSidebar } from "@/components/ChatSideBar";
import { Message, ChatSession, DBRow } from "@/types";

// --- CONFIGURATION ---
const N8N_WEBHOOK_URL = "https://manal-mukhtar.app.n8n.cloud/webhook/campus-query"; 
const HISTORY_API_URL = "https://manal-mukhtar.app.n8n.cloud/webhook/chat-history"; 
const CHAT_EDIT_WEBHOOK_URL ="https://manal-mukhtar.app.n8n.cloud/webhook/session-manager";

// Helper: UUID Generator
function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}



export default function Chat() {
  const [searchParams] = useSearchParams();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // --- STATE ---
  const [messages, setMessages] = useState<Message[]>([]);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [input, setInput] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [userId, setUserId] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);
  const [isSpeaking, setIsSpeaking] = useState<string | null>(null);
  
  // Tracks the CURRENT conversation ID
  const [sessionId, setSessionId] = useState<string>("");

  // 1. Initialize User & Session
  useEffect(() => {
    let storedUserId = localStorage.getItem("campus_agent_userid");
    if (!storedUserId) {
      storedUserId = "user-" + Math.random().toString(36).substr(2, 9);
      localStorage.setItem("campus_agent_userid", storedUserId);
    }
    setUserId(storedUserId);
    setSessionId(generateUUID()); // Start with a fresh session ID
  }, []);

  // 2. Fetch & Group History
  useEffect(() => {
    const fetchHistory = async () => {
      if (!userId) return;
      try {
        const res = await fetch(`${HISTORY_API_URL}?userId=${userId}`);
        const data = await res.json();

        if (data.success && Array.isArray(data.history)) {
          // --- LOGIC: Group flat DB rows into Sessions ---
          const rawRows: DBRow[] = data.history;
          const sessionMap: Record<string, ChatSession> = {};

          // Process oldest to newest to build history correctly
          rawRows.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

          rawRows.forEach(row => {
            const sId = row.session_id || "unknown-session";
            
            // If session doesn't exist in map, create it
            if (!sessionMap[sId]) {
              sessionMap[sId] = {
                sessionId: sId,
                title: row.query, // First query becomes the title initially
                lastActive: new Date(row.created_at),
                messages: []
              };
            }

            // If we have a stored title from DB (requires your history endpoint to return titles), update it.
            // For now, we assume the history endpoint relies on query/response logs.
            
            // Add Query (User)
            sessionMap[sId].messages.push({
              id: `q-${row.id}`,
              role: "user",
              content: row.query,
              timestamp: new Date(row.created_at)
            });

            // Add Response (Assistant)
            sessionMap[sId].messages.push({
              id: `a-${row.id}`,
              role: "assistant",
              content: row.response,
              timestamp: new Date(new Date(row.created_at).getTime() + 1000) // slight offset
            });

            // Update timestamp
            sessionMap[sId].lastActive = new Date(row.created_at);
          });

          // Convert map to array and sort by newest first
          const sortedSessions = Object.values(sessionMap).sort(
            (a, b) => b.lastActive.getTime() - a.lastActive.getTime()
          );

          setSessions(sortedSessions);
        }
      } catch (error) {
        console.error("History Error:", error);
      }
    };

    fetchHistory();
  }, [userId]);

  // Handle URL params
  useEffect(() => {
    const query = searchParams.get("q");
    if (query) handleSend(query);
  }, [searchParams]);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Initialize Speech Recognition
  useEffect(() => {
    if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      
      recognitionInstance.continuous = false;
      recognitionInstance.interimResults = true;
      recognitionInstance.lang = 'en-US';

      recognitionInstance.onstart = () => {
        setIsListening(true);
      };

      recognitionInstance.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0])
          .map((result: any) => result.transcript)
          .join('');
        
        setInput(transcript);
      };

      recognitionInstance.onend = () => {
        setIsListening(false);
      };

      recognitionInstance.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      setRecognition(recognitionInstance);
    }
  }, []);

  // Speech Recognition Handlers
  const startListening = () => {
    if (recognition && !isListening) {
      setInput(''); // Clear input before starting
      recognition.start();
    }
  };

  const stopListening = () => {
    if (recognition && isListening) {
      recognition.stop();
    }
  };

  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  // Text-to-Speech Functionality
  const speakMessage = (messageId: string, text: string) => {
    if ('speechSynthesis' in window) {
      // Stop any currently speaking message
      if (isSpeaking) {
        window.speechSynthesis.cancel();
        setIsSpeaking(null);
        if (isSpeaking === messageId) {
          return; // Toggle off if same message
        }
      }

      // Clean the text for better speech synthesis
      const cleanText = text
        // Remove markdown formatting
        .replace(/\*\*(.*?)\*\*/g, '$1')  // Bold **text**
        .replace(/\*(.*?)\*/g, '$1')      // Italic *text*
        .replace(/`(.*?)`/g, '$1')        // Inline code `text`
        .replace(/```[\s\S]*?```/g, '')   // Code blocks
        .replace(/#{1,6}\s/g, '')         // Headers
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Links [text](url)
        .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1') // Images ![alt](url)
        .replace(/^\s*[-*+]\s/gm, '')     // List items
        .replace(/^\s*\d+\.\s/gm, '')     // Numbered lists
        .replace(/^\s*>\s/gm, '')         // Blockquotes
        .replace(/\n{2,}/g, '. ')         // Multiple newlines to periods
        .replace(/\n/g, '. ')             // Single newlines to periods
        .replace(/\s+/g, ' ')             // Multiple spaces to single
        .trim();

      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 0.8;
      
      utterance.onstart = () => {
        setIsSpeaking(messageId);
      };
      
      utterance.onend = () => {
        setIsSpeaking(null);
      };
      
      utterance.onerror = () => {
        setIsSpeaking(null);
      };

      window.speechSynthesis.speak(utterance);
    }
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(null);
    }
  };

  // --- ACTIONS ---

  const handleNewChat = () => {
    setSessionId(generateUUID());
    setMessages([]);
    setInput("");
    if (window.innerWidth < 768) setIsSidebarOpen(false);
  };

  const handleSelectSession = (session: ChatSession) => {
    setSessionId(session.sessionId);
    setMessages(session.messages);
    if (window.innerWidth < 768) setIsSidebarOpen(false);
  };

  // --- NEW: Handle Rename Session ---
  const handleRenameSession = async (targetSessionId: string, newTitle: string) => {
    // 1. Optimistic UI Update
    setSessions((prev) =>
      prev.map((s) =>
        s.sessionId === targetSessionId ? { ...s, title: newTitle } : s
      )
    );

    // 2. API Call to n8n
    try {
      await fetch(CHAT_EDIT_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "rename",
          sessionId: targetSessionId,
          newTitle: newTitle,
        }),
      });
    } catch (error) {
      console.error("Failed to rename session:", error);
      // Optionally revert state here if needed
    }
  };

  // --- NEW: Handle Delete Session ---
  const handleDeleteSession = async (targetSessionId: string) => {
    // 1. Optimistic UI Update
    setSessions((prev) => prev.filter((s) => s.sessionId !== targetSessionId));

    // If the deleted session was the active one, clear the screen
    if (sessionId === targetSessionId) {
        handleNewChat();
    }

    // 2. API Call to n8n
    try {
      await fetch(CHAT_EDIT_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "delete",
          sessionId: targetSessionId,
        }),
      });
    } catch (error) {
      console.error("Failed to delete session:", error);
    }
  };

  const extractResponseText = (data: any): string => {
    if (!data) return "";
    if (typeof data === "string") return data;
    if (Array.isArray(data)) return data.length > 0 ? extractResponseText(data[0]) : "";
    if (typeof data === "object") {
       const keys = ['response', 'output', 'text', 'message', 'content', 'answer'];
       for (const key of keys) {
         if (data[key] && typeof data[key] === 'string') return data[key];
       }
    }
    return JSON.stringify(data);
  };

  const handleSend = async (textOverride?: string) => {
    const textToSend = textOverride || input;
    if (!textToSend.trim()) return;

    const tempId = Date.now().toString();

    // 1. Optimistic Update
    const userMsg: Message = { id: `${tempId}-q`, role: "user", content: textToSend, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch(N8N_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: textToSend, userId, sessionId }),
      });

      if (!res.ok) throw new Error("Network response was not ok");
      
      const rawData = await res.json();
      const responseText = extractResponseText(rawData);

      const botMsg: Message = { id: `${tempId}-a`, role: "assistant", content: responseText, timestamp: new Date() };
      setMessages(prev => [...prev, botMsg]);

      // 2. Update Sidebar Live
      setSessions(prev => {
        const existingIndex = prev.findIndex(s => s.sessionId === sessionId);
        if (existingIndex > -1) {
          // Update existing session
          const updatedSessions = [...prev];
          updatedSessions[existingIndex] = {
            ...updatedSessions[existingIndex],
            lastActive: new Date(),
            messages: [...updatedSessions[existingIndex].messages, userMsg, botMsg]
          };
          // Move to top
          return [updatedSessions[existingIndex], ...updatedSessions.filter((_, i) => i !== existingIndex)];
        } else {
          // Create new session entry
          const newSession: ChatSession = {
            sessionId: sessionId,
            title: textToSend, // Use first message as title
            lastActive: new Date(),
            messages: [userMsg, botMsg]
          };
          return [newSession, ...prev];
        }
      });

    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, { id: "err", role: "assistant", content: "Error connecting to server.", timestamp: new Date() }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-3.5rem)] overflow-hidden bg-background">
      <ChatSidebar 
        isOpen={isSidebarOpen}
        sessions={sessions}
        activeSessionId={sessionId}
        onSelectSession={handleSelectSession}
        onNewChat={handleNewChat}
        onCloseMobile={() => setIsSidebarOpen(false)}
        // --- PASS THE NEW HANDLERS ---
        onRenameSession={handleRenameSession}
        onDeleteSession={handleDeleteSession}
      />

      <main className="flex-1 flex flex-col min-w-0 bg-background relative w-full h-full">
        <header className="h-14 flex-shrink-0 border-b border-border flex items-center justify-between px-4 bg-background/95 backdrop-blur z-10">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="md:hidden">
              <Menu className="h-5 w-5" />
            </Button>
            <span className="font-semibold text-sm">FAST Campus Advisor</span>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-6 scroll-smooth">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 animate-in fade-in zoom-in-95 duration-300">
               <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
                <Bot className="h-8 w-8 text-primary" />
              </div>
              <h2 className="text-2xl font-bold mb-2">How can I help you?</h2>
              <p className="text-gray-700 dark:text-gray-300 max-w-md">
                Start a conversation by typing your question below. I'm here to help with campus information, course details, and more.
              </p>
            </div>
          ) : (
            <div className="space-y-6 max-w-3xl mx-auto pb-4">
              {messages.map((msg) => (
                <div key={msg.id} className={cn("flex gap-4 w-full animate-in slide-in-from-bottom-2 duration-300", msg.role === "user" ? "justify-end" : "justify-start")}>
                  {msg.role === "assistant" && (
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex-shrink-0 flex items-center justify-center mt-1 border border-primary/20">
                      <Bot className="h-5 w-5 text-primary" />
                    </div>
                  )}
                  <div className={cn("flex flex-col max-w-[85%] md:max-w-[75%]", msg.role === "user" ? "items-end" : "items-start")}>
                    <Card className={cn("p-4 shadow-sm border-0", msg.role === "user" ? "bg-primary text-primary-foreground rounded-2xl rounded-tr-sm" : "bg-muted/50 rounded-2xl rounded-tl-sm")}>
                      <div className="text-sm md:text-base leading-relaxed break-words font-normal">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                      </div>
                    </Card>
                    <div className="flex items-center gap-2 mt-1 px-1">
                      <span className="text-[10px] text-muted-foreground/60">
                        {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <button
                        onClick={() => speakMessage(msg.id, msg.content)}
                        className={`p-1 rounded-full hover:bg-muted/50 transition-colors ${
                          isSpeaking === msg.id ? 'text-blue-600 animate-pulse' : 'text-muted-foreground/40 hover:text-muted-foreground'
                        }`}
                        title={isSpeaking === msg.id ? "Stop reading" : "Read message aloud"}
                      >
                        <Volume2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                   {msg.role === "user" && (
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
          <div className="max-w-3xl mx-auto relative flex items-end gap-2 bg-muted/30 p-2 rounded-2xl border-2 border-input focus-within:ring-2 focus-within:ring-primary focus-within:border-primary transition-all shadow-sm">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
              placeholder="Ask anything..."
              className="min-h-[44px] max-h-[150px] w-full resize-none border-0 bg-transparent px-2 py-3 focus-visible:ring-0 shadow-none text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400"
              disabled={isLoading}
            />
            <Button 
              onClick={toggleListening} 
              disabled={isLoading} 
              size="icon" 
              className={`h-10 w-10 rounded-xl shadow-sm transition-all ${
                isListening 
                  ? 'bg-red-500 text-white hover:bg-red-600 animate-pulse' 
                  : 'bg-primary text-primary-foreground hover:bg-primary/90'
              }`}
              title={isListening ? "Stop recording" : "Start voice input"}
            >
              {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </Button>
            <Button onClick={() => handleSend()} disabled={!input.trim() || isLoading} size="icon" className="h-10 w-10 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm transition-all">
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
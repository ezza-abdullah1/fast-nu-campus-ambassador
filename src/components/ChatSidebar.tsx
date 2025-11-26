// src/components/ChatSidebar.tsx
import { useState, useRef, useEffect } from "react";
import { MessageSquare, Plus, Trash2, X, Edit2, Check, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ChatSession } from "@/types";

interface ChatSidebarProps {
  isOpen: boolean;
  sessions: ChatSession[];
  activeSessionId: string;
  onSelectSession: (session: ChatSession) => void;
  onNewChat: () => void;
  onCloseMobile: () => void;
  onDeleteSession: (sessionId: string) => void;
  onRenameSession: (sessionId: string, newTitle: string) => void;
}

export function ChatSidebar({
  isOpen,
  sessions,
  activeSessionId,
  onSelectSession,
  onNewChat,
  onCloseMobile,
  onDeleteSession,
  onRenameSession,
}: ChatSidebarProps) {
  // --- STATE ---
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  
  // New State for the Delete Modal
  const [sessionToDelete, setSessionToDelete] = useState<string | null>(null);
  
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input when editing starts
  useEffect(() => {
    if (editingId && inputRef.current) {
      inputRef.current.focus();
    }
  }, [editingId]);

  // --- RENAME HANDLERS ---
  const handleStartEdit = (e: React.MouseEvent, session: ChatSession) => {
    e.stopPropagation();
    setEditingId(session.sessionId);
    setEditTitle(session.title);
  };

  const handleSaveEdit = (e?: React.MouseEvent | React.KeyboardEvent) => {
    e?.stopPropagation();
    if (editingId && editTitle.trim()) {
      onRenameSession(editingId, editTitle.trim());
      setEditingId(null);
    }
  };

  const handleCancelEdit = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setEditingId(null);
    setEditTitle("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSaveEdit(e);
    } else if (e.key === "Escape") {
      handleCancelEdit();
    }
  };

  // --- DELETE HANDLERS ---
  
  // 1. Trigger the Modal (Don't delete yet)
  const initiateDelete = (e: React.MouseEvent, sessionId: string) => {
    e.stopPropagation();
    setSessionToDelete(sessionId);
  };

  // 2. Actually Delete
  const confirmDelete = () => {
    if (sessionToDelete) {
      onDeleteSession(sessionToDelete);
      setSessionToDelete(null); // Close modal
    }
  };

  // 3. Cancel Delete
  const cancelDelete = () => {
    setSessionToDelete(null);
  };

  // Group sessions by date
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

    sessions.forEach((session) => {
      const time = session.lastActive.getTime();
      if (time >= todayStart) groups[0].sessions.push(session);
      else if (time >= yesterdayStart) groups[1].sessions.push(session);
      else if (time >= lastWeekStart) groups[2].sessions.push(session);
      else groups[3].sessions.push(session);
    });

    return groups.filter((g) => g.sessions.length > 0);
  };

  return (
    <>
      <aside
        className={cn(
          "bg-muted/30 border-r border-border transition-all duration-300 flex flex-col fixed md:relative z-20 h-full bg-background",
          isOpen ? "w-72 translate-x-0" : "w-0 -translate-x-full md:w-0 opacity-0 md:opacity-100 overflow-hidden"
        )}
      >
        <div className="p-4 border-b border-border flex items-center justify-between">
          <Button onClick={onNewChat} className="flex-1 justify-start gap-2 bg-primary text-primary-foreground" variant="default">
            <Plus className="h-4 w-4" /> New Chat
          </Button>
          <Button variant="ghost" size="icon" className="md:hidden ml-2" onClick={onCloseMobile}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          {sessions.length === 0 ? (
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
                      <div
                        key={session.sessionId}
                        className={cn(
                          "relative w-full text-left px-3 py-2.5 rounded-md text-sm flex items-center gap-3 transition-colors group cursor-pointer",
                          activeSessionId === session.sessionId
                            ? "bg-accent text-accent-foreground font-medium shadow-sm"
                            : "hover:bg-muted text-muted-foreground hover:text-foreground"
                        )}
                        onClick={() => {
                          if (editingId !== session.sessionId) {
                            onSelectSession(session);
                          }
                        }}
                      >
                        <MessageSquare className={cn("h-4 w-4 flex-shrink-0", activeSessionId === session.sessionId ? "text-primary" : "opacity-50")} />
                        
                        {editingId === session.sessionId ? (
                          <div className="flex flex-1 items-center gap-1 min-w-0 animate-in fade-in zoom-in-95 duration-200">
                            <input
                              ref={inputRef}
                              value={editTitle}
                              onChange={(e) => setEditTitle(e.target.value)}
                              onKeyDown={handleKeyDown}
                              onClick={(e) => e.stopPropagation()}
                              className="flex-1 h-6 text-sm bg-background border border-input rounded px-1.5 focus:outline-none focus:ring-1 focus:ring-ring min-w-0"
                            />
                            <Button size="icon" variant="ghost" className="h-6 w-6 shrink-0 hover:bg-green-500/10 hover:text-green-600" onClick={handleSaveEdit}>
                              <Check className="h-3 w-3" />
                            </Button>
                            <Button size="icon" variant="ghost" className="h-6 w-6 shrink-0 hover:bg-red-500/10 hover:text-red-600" onClick={handleCancelEdit}>
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        ) : (
                          <>
                            <span className="truncate flex-1">
                              {session.title}
                            </span>
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity absolute right-2 bg-gradient-to-l from-background via-background/80 to-transparent pl-4">
                              <Button size="icon" variant="ghost" className="h-6 w-6 text-muted-foreground hover:text-foreground" onClick={(e) => handleStartEdit(e, session)}>
                                <Edit2 className="h-3 w-3" />
                              </Button>
                              {/* Click this triggers the custom modal logic */}
                              <Button size="icon" variant="ghost" className="h-6 w-6 text-muted-foreground hover:text-destructive" onClick={(e) => initiateDelete(e, session.sessionId)}>
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>

      {/* --- CUSTOM DELETE CONFIRMATION MODAL --- */}
      {sessionToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-background border border-border rounded-xl shadow-xl p-6 animate-in zoom-in-95 duration-200 m-4">
            
            <div className="flex items-center gap-4 mb-4">
              <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">Delete Chat?</h3>
                <p className="text-sm text-muted-foreground">
                  This action cannot be undone. This will permanently delete the conversation history.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={cancelDelete}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={confirmDelete}>
                Delete Chat
              </Button>
            </div>

          </div>
        </div>
      )}
    </>
  );
}
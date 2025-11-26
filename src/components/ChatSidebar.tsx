// src/components/ChatSidebar.tsx
import { MessageSquare, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ChatSession } from "@/types"; // Import from your types file

interface ChatSidebarProps {
  isOpen: boolean;
  sessions: ChatSession[];
  activeSessionId: string;
  onSelectSession: (session: ChatSession) => void;
  onNewChat: () => void;
  onCloseMobile: () => void;
}

export function ChatSidebar({ 
  isOpen, 
  sessions, 
  activeSessionId, 
  onSelectSession, 
  onNewChat,
  onCloseMobile
}: ChatSidebarProps) {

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
                    <button
                      key={session.sessionId}
                      onClick={() => onSelectSession(session)}
                      className={cn(
                        "w-full text-left px-3 py-2.5 rounded-md text-sm flex items-center gap-3 transition-colors group",
                        activeSessionId === session.sessionId
                          ? "bg-accent text-accent-foreground font-medium shadow-sm"
                          : "hover:bg-muted text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <MessageSquare className={cn("h-4 w-4 flex-shrink-0", activeSessionId === session.sessionId ? "text-primary" : "opacity-50 group-hover:opacity-100")} />
                      <span className="truncate block flex-1">
                        {session.title}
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
  );
}
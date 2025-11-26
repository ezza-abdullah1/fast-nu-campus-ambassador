// src/types.ts

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  feedback?: "up" | "down";
}

// Represents a raw row from your Postgres DB
export interface DBRow {
  id: number;
  user_id: string;
  query: string;
  response: string;
  created_at: string;
  source: string;
  session_id: string;
}

// Represents a grouped conversation in the Sidebar
export interface ChatSession {
  sessionId: string;
  title: string;      // Usually the first question asked
  lastActive: Date;   // To sort by "Today", "Yesterday"
  messages: Message[]; // All messages in this session
}
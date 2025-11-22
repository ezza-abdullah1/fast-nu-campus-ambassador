// src/services/n8nService.ts

const N8N_URL = import.meta.env.VITE_N8N_WEBHOOK_URL;

if (!N8N_URL) {
  console.error("❌ Missing VITE_N8N_WEBHOOK_URL in .env file");
  console.error("Add: VITE_N8N_WEBHOOK_URL=https://your-n8n.app.n8n.cloud");
}

interface BotResponse {
  answer?: string;
  response?: string;
  sources?: Array<{
    title: string;
    url: string;
  }>;
  timestamp?: string;
  error?: string;
}

export const sendQuestionToBot = async (
  question: string, 
  userId: string, 
  sessionId: string
): Promise<BotResponse> => {
  try {
    console.log("📤 Sending to n8n:", { question, userId, sessionId });
    
    const response = await fetch(`${N8N_URL}/webhook/ask-question`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        question: question,
        user_id: userId,
        session_id: sessionId
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    console.log("📥 Received from n8n:", data);
    
    return data;
  } catch (error) {
    console.error("❌ Chat Error:", error);
    throw error;
  }
};

// Get conversation history
export const getConversationHistory = async (
  userId: string, 
  sessionId: string
) => {
  try {
    const response = await fetch(
      `${N8N_URL}/webhook/get-history?user_id=${userId}&session_id=${sessionId}`
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error("❌ History Error:", error);
    throw error;
  }
};
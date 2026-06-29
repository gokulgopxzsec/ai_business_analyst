import { UploadResponse, AnalyticsResponse } from "./types";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export async function uploadCSV(file: File): Promise<UploadResponse> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${BASE_URL}/api/upload`, { method: "POST", body: form });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail ?? "Upload failed");
  }
  return res.json();
}

export async function fetchAnalytics(sessionId: string): Promise<AnalyticsResponse> {
  const res = await fetch(`${BASE_URL}/api/analytics?session_id=${sessionId}`);
  if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail ?? "Failed to fetch analytics");
  }
  return res.json();
}

export function createInsightStream(
  sessionId: string,
  onToken: (token: string) => void,
  onDone: () => void
): EventSource {
  const source = new EventSource(
    `${BASE_URL}/api/insights/stream?session_id=${sessionId}`
  );
  source.onmessage = (e) => {
    if (e.data === "[DONE]") {
      source.close();
      onDone();
    } else if (e.data.startsWith("ERROR: ")) {
      onToken(e.data.replace("ERROR: ", "❌ "));
    } else {
      onToken(e.data);
    }
  };
  source.onerror = () => {
      source.close();
      onDone();
  };
  return source;
}

export async function sendMessage(sessionId: string, message: string): Promise<{ answer: string, image_base64?: string }> {
  const res = await fetch(`${BASE_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ session_id: sessionId, message })
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail ?? "Failed to get answer");
  }
  return res.json();
}

export async function downloadPDFReport(sessionId: string, insightText: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/export/pdf`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ session_id: sessionId, insight_text: insightText })
  });
  
  if (!res.ok) throw new Error("Failed to generate PDF");
  
  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `BI_Report_${sessionId.slice(0, 5)}.pdf`;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  a.remove();
}
export type DocStatus = "uploading" | "processing" | "ready" | "failed";

export interface DocumentRecord {
  id: string;
  file_name: string;
  file_size: number;
  page_count: number | null;
  chunk_count: number | null;
  status: DocStatus;
  error_message: string | null;
  created_at: string;
  processed_at: string | null;
}

export interface SourceRef {
  document_name: string;
  page?: number;
  section?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources: SourceRef[] | null;
  created_at: string;
  error?: boolean;
}

export interface ConversationRecord {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

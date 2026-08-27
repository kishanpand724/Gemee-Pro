export interface GroundingSource {
  title?: string;
  uri?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  sources?: GroundingSource[];
  isError?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
  systemPersona?: string;
  webSearchEnabled?: boolean;
}

export type PersonaType =
  | 'assistant'
  | 'coder'
  | 'medical'
  | 'student'
  | 'teacher'
  | 'legal'
  | 'finance'
  | 'scientist'
  | 'creative';

export interface PersonaOption {
  id: PersonaType;
  name: string;
  description: string;
  icon: string;
  systemInstruction: string;
}

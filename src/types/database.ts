import type {
  Agent,
  Appointment,
  Business,
  Conversation,
  Faq,
  Service,
} from "@/types";

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type Table<T> = {
  Row: T;
  Insert: Partial<T>;
  Update: Partial<T>;
  Relationships: [];
};

export interface Database {
  public: {
    Tables: {
      businesses: Table<Business>;
      agents: Table<Agent>;
      services: Table<Service>;
      faqs: Table<Faq>;
      appointments: Table<Appointment>;
      conversations: Table<Conversation>;
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

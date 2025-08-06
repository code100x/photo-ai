import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: typeof window !== 'undefined' ? localStorage : undefined,
    persistSession: true,
    autoRefreshToken: true,
  }
});

export type Database = {
  public: {
    Tables: {
      projects: {
        Row: {
          id: string;
          created_at: string;
          updated_at: string;
          name: string;
          description: string | null;
          user_id: string;
          image_url: string | null;
          is_public: boolean;
          likes_count: number;
          views_count: number;
        };
        Insert: {
          id?: string;
          created_at?: string;
          updated_at?: string;
          name: string;
          description?: string | null;
          user_id: string;
          image_url?: string | null;
          is_public?: boolean;
          likes_count?: number;
          views_count?: number;
        };
        Update: {
          id?: string;
          created_at?: string;
          updated_at?: string;
          name?: string;
          description?: string | null;
          user_id?: string;
          image_url?: string | null;
          is_public?: boolean;
          likes_count?: number;
          views_count?: number;
        };
      };
      photo_packs: {
        Row: {
          id: string;
          created_at: string;
          name: string;
          description: string;
          price: number;
          image_url: string | null;
          is_active: boolean;
          category: string;
          tags: string[] | null;
        };
        Insert: {
          id?: string;
          created_at?: string;
          name: string;
          description: string;
          price: number;
          image_url?: string | null;
          is_active?: boolean;
          category: string;
          tags?: string[] | null;
        };
        Update: {
          id?: string;
          created_at?: string;
          name?: string;
          description?: string;
          price?: number;
          image_url?: string | null;
          is_active?: boolean;
          category?: string;
          tags?: string[] | null;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
  };
};
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      audit_logs: {
        Row: {
          action: string
          actor_id: string
          actor_name: string
          actor_role: string
          created_at: string
          details: NonNullable<Json>
          entity_id: string | null
          entity_title: string
          entity_type: string
          id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id: string
          actor_name?: string
          actor_role?: string
          created_at?: string
          details?: NonNullable<Json>
          entity_id?: string | null
          entity_title?: string
          entity_type: string
          id?: string
        }
        Update: {
          action?: string
          actor_id?: string
          actor_name?: string
          actor_role?: string
          created_at?: string
          details?: NonNullable<Json>
          entity_id?: string | null
          entity_title?: string
          entity_type?: string
          id?: string
        }
        Relationships: []
      }
      exercises: {
        Row: {
          content: string
          created_at: string
          created_by: string
          difficulty: string
          duration: number
          id: string
          points: number
          solution: string
          subject: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          created_at?: string
          created_by: string
          difficulty?: string
          duration?: number
          id?: string
          points?: number
          solution?: string
          subject: string
          title: string
          updated_at?: string
        }
        Update: {
          content?: string
          created_at?: string
          created_by?: string
          difficulty?: string
          duration?: number
          id?: string
          points?: number
          solution?: string
          subject?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      learning_resources: {
        Row: {
          category: string
          created_at: string
          created_by: string
          description: string
          file_path: string | null
          id: string
          subject: string
          title: string
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          created_by: string
          description?: string
          file_path?: string | null
          id?: string
          subject?: string
          title: string
          updated_at?: string
          url: string
        }
        Update: {
          category?: string
          created_at?: string
          created_by?: string
          description?: string
          file_path?: string | null
          id?: string
          subject?: string
          title?: string
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      live_questions: {
        Row: {
          answer: string | null
          answered_by: string | null
          answered_by_name: string | null
          created_at: string
          id: string
          question: string
          session_id: string
          updated_at: string
          user_id: string
          user_name: string
        }
        ComputedFields: never
        Insert: {
          answer?: string | null
          answered_by?: string | null
          answered_by_name?: string | null
          created_at?: string
          id?: string
          question: string
          session_id: string
          updated_at?: string
          user_id: string
          user_name?: string
        }
        Update: {
          answer?: string | null
          answered_by?: string | null
          answered_by_name?: string | null
          created_at?: string
          id?: string
          question?: string
          session_id?: string
          updated_at?: string
          user_id?: string
          user_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "live_questions_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "live_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      live_sessions: {
        Row: {
          created_at: string
          created_by: string
          id: string
          scheduled_at: string
          status: string
          stream_link: string
          subject: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          scheduled_at: string
          status?: string
          stream_link: string
          subject: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          scheduled_at?: string
          status?: string
          stream_link?: string
          subject?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      motivational_quotes: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          is_active: boolean
          text: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          text: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          text?: string
          updated_at?: string
        }
        Relationships: []
      }
      past_exam_attempts: {
        Row: {
          correct: boolean
          created_at: string
          exam_id: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          correct?: boolean
          created_at?: string
          exam_id: string
          id?: string
          user_id: string
        }
        Update: {
          correct?: boolean
          created_at?: string
          exam_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "past_exam_attempts_exam_id_fkey"
            columns: ["exam_id"]
            isOneToOne: false
            referencedRelation: "past_exams"
            referencedColumns: ["id"]
          },
        ]
      }
      past_exam_progress: {
        Row: {
          branch: string
          created_at: string
          id: string
          points: number
          subject: string
          user_id: string
          year: number
        }
        ComputedFields: never
        Insert: {
          branch: string
          created_at?: string
          id?: string
          points?: number
          subject: string
          user_id: string
          year: number
        }
        Update: {
          branch?: string
          created_at?: string
          id?: string
          points?: number
          subject?: string
          user_id?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "past_exam_progress_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      past_exams: {
        Row: {
          branch: string
          created_at: string
          created_by: string
          duration: number
          exam_path: string
          id: string
          points: number
          solution_path: string | null
          subject: string
          title: string | null
          updated_at: string
          year: number
        }
        ComputedFields: never
        Insert: {
          branch: string
          created_at?: string
          created_by: string
          duration?: number
          exam_path: string
          id?: string
          points?: number
          solution_path?: string | null
          subject: string
          title?: string | null
          updated_at?: string
          year: number
        }
        Update: {
          branch?: string
          created_at?: string
          created_by?: string
          duration?: number
          exam_path?: string
          id?: string
          points?: number
          solution_path?: string | null
          subject?: string
          title?: string | null
          updated_at?: string
          year?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string
          id: string
          level: number
          points: number
          streak: number
          stream: Database["public"]["Enums"]["stream"] | null
          teacher_subject: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name?: string
          id: string
          level?: number
          points?: number
          streak?: number
          stream?: Database["public"]["Enums"]["stream"] | null
          teacher_subject?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          full_name?: string
          id?: string
          level?: number
          points?: number
          streak?: number
          stream?: Database["public"]["Enums"]["stream"] | null
          teacher_subject?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      qa_questions: {
        Row: {
          answer: string | null
          answered_by: string | null
          answered_by_name: string | null
          created_at: string
          id: string
          question: string
          subject: string
          updated_at: string
          user_id: string
          user_name: string
        }
        ComputedFields: never
        Insert: {
          answer?: string | null
          answered_by?: string | null
          answered_by_name?: string | null
          created_at?: string
          id?: string
          question: string
          subject: string
          updated_at?: string
          user_id: string
          user_name?: string
        }
        Update: {
          answer?: string | null
          answered_by?: string | null
          answered_by_name?: string | null
          created_at?: string
          id?: string
          question?: string
          subject?: string
          updated_at?: string
          user_id?: string
          user_name?: string
        }
        Relationships: []
      }
      resource_favorites: {
        Row: {
          created_at: string
          id: string
          resource_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          resource_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          resource_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "resource_favorites_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "learning_resources"
            referencedColumns: ["id"]
          },
        ]
      }
      tasks: {
        Row: {
          created_at: string
          done: boolean
          duration: number
          id: string
          points: number
          subject: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          done?: boolean
          duration?: number
          id?: string
          points?: number
          subject?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          done?: boolean
          duration?: number
          id?: string
          points?: number
          subject?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      my_points_standing: {
        Args: Record<PropertyKey, never>
        Returns: {
          better_than: number
          my_points: number
          percentile: number
          total_students: number
        }[]
      }
    }
    Enums: {
      app_role: "student" | "teacher" | "admin"
      stream:
        | "sciences"
        | "math"
        | "technical_math"
        | "letters_philosophy"
        | "foreign_languages"
        | "management_economics"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["student", "teacher", "admin"],
      stream: [
        "sciences",
        "math",
        "technical_math",
        "letters_philosophy",
        "foreign_languages",
        "management_economics",
      ],
    },
  },
} as const

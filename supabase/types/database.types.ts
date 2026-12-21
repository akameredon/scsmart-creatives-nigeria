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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      member_access: {
        Row: {
          expires_at: string
          mentorship: boolean
          pathway_ids: string[]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          expires_at: string
          mentorship?: boolean
          pathway_ids?: string[]
          updated_at?: string
          user_id: string
        }
        Update: {
          expires_at?: string
          mentorship?: boolean
          pathway_ids?: string[]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      member_selections: {
        Row: {
          mentorship: boolean
          pathway_ids: string[]
          quoted_monthly_naira: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          mentorship?: boolean
          pathway_ids?: string[]
          quoted_monthly_naira: number
          updated_at?: string
          user_id: string
        }
        Update: {
          mentorship?: boolean
          pathway_ids?: string[]
          quoted_monthly_naira?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "member_selections_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          amount_naira: number
          created_at: string
          currency: string
          email: string
          id: string
          mentorship: boolean
          paid_at: string | null
          pathway_ids: string[]
          provider_reference: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_naira: number
          created_at?: string
          currency?: string
          email: string
          id?: string
          mentorship?: boolean
          paid_at?: string | null
          pathway_ids?: string[]
          provider_reference?: string | null
          status?: string
          user_id: string
        }
        Update: {
          amount_naira?: number
          created_at?: string
          currency?: string
          email?: string
          id?: string
          mentorship?: boolean
          paid_at?: string | null
          pathway_ids?: string[]
          provider_reference?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      pathways: {
        Row: {
          id: string
          monthly_price_naira: number
          published: boolean
          title: string
        }
        ComputedFields: never
        Insert: {
          id: string
          monthly_price_naira: number
          published?: boolean
          title: string
        }
        Update: {
          id?: string
          monthly_price_naira?: number
          published?: boolean
          title?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount_naira: number
          created_at: string
          currency: string
          id: string
          order_id: string
          provider: string
          provider_reference: string
          status: string
        }
        ComputedFields: never
        Insert: {
          amount_naira: number
          created_at?: string
          currency?: string
          id?: string
          order_id: string
          provider?: string
          provider_reference: string
          status: string
        }
        Update: {
          amount_naira?: number
          created_at?: string
          currency?: string
          id?: string
          order_id?: string
          provider?: string
          provider_reference?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string
          id: string
          role: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name?: string
          id: string
          role?: string
        }
        Update: {
          created_at?: string
          full_name?: string
          id?: string
          role?: string
        }
        Relationships: []
      }
      smart_creatives_audit_events: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          metadata: NonNullable<Json>
          summary: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          metadata?: NonNullable<Json>
          summary?: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          metadata?: NonNullable<Json>
          summary?: string
        }
        Relationships: []
      }
      smart_creatives_donations: {
        Row: {
          amount_minor: number
          checkout_url: string | null
          created_at: string
          currency: string
          destination_type: string
          donor_email: string | null
          donor_message: string | null
          donor_name: string | null
          id: string
          paid_at: string | null
          participant_id: string | null
          payment_provider: string
          payment_status: string
          programme_category: string | null
          provider_reference: string | null
          recognition_choice: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_minor: number
          checkout_url?: string | null
          created_at?: string
          currency: string
          destination_type: string
          donor_email?: string | null
          donor_message?: string | null
          donor_name?: string | null
          id?: string
          paid_at?: string | null
          participant_id?: string | null
          payment_provider?: string
          payment_status?: string
          programme_category?: string | null
          provider_reference?: string | null
          recognition_choice?: string
          updated_at?: string
        }
        Update: {
          amount_minor?: number
          checkout_url?: string | null
          created_at?: string
          currency?: string
          destination_type?: string
          donor_email?: string | null
          donor_message?: string | null
          donor_name?: string | null
          id?: string
          paid_at?: string | null
          participant_id?: string | null
          payment_provider?: string
          payment_status?: string
          programme_category?: string | null
          provider_reference?: string | null
          recognition_choice?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "smart_creatives_donations_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "smart_creatives_participants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "smart_creatives_donations_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "smart_creatives_public_learners"
            referencedColumns: ["id"]
          },
        ]
      }
      smart_creatives_learner_applications: {
        Row: {
          access_needs: string | null
          consent_to_process: boolean
          created_at: string
          email: string
          full_name: string
          id: string
          learning_goals: string
          location: string
          participant_id: string | null
          participation_type: string
          phone: string
          preferred_track: string
          public_profile_consent: boolean
          reviewed_at: string | null
          reviewed_by: string | null
          reviewer_notes: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_needs?: string | null
          consent_to_process?: boolean
          created_at?: string
          email: string
          full_name: string
          id?: string
          learning_goals: string
          location: string
          participant_id?: string | null
          participation_type: string
          phone: string
          preferred_track: string
          public_profile_consent?: boolean
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewer_notes?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          access_needs?: string | null
          consent_to_process?: boolean
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          learning_goals?: string
          location?: string
          participant_id?: string | null
          participation_type?: string
          phone?: string
          preferred_track?: string
          public_profile_consent?: boolean
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewer_notes?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "smart_creatives_learner_applications_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "smart_creatives_participants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "smart_creatives_learner_applications_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "smart_creatives_public_learners"
            referencedColumns: ["id"]
          },
        ]
      }
      smart_creatives_learning_lessons: {
        Row: {
          activity: string
          created_at: string
          duration_minutes: number
          id: string
          is_published: boolean
          learning_objective: string
          provider: string
          resource_url: string
          slug: string
          sort_order: number
          summary: string
          title: string
          track_id: string
          updated_at: string
          video_embed_url: string | null
        }
        ComputedFields: never
        Insert: {
          activity?: string
          created_at?: string
          duration_minutes?: number
          id?: string
          is_published?: boolean
          learning_objective?: string
          provider: string
          resource_url: string
          slug: string
          sort_order?: number
          summary?: string
          title: string
          track_id: string
          updated_at?: string
          video_embed_url?: string | null
        }
        Update: {
          activity?: string
          created_at?: string
          duration_minutes?: number
          id?: string
          is_published?: boolean
          learning_objective?: string
          provider?: string
          resource_url?: string
          slug?: string
          sort_order?: number
          summary?: string
          title?: string
          track_id?: string
          updated_at?: string
          video_embed_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "smart_creatives_learning_lessons_track_id_fkey"
            columns: ["track_id"]
            isOneToOne: false
            referencedRelation: "smart_creatives_tracks"
            referencedColumns: ["id"]
          },
        ]
      }
      smart_creatives_learning_progress: {
        Row: {
          completed_at: string | null
          id: string
          lesson_id: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          id?: string
          lesson_id: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          id?: string
          lesson_id?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "smart_creatives_learning_progress_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "smart_creatives_learning_lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      smart_creatives_participants: {
        Row: {
          created_at: string
          currency: string
          funding_goal_minor: number
          id: string
          profile_consent: boolean
          public_bio: string | null
          public_image_url: string | null
          public_name: string
          status: string
          track: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          currency?: string
          funding_goal_minor?: number
          id?: string
          profile_consent?: boolean
          public_bio?: string | null
          public_image_url?: string | null
          public_name: string
          status?: string
          track: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          currency?: string
          funding_goal_minor?: number
          id?: string
          profile_consent?: boolean
          public_bio?: string | null
          public_image_url?: string | null
          public_name?: string
          status?: string
          track?: string
          updated_at?: string
        }
        Relationships: []
      }
      smart_creatives_public_funding_totals: {
        Row: {
          currency: string
          participant_id: string
          raised_minor: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          currency: string
          participant_id: string
          raised_minor?: number
          updated_at?: string
        }
        Update: {
          currency?: string
          participant_id?: string
          raised_minor?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "smart_creatives_public_funding_totals_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "smart_creatives_participants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "smart_creatives_public_funding_totals_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "smart_creatives_public_learners"
            referencedColumns: ["id"]
          },
        ]
      }
      smart_creatives_reward_awards: {
        Row: {
          award_date: string
          created_at: string
          id: string
          notes: string | null
          participant_id: string
          quantity: number
          reward_id: string
        }
        ComputedFields: never
        Insert: {
          award_date?: string
          created_at?: string
          id?: string
          notes?: string | null
          participant_id: string
          quantity?: number
          reward_id: string
        }
        Update: {
          award_date?: string
          created_at?: string
          id?: string
          notes?: string | null
          participant_id?: string
          quantity?: number
          reward_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "smart_creatives_reward_awards_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "smart_creatives_participants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "smart_creatives_reward_awards_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "smart_creatives_public_learners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "smart_creatives_reward_awards_reward_id_fkey"
            columns: ["reward_id"]
            isOneToOne: false
            referencedRelation: "smart_creatives_rewards"
            referencedColumns: ["id"]
          },
        ]
      }
      smart_creatives_rewards: {
        Row: {
          created_at: string
          description: string
          id: string
          quantity: number
          reward_type: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          id?: string
          quantity?: number
          reward_type?: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          quantity?: number
          reward_type?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      smart_creatives_scholarship_applications: {
        Row: {
          access_needs: string | null
          applicant_name: string
          consent_to_process: boolean
          created_at: string
          email: string
          id: string
          location: string | null
          personal_statement: string
          requested_track: string
          reviewer_notes: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_needs?: string | null
          applicant_name: string
          consent_to_process?: boolean
          created_at?: string
          email: string
          id?: string
          location?: string | null
          personal_statement: string
          requested_track: string
          reviewer_notes?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          access_needs?: string | null
          applicant_name?: string
          consent_to_process?: boolean
          created_at?: string
          email?: string
          id?: string
          location?: string | null
          personal_statement?: string
          requested_track?: string
          reviewer_notes?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      smart_creatives_sponsor_interests: {
        Row: {
          consent_to_follow_up: boolean
          contact_name: string
          created_at: string
          email: string
          id: string
          interest_type: string
          message: string | null
          organisation: string | null
          response_notes: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          consent_to_follow_up?: boolean
          contact_name: string
          created_at?: string
          email: string
          id?: string
          interest_type: string
          message?: string | null
          organisation?: string | null
          response_notes?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          consent_to_follow_up?: boolean
          contact_name?: string
          created_at?: string
          email?: string
          id?: string
          interest_type?: string
          message?: string | null
          organisation?: string | null
          response_notes?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      smart_creatives_sponsorship_pledges: {
        Row: {
          amount_minor: number | null
          created_at: string
          currency: string
          id: string
          notes: string | null
          participant_id: string | null
          pledge_type: string
          programme_category: string | null
          sponsor_email: string
          sponsor_name: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_minor?: number | null
          created_at?: string
          currency?: string
          id?: string
          notes?: string | null
          participant_id?: string | null
          pledge_type: string
          programme_category?: string | null
          sponsor_email: string
          sponsor_name?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          amount_minor?: number | null
          created_at?: string
          currency?: string
          id?: string
          notes?: string | null
          participant_id?: string | null
          pledge_type?: string
          programme_category?: string | null
          sponsor_email?: string
          sponsor_name?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "smart_creatives_sponsorship_pledges_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "smart_creatives_participants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "smart_creatives_sponsorship_pledges_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "smart_creatives_public_learners"
            referencedColumns: ["id"]
          },
        ]
      }
      smart_creatives_tracks: {
        Row: {
          created_at: string
          description: string
          id: string
          slug: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          id?: string
          slug: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          slug?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      smart_creatives_public_learners: {
        Row: {
          created_at: string | null
          currency: string | null
          funding_goal_minor: number | null
          id: string | null
          public_bio: string | null
          public_image_url: string | null
          public_name: string | null
          raised_minor: number | null
          track: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      apply_verified_payment: {
        Args: {
          p_amount_kobo: number
          p_currency: string
          p_provider_status: string
          p_reference: string
        }
        Returns: boolean
      }
      smart_creatives_is_admin: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      smart_creatives_review_learner_application: {
        Args: {
          p_application_id: string
          p_create_learner?: boolean
          p_reviewer_notes?: string
          p_status: string
        }
        Returns: string
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const

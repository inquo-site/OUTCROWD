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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      applications: {
        Row: {
          applied_at: string | null
          created_at: string
          id: string
          next_step_at: string | null
          notes: string | null
          opportunity_id: string
          stage: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          applied_at?: string | null
          created_at?: string
          id?: string
          next_step_at?: string | null
          notes?: string | null
          opportunity_id: string
          stage?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          applied_at?: string | null
          created_at?: string
          id?: string
          next_step_at?: string | null
          notes?: string | null
          opportunity_id?: string
          stage?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "applications_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "opportunities"
            referencedColumns: ["id"]
          },
        ]
      }
      communities: {
        Row: {
          category: string
          created_at: string
          created_by: string
          description: string | null
          id: string
          name: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          name: string
          slug: string
        }
        Update: {
          category?: string
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      community_memberships: {
        Row: {
          community_id: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          community_id: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          community_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_memberships_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
        ]
      }
      companies: {
        Row: {
          careers_url: string | null
          created_at: string
          description: string | null
          hq_country: string | null
          id: string
          industry: string | null
          logo_url: string | null
          name: string
          slug: string
          students_url: string | null
          updated_at: string
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          careers_url?: string | null
          created_at?: string
          description?: string | null
          hq_country?: string | null
          id?: string
          industry?: string | null
          logo_url?: string | null
          name: string
          slug: string
          students_url?: string | null
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          careers_url?: string | null
          created_at?: string
          description?: string | null
          hq_country?: string | null
          id?: string
          industry?: string | null
          logo_url?: string | null
          name?: string
          slug?: string
          students_url?: string | null
          updated_at?: string
          website_url?: string | null
        }
        Relationships: []
      }
      company_follows: {
        Row: {
          company_id: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          company_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_follows_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      education: {
        Row: {
          created_at: string
          degree: string | null
          end_year: number | null
          field_of_study: string | null
          id: string
          institution: string
          start_year: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          degree?: string | null
          end_year?: number | null
          field_of_study?: string | null
          id?: string
          institution: string
          start_year?: number | null
          user_id: string
        }
        Update: {
          created_at?: string
          degree?: string | null
          end_year?: number | null
          field_of_study?: string | null
          id?: string
          institution?: string
          start_year?: number | null
          user_id?: string
        }
        Relationships: []
      }
      mentors: {
        Row: {
          bio: string | null
          created_at: string
          expertise: string[]
          id: string
          is_approved: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          created_at?: string
          expertise?: string[]
          id?: string
          is_approved?: boolean
          user_id: string
        }
        Update: {
          bio?: string | null
          created_at?: string
          expertise?: string[]
          id?: string
          is_approved?: boolean
          user_id?: string
        }
        Relationships: []
      }
      messages: {
        Row: {
          body: string
          community_id: string | null
          created_at: string
          id: string
          peer_group_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          community_id?: string | null
          created_at?: string
          id?: string
          peer_group_id?: string | null
          user_id: string
        }
        Update: {
          body?: string
          community_id?: string | null
          created_at?: string
          id?: string
          peer_group_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_peer_group_id_fkey"
            columns: ["peer_group_id"]
            isOneToOne: false
            referencedRelation: "peer_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          id: string
          kind: string
          link: string | null
          read_at: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          kind: string
          link?: string | null
          read_at?: string | null
          title: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          kind?: string
          link?: string | null
          read_at?: string | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      opportunities: {
        Row: {
          apply_url: string
          career_stage: string
          company_id: string | null
          country: string | null
          created_at: string
          created_by: string | null
          deadline: string | null
          degrees: string[]
          department: string | null
          description: string | null
          education_levels: string[]
          ends_at: string | null
          experience_level: string | null
          expired_at: string | null
          external_id: string | null
          first_seen_at: string
          graduation_years: number[]
          id: string
          is_hidden: boolean
          is_paid: boolean | null
          is_tech_role: boolean
          last_verified_at: string
          location: string | null
          organizer: string | null
          posted_at: string | null
          prize: string | null
          skills: string[]
          source_id: string | null
          source_url: string | null
          starts_at: string | null
          status: string
          title: string
          type: string
          updated_at: string
          work_mode: string
        }
        ComputedFields: never
        Insert: {
          apply_url: string
          career_stage?: string
          company_id?: string | null
          country?: string | null
          created_at?: string
          created_by?: string | null
          deadline?: string | null
          degrees?: string[]
          department?: string | null
          description?: string | null
          education_levels?: string[]
          ends_at?: string | null
          experience_level?: string | null
          expired_at?: string | null
          external_id?: string | null
          first_seen_at?: string
          graduation_years?: number[]
          id?: string
          is_hidden?: boolean
          is_paid?: boolean | null
          is_tech_role?: boolean
          last_verified_at?: string
          location?: string | null
          organizer?: string | null
          posted_at?: string | null
          prize?: string | null
          skills?: string[]
          source_id?: string | null
          source_url?: string | null
          starts_at?: string | null
          status?: string
          title: string
          type: string
          updated_at?: string
          work_mode?: string
        }
        Update: {
          apply_url?: string
          career_stage?: string
          company_id?: string | null
          country?: string | null
          created_at?: string
          created_by?: string | null
          deadline?: string | null
          degrees?: string[]
          department?: string | null
          description?: string | null
          education_levels?: string[]
          ends_at?: string | null
          experience_level?: string | null
          expired_at?: string | null
          external_id?: string | null
          first_seen_at?: string
          graduation_years?: number[]
          id?: string
          is_hidden?: boolean
          is_paid?: boolean | null
          is_tech_role?: boolean
          last_verified_at?: string
          location?: string | null
          organizer?: string | null
          posted_at?: string | null
          prize?: string | null
          skills?: string[]
          source_id?: string | null
          source_url?: string | null
          starts_at?: string | null
          status?: string
          title?: string
          type?: string
          updated_at?: string
          work_mode?: string
        }
        Relationships: [
          {
            foreignKeyName: "opportunities_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "opportunities_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "opportunity_sources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "opportunities_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "public_opportunity_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      opportunity_sources: {
        Row: {
          company_id: string | null
          created_at: string
          id: string
          identifier: string | null
          is_active: boolean
          kind: string
          label: string
          last_count: number | null
          last_error: string | null
          last_status: string | null
          last_synced_at: string | null
          url: string | null
        }
        ComputedFields: never
        Insert: {
          company_id?: string | null
          created_at?: string
          id?: string
          identifier?: string | null
          is_active?: boolean
          kind: string
          label: string
          last_count?: number | null
          last_error?: string | null
          last_status?: string | null
          last_synced_at?: string | null
          url?: string | null
        }
        Update: {
          company_id?: string | null
          created_at?: string
          id?: string
          identifier?: string | null
          is_active?: boolean
          kind?: string
          label?: string
          last_count?: number | null
          last_error?: string | null
          last_status?: string | null
          last_synced_at?: string | null
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "opportunity_sources_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      peer_group_members: {
        Row: {
          created_at: string
          id: string
          peer_group_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          peer_group_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          peer_group_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "peer_group_members_peer_group_id_fkey"
            columns: ["peer_group_id"]
            isOneToOne: false
            referencedRelation: "peer_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      peer_groups: {
        Row: {
          community_id: string | null
          created_at: string
          created_by: string
          description: string | null
          id: string
          kind: string
          max_members: number
          title: string
        }
        ComputedFields: never
        Insert: {
          community_id?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          kind: string
          max_members?: number
          title: string
        }
        Update: {
          community_id?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          kind?: string
          max_members?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "peer_groups_community_id_fkey"
            columns: ["community_id"]
            isOneToOne: false
            referencedRelation: "communities"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          city: string | null
          codeforces_url: string | null
          country: string | null
          created_at: string
          degree: string | null
          display_name: string | null
          field_of_study: string | null
          github_url: string | null
          graduation_year: number | null
          headline: string | null
          id: string
          institution: string | null
          interests: string[]
          is_public: boolean
          leetcode_url: string | null
          linkedin_url: string | null
          onboarded_at: string | null
          student_type: string | null
          updated_at: string
          user_id: string
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          city?: string | null
          codeforces_url?: string | null
          country?: string | null
          created_at?: string
          degree?: string | null
          display_name?: string | null
          field_of_study?: string | null
          github_url?: string | null
          graduation_year?: number | null
          headline?: string | null
          id?: string
          institution?: string | null
          interests?: string[]
          is_public?: boolean
          leetcode_url?: string | null
          linkedin_url?: string | null
          onboarded_at?: string | null
          student_type?: string | null
          updated_at?: string
          user_id: string
          website_url?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          city?: string | null
          codeforces_url?: string | null
          country?: string | null
          created_at?: string
          degree?: string | null
          display_name?: string | null
          field_of_study?: string | null
          github_url?: string | null
          graduation_year?: number | null
          headline?: string | null
          id?: string
          institution?: string | null
          interests?: string[]
          is_public?: boolean
          leetcode_url?: string | null
          linkedin_url?: string | null
          onboarded_at?: string | null
          student_type?: string | null
          updated_at?: string
          user_id?: string
          website_url?: string | null
        }
        Relationships: []
      }
      reports: {
        Row: {
          created_at: string
          id: string
          reason: string
          reporter_id: string
          resolved_by: string | null
          status: string
          target_id: string
          target_type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          reason: string
          reporter_id: string
          resolved_by?: string | null
          status?: string
          target_id: string
          target_type: string
        }
        Update: {
          created_at?: string
          id?: string
          reason?: string
          reporter_id?: string
          resolved_by?: string | null
          status?: string
          target_id?: string
          target_type?: string
        }
        Relationships: []
      }
      saved_items: {
        Row: {
          created_at: string
          id: string
          opportunity_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          opportunity_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          opportunity_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_items_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "opportunities"
            referencedColumns: ["id"]
          },
        ]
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
      user_skills: {
        Row: {
          created_at: string
          id: string
          name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      verified_expansion_stage: {
        Row: {
          batch: string
          company_slug: string | null
          payload: NonNullable<Json>
          source_identifier: string | null
          source_kind: string | null
        }
        ComputedFields: never
        Insert: {
          batch: string
          company_slug?: string | null
          payload: NonNullable<Json>
          source_identifier?: string | null
          source_kind?: string | null
        }
        Update: {
          batch?: string
          company_slug?: string | null
          payload?: NonNullable<Json>
          source_identifier?: string | null
          source_kind?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      public_opportunity_sources: {
        Row: {
          company_id: string | null
          id: string | null
          is_active: boolean | null
          kind: string | null
          label: string | null
          last_count: number | null
          last_status: string | null
          last_synced_at: string | null
          url: string | null
        }
        ComputedFields: never
        Insert: {
          company_id?: string | null
          id?: string | null
          is_active?: boolean | null
          kind?: string | null
          label?: string | null
          last_count?: number | null
          last_status?: string | null
          last_synced_at?: string | null
          url?: string | null
        }
        Update: {
          company_id?: string | null
          id?: string | null
          is_active?: boolean | null
          kind?: string | null
          label?: string | null
          last_count?: number | null
          last_status?: string | null
          last_synced_at?: string | null
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "opportunity_sources_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      derive_listing_career_stage: {
        Args: { _requirements: string; _title: string }
        Returns: string
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_listing_tech_role: { Args: { _title: string }; Returns: boolean }
      open_opportunity_counts: {
        Args: Record<PropertyKey, never>
        Returns: {
          student_open: number
          total_open: number
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "recruiter" | "mentor"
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
      app_role: ["admin", "moderator", "recruiter", "mentor"],
    },
  },
} as const

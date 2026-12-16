export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      audit_events: {
        Row: {
          action: string
          actor_id: string | null
          entity_id: string | null
          entity_type: string
          id: number
          occurred_at: string
          summary: Json
        }
        Insert: {
          action: string
          actor_id?: string | null
          entity_id?: string | null
          entity_type: string
          id?: never
          occurred_at?: string
          summary?: Json
        }
        Update: {
          action?: string
          actor_id?: string | null
          entity_id?: string | null
          entity_type?: string
          id?: never
          occurred_at?: string
          summary?: Json
        }
        Relationships: []
      }
      content_drafts: {
        Row: {
          created_at: string
          created_by: string | null
          data: Json
          entry_id: string
          search: unknown
          updated_at: string
          updated_by: string | null
          version: number
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          data: Json
          entry_id: string
          search?: unknown
          updated_at?: string
          updated_by?: string | null
          version?: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          data?: Json
          entry_id?: string
          search?: unknown
          updated_at?: string
          updated_by?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "content_drafts_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: true
            referencedRelation: "content_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      content_entries: {
        Row: {
          created_at: string
          featured: boolean
          first_published_at: string | null
          id: string
          kind: Database["public"]["Enums"]["content_kind"]
          parent_id: string | null
          path: string | null
          published: Json | null
          published_at: string | null
          published_version: number | null
          slug: string
          sort_order: number
          source_key: string | null
          status: Database["public"]["Enums"]["content_status"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          featured?: boolean
          first_published_at?: string | null
          id?: string
          kind: Database["public"]["Enums"]["content_kind"]
          parent_id?: string | null
          path?: string | null
          published?: Json | null
          published_at?: string | null
          published_version?: number | null
          slug: string
          sort_order?: number
          source_key?: string | null
          status?: Database["public"]["Enums"]["content_status"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          featured?: boolean
          first_published_at?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["content_kind"]
          parent_id?: string | null
          path?: string | null
          published?: Json | null
          published_at?: string | null
          published_version?: number | null
          slug?: string
          sort_order?: number
          source_key?: string | null
          status?: Database["public"]["Enums"]["content_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_entries_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "content_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      content_revisions: {
        Row: {
          action: string
          created_at: string
          created_by: string | null
          data: Json
          entry_id: string
          id: string
          note: string | null
          path: string | null
          slug: string | null
          version: number
        }
        Insert: {
          action: string
          created_at?: string
          created_by?: string | null
          data: Json
          entry_id: string
          id?: string
          note?: string | null
          path?: string | null
          slug?: string | null
          version: number
        }
        Update: {
          action?: string
          created_at?: string
          created_by?: string | null
          data?: Json
          entry_id?: string
          id?: string
          note?: string | null
          path?: string | null
          slug?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "content_revisions_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "content_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_events: {
        Row: {
          actor_id: string | null
          from_value: string | null
          id: number
          kind: string
          lead_id: string
          occurred_at: string
          to_value: string | null
        }
        Insert: {
          actor_id?: string | null
          from_value?: string | null
          id?: never
          kind: string
          lead_id: string
          occurred_at?: string
          to_value?: string | null
        }
        Update: {
          actor_id?: string | null
          from_value?: string | null
          id?: never
          kind?: string
          lead_id?: string
          occurred_at?: string
          to_value?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lead_events_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_notes: {
        Row: {
          author_id: string
          body: string
          created_at: string
          id: string
          lead_id: string
        }
        Insert: {
          author_id: string
          body: string
          created_at?: string
          id?: string
          lead_id: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          lead_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_notes_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          assignee_id: string | null
          callback_window: Database["public"]["Enums"]["callback_window"] | null
          campaign: Json
          city: string | null
          consent_at: string | null
          consent_given: boolean
          consent_text_version: string | null
          created_at: string
          email: string | null
          enquiry_type: string
          full_name: string
          id: string
          idempotency_key: string
          learning_mode: string | null
          likely_duplicate_of: string | null
          message: string | null
          mobile_e164: string
          next_follow_up_at: string | null
          programme_entry_id: string | null
          programme_label: string
          reference: string
          source_form: string
          source_route: string | null
          status: Database["public"]["Enums"]["lead_status"]
          updated_at: string
        }
        Insert: {
          assignee_id?: string | null
          callback_window?:
            | Database["public"]["Enums"]["callback_window"]
            | null
          campaign?: Json
          city?: string | null
          consent_at?: string | null
          consent_given?: boolean
          consent_text_version?: string | null
          created_at?: string
          email?: string | null
          enquiry_type?: string
          full_name: string
          id?: string
          idempotency_key: string
          learning_mode?: string | null
          likely_duplicate_of?: string | null
          message?: string | null
          mobile_e164: string
          next_follow_up_at?: string | null
          programme_entry_id?: string | null
          programme_label?: string
          reference?: string
          source_form: string
          source_route?: string | null
          status?: Database["public"]["Enums"]["lead_status"]
          updated_at?: string
        }
        Update: {
          assignee_id?: string | null
          callback_window?:
            | Database["public"]["Enums"]["callback_window"]
            | null
          campaign?: Json
          city?: string | null
          consent_at?: string | null
          consent_given?: boolean
          consent_text_version?: string | null
          created_at?: string
          email?: string | null
          enquiry_type?: string
          full_name?: string
          id?: string
          idempotency_key?: string
          learning_mode?: string | null
          likely_duplicate_of?: string | null
          message?: string | null
          mobile_e164?: string
          next_follow_up_at?: string | null
          programme_entry_id?: string | null
          programme_label?: string
          reference?: string
          source_form?: string
          source_route?: string | null
          status?: Database["public"]["Enums"]["lead_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "leads_assignee_id_fkey"
            columns: ["assignee_id"]
            isOneToOne: false
            referencedRelation: "staff_profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "leads_likely_duplicate_of_fkey"
            columns: ["likely_duplicate_of"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leads_programme_entry_id_fkey"
            columns: ["programme_entry_id"]
            isOneToOne: false
            referencedRelation: "content_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      media_assets: {
        Row: {
          alt_text: string
          approval: Database["public"]["Enums"]["media_approval"]
          approved_at: string | null
          approved_by: string | null
          bucket: string
          caption: string
          checksum_sha256: string
          created_at: string
          folder: string
          height: number | null
          id: string
          mime_type: string
          object_path: string
          public_url: string | null
          search: unknown
          size_bytes: number
          tags: string[]
          title: string
          updated_at: string
          uploaded_by: string | null
          width: number | null
        }
        Insert: {
          alt_text?: string
          approval?: Database["public"]["Enums"]["media_approval"]
          approved_at?: string | null
          approved_by?: string | null
          bucket: string
          caption?: string
          checksum_sha256: string
          created_at?: string
          folder?: string
          height?: number | null
          id?: string
          mime_type: string
          object_path: string
          public_url?: string | null
          search?: unknown
          size_bytes: number
          tags?: string[]
          title?: string
          updated_at?: string
          uploaded_by?: string | null
          width?: number | null
        }
        Update: {
          alt_text?: string
          approval?: Database["public"]["Enums"]["media_approval"]
          approved_at?: string | null
          approved_by?: string | null
          bucket?: string
          caption?: string
          checksum_sha256?: string
          created_at?: string
          folder?: string
          height?: number | null
          id?: string
          mime_type?: string
          object_path?: string
          public_url?: string | null
          search?: unknown
          size_bytes?: number
          tags?: string[]
          title?: string
          updated_at?: string
          uploaded_by?: string | null
          width?: number | null
        }
        Relationships: []
      }
      notification_outbox: {
        Row: {
          attempts: number
          created_at: string
          event_key: string
          id: string
          last_error: string | null
          lead_id: string
          lease_expires_at: string | null
          lease_token: string | null
          max_attempts: number
          next_attempt_at: string
          provider: string | null
          provider_status: number | null
          purpose: string
          sent_at: string | null
          status: string
          updated_at: string
        }
        Insert: {
          attempts?: number
          created_at?: string
          event_key: string
          id?: string
          last_error?: string | null
          lead_id: string
          lease_expires_at?: string | null
          lease_token?: string | null
          max_attempts?: number
          next_attempt_at?: string
          provider?: string | null
          provider_status?: number | null
          purpose: string
          sent_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          created_at?: string
          event_key?: string
          id?: string
          last_error?: string | null
          lead_id?: string
          lease_expires_at?: string | null
          lease_token?: string | null
          max_attempts?: number
          next_attempt_at?: string
          provider?: string | null
          provider_status?: number | null
          purpose?: string
          sent_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_outbox_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      organisation_relationships: {
        Row: {
          featured: boolean
          organisation_id: string
          relationship: Database["public"]["Enums"]["org_relationship"]
          sort_order: number
        }
        Insert: {
          featured?: boolean
          organisation_id: string
          relationship: Database["public"]["Enums"]["org_relationship"]
          sort_order?: number
        }
        Update: {
          featured?: boolean
          organisation_id?: string
          relationship?: Database["public"]["Enums"]["org_relationship"]
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "organisation_relationships_organisation_id_fkey"
            columns: ["organisation_id"]
            isOneToOne: false
            referencedRelation: "organisations"
            referencedColumns: ["id"]
          },
        ]
      }
      organisations: {
        Row: {
          city: string | null
          created_at: string
          featured: boolean
          id: string
          logo_media_id: string | null
          logo_url: string | null
          name: string
          search: unknown
          sector: string | null
          slug: string
          sort_order: number
          source_key: string | null
          status: Database["public"]["Enums"]["content_status"]
          updated_at: string
          website: string | null
        }
        Insert: {
          city?: string | null
          created_at?: string
          featured?: boolean
          id?: string
          logo_media_id?: string | null
          logo_url?: string | null
          name: string
          search?: unknown
          sector?: string | null
          slug: string
          sort_order?: number
          source_key?: string | null
          status?: Database["public"]["Enums"]["content_status"]
          updated_at?: string
          website?: string | null
        }
        Update: {
          city?: string | null
          created_at?: string
          featured?: boolean
          id?: string
          logo_media_id?: string | null
          logo_url?: string | null
          name?: string
          search?: unknown
          sector?: string | null
          slug?: string
          sort_order?: number
          source_key?: string | null
          status?: Database["public"]["Enums"]["content_status"]
          updated_at?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "organisations_logo_media_id_fkey"
            columns: ["logo_media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
        ]
      }
      rate_limits: {
        Row: {
          hits: number
          key: string
          window_start: string
        }
        Insert: {
          hits: number
          key: string
          window_start: string
        }
        Update: {
          hits?: number
          key?: string
          window_start?: string
        }
        Relationships: []
      }
      redirects: {
        Row: {
          active: boolean
          created_at: string
          created_by: string | null
          destination: string
          id: string
          reason: string | null
          source_path: string
          status_code: number
          updated_at: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          created_by?: string | null
          destination: string
          id?: string
          reason?: string | null
          source_path: string
          status_code?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          created_by?: string | null
          destination?: string
          id?: string
          reason?: string | null
          source_path?: string
          status_code?: number
          updated_at?: string
        }
        Relationships: []
      }
      staff_profiles: {
        Row: {
          active: boolean
          created_at: string
          disabled_at: string | null
          display_name: string
          email: string
          updated_at: string
          user_id: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          disabled_at?: string | null
          display_name: string
          email: string
          updated_at?: string
          user_id: string
        }
        Update: {
          active?: boolean
          created_at?: string
          disabled_at?: string | null
          display_name?: string
          email?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      staff_roles: {
        Row: {
          granted_at: string
          granted_by: string | null
          role: Database["public"]["Enums"]["staff_role"]
          user_id: string
        }
        Insert: {
          granted_at?: string
          granted_by?: string | null
          role: Database["public"]["Enums"]["staff_role"]
          user_id: string
        }
        Update: {
          granted_at?: string
          granted_by?: string | null
          role?: Database["public"]["Enums"]["staff_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "staff_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_save_staff_member: {
        Args: {
          p_active: boolean
          p_display_name: string
          p_roles: Database["public"]["Enums"]["staff_role"][]
          p_user_id: string
        }
        Returns: undefined
      }
      claim_notifications: {
        Args: { p_lead_id?: string; p_lease_seconds?: number; p_limit?: number }
        Returns: {
          attempts: number
          id: string
          lead_id: string
          lease_token: string
          purpose: string
        }[]
      }
      cms_create_entry: {
        Args: {
          p_data: Json
          p_kind: Database["public"]["Enums"]["content_kind"]
          p_parent_id: string
        }
        Returns: string
      }
      cms_delete_unpublished_entry: { Args: { p_entry_id: string }; Returns: Json }
      cms_duplicate_entry: { Args: { p_entry_id: string }; Returns: string }
      cms_entry_dependencies: {
        Args: { p_entry_id: string }
        Returns: {
          ref_id: string
          ref_kind: Database["public"]["Enums"]["content_kind"] | null
          ref_slug: string
          reason: string
        }[]
      }
      cms_publish_entry: {
        Args: {
          p_entry_id: string
          p_expected_version: number
          p_note?: string
        }
        Returns: Json
      }
      cms_reorder: { Args: { p_ids: string[] }; Returns: undefined }
      cms_rollback_entry: {
        Args: { p_entry_id: string; p_revision_id: string }
        Returns: Json
      }
      cms_save_draft: {
        Args: { p_data: Json; p_entry_id: string; p_expected_version: number }
        Returns: number
      }
      cms_set_status: {
        Args: {
          p_entry_id: string
          p_status: Database["public"]["Enums"]["content_status"]
        }
        Returns: Json
      }
      complete_notification: {
        Args: {
          p_error: string
          p_id: string
          p_lease_token: string
          p_outcome: string
          p_provider: string
          p_provider_status: number
        }
        Returns: undefined
      }
      hit_rate_limit: {
        Args: { p_key: string; p_limit: number; p_window_seconds: number }
        Returns: boolean
      }
      lead_add_note: {
        Args: { p_body: string; p_lead_id: string }
        Returns: string
      }
      lead_assign: {
        Args: { p_assignee: string; p_lead_id: string }
        Returns: undefined
      }
      lead_record_export: {
        Args: { p_count: number; p_filters: Json }
        Returns: undefined
      }
      lead_update: {
        Args: {
          p_clear_follow_up?: boolean
          p_lead_id: string
          p_next_follow_up_at: string
          p_status: Database["public"]["Enums"]["lead_status"]
        }
        Returns: undefined
      }
      media_usage_count: { Args: { p_asset_id: string }; Returns: number }
      my_staff_access: {
        Args: never
        Returns: {
          active: boolean
          display_name: string
          roles: Database["public"]["Enums"]["staff_role"][]
          user_id: string
        }[]
      }
      notification_retry: {
        Args: { p_notification_id: string }
        Returns: undefined
      }
      staff_directory: {
        Args: never
        Returns: {
          display_name: string
          roles: Database["public"]["Enums"]["staff_role"][]
          user_id: string
        }[]
      }
      submit_lead: { Args: { p: Json }; Returns: Json }
    }
    Enums: {
      callback_window: "morning" | "afternoon" | "evening" | "anytime"
      content_kind:
        | "page"
        | "category"
        | "programme"
        | "landing_page"
        | "article"
        | "article_category"
        | "faq"
        | "testimonial"
        | "success_story"
        | "trainer"
        | "certification"
        | "award"
        | "metric"
        | "setting"
      content_status: "draft" | "published" | "archived"
      lead_status:
        | "new"
        | "contacted"
        | "follow_up"
        | "interested"
        | "enrolled"
        | "closed"
        | "invalid"
      media_approval: "pending" | "approved" | "rejected"
      org_relationship:
        | "client"
        | "employer"
        | "recruiter"
        | "training_partner"
        | "placement_partner"
        | "academic_partner"
        | "tool_vendor"
      staff_role: "owner" | "content_manager" | "editor" | "counsellor"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      callback_window: ["morning", "afternoon", "evening", "anytime"],
      content_kind: [
        "page",
        "category",
        "programme",
        "landing_page",
        "article",
        "article_category",
        "faq",
        "testimonial",
        "success_story",
        "trainer",
        "certification",
        "award",
        "metric",
        "setting",
      ],
      content_status: ["draft", "published", "archived"],
      lead_status: [
        "new",
        "contacted",
        "follow_up",
        "interested",
        "enrolled",
        "closed",
        "invalid",
      ],
      media_approval: ["pending", "approved", "rejected"],
      org_relationship: [
        "client",
        "employer",
        "recruiter",
        "training_partner",
        "placement_partner",
        "academic_partner",
        "tool_vendor",
      ],
      staff_role: ["owner", "content_manager", "editor", "counsellor"],
    },
  },
} as const


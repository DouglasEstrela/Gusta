export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1";
  };
  public: {
    Tables: {
      diary_entries: {
        Row: {
          content: string;
          created_at: string;
          day: string;
          id: string;
          mood: number | null;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          content: string;
          created_at?: string;
          day: string;
          id?: string;
          mood?: number | null;
          updated_at?: string;
          user_id?: string;
        };
        Update: {
          content?: string;
          created_at?: string;
          day?: string;
          id?: string;
          mood?: number | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      events: {
        Row: {
          all_day: boolean;
          category: string;
          created_at: string;
          description: string | null;
          ends_at: string;
          id: string;
          location: string | null;
          recurrence: string;
          recurrence_until: string | null;
          recurrence_weekdays: number[] | null;
          starts_at: string;
          timezone: string;
          title: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          all_day?: boolean;
          category?: string;
          created_at?: string;
          description?: string | null;
          ends_at: string;
          id?: string;
          location?: string | null;
          recurrence?: string;
          recurrence_until?: string | null;
          recurrence_weekdays?: number[] | null;
          starts_at: string;
          timezone: string;
          title: string;
          updated_at?: string;
          user_id?: string;
        };
        Update: {
          all_day?: boolean;
          category?: string;
          created_at?: string;
          description?: string | null;
          ends_at?: string;
          id?: string;
          location?: string | null;
          recurrence?: string;
          recurrence_until?: string | null;
          recurrence_weekdays?: number[] | null;
          starts_at?: string;
          timezone?: string;
          title?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      goal_milestones: {
        Row: {
          completed_at: string | null;
          created_at: string;
          done: boolean;
          goal_id: string;
          id: string;
          title: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          completed_at?: string | null;
          created_at?: string;
          done?: boolean;
          goal_id: string;
          id?: string;
          title: string;
          updated_at?: string;
          user_id?: string;
        };
        Update: {
          completed_at?: string | null;
          created_at?: string;
          done?: boolean;
          goal_id?: string;
          id?: string;
          title?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "goal_milestones_goal_id_fkey";
            columns: ["goal_id"];
            isOneToOne: false;
            referencedRelation: "goals";
            referencedColumns: ["id"];
          },
        ];
      };
      goals: {
        Row: {
          completed_at: string | null;
          created_at: string;
          description: string | null;
          horizon: string;
          id: string;
          status: string;
          target_date: string | null;
          title: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          completed_at?: string | null;
          created_at?: string;
          description?: string | null;
          horizon: string;
          id?: string;
          status?: string;
          target_date?: string | null;
          title: string;
          updated_at?: string;
          user_id?: string;
        };
        Update: {
          completed_at?: string | null;
          created_at?: string;
          description?: string | null;
          horizon?: string;
          id?: string;
          status?: string;
          target_date?: string | null;
          title?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      habit_checkins: {
        Row: {
          created_at: string;
          day: string;
          habit_id: string;
          id: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          day: string;
          habit_id: string;
          id?: string;
          updated_at?: string;
          user_id?: string;
        };
        Update: {
          created_at?: string;
          day?: string;
          habit_id?: string;
          id?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "habit_checkins_habit_id_fkey";
            columns: ["habit_id"];
            isOneToOne: false;
            referencedRelation: "habits";
            referencedColumns: ["id"];
          },
        ];
      };
      habits: {
        Row: {
          created_at: string;
          id: string;
          status: string;
          title: string;
          updated_at: string;
          user_id: string;
          weekdays: number[];
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          status?: string;
          title: string;
          updated_at?: string;
          user_id?: string;
          weekdays?: number[];
        };
        Update: {
          created_at?: string;
          id?: string;
          status?: string;
          title?: string;
          updated_at?: string;
          user_id?: string;
          weekdays?: number[];
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          created_at: string;
          display_name: string;
          id: string;
          timezone: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          display_name: string;
          id: string;
          timezone?: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          display_name?: string;
          id?: string;
          timezone?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      push_config: {
        Row: {
          cron_secret: string;
          id: number;
          vapid_private: string;
          vapid_public: string;
          vapid_subject: string;
        };
        ComputedFields: never;
        Insert: {
          cron_secret: string;
          id: number;
          vapid_private: string;
          vapid_public: string;
          vapid_subject: string;
        };
        Update: {
          cron_secret?: string;
          id?: number;
          vapid_private?: string;
          vapid_public?: string;
          vapid_subject?: string;
        };
        Relationships: [];
      };
      push_subscriptions: {
        Row: {
          auth: string;
          created_at: string;
          endpoint: string;
          id: string;
          p256dh: string;
          updated_at: string;
          user_agent: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          auth: string;
          created_at?: string;
          endpoint: string;
          id?: string;
          p256dh: string;
          updated_at?: string;
          user_agent?: string | null;
          user_id?: string;
        };
        Update: {
          auth?: string;
          created_at?: string;
          endpoint?: string;
          id?: string;
          p256dh?: string;
          updated_at?: string;
          user_agent?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
      reminder_events: {
        Row: {
          created_at: string;
          fired_at: string;
          id: string;
          read_at: string | null;
          reminder_id: string | null;
          title: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          fired_at?: string;
          id?: string;
          read_at?: string | null;
          reminder_id?: string | null;
          title: string;
          updated_at?: string;
          user_id?: string;
        };
        Update: {
          created_at?: string;
          fired_at?: string;
          id?: string;
          read_at?: string | null;
          reminder_id?: string | null;
          title?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "reminder_events_reminder_id_fkey";
            columns: ["reminder_id"];
            isOneToOne: false;
            referencedRelation: "reminders";
            referencedColumns: ["id"];
          },
        ];
      };
      reminders: {
        Row: {
          active: boolean;
          created_at: string;
          id: string;
          last_fired_at: string | null;
          next_fire_at: string | null;
          remind_at: string;
          repeat: string;
          timezone: string;
          title: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          created_at?: string;
          id?: string;
          last_fired_at?: string | null;
          next_fire_at?: string | null;
          remind_at: string;
          repeat?: string;
          timezone: string;
          title: string;
          updated_at?: string;
          user_id?: string;
        };
        Update: {
          active?: boolean;
          created_at?: string;
          id?: string;
          last_fired_at?: string | null;
          next_fire_at?: string | null;
          remind_at?: string;
          repeat?: string;
          timezone?: string;
          title?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      reward_events: {
        Row: {
          cap_group: string;
          coins: number;
          created_at: string;
          description: string;
          id: string;
          rule_key: string;
          source_key: string;
          user_id: string;
          xp: number;
        };
        ComputedFields: never;
        Insert: {
          cap_group: string;
          coins: number;
          created_at?: string;
          description: string;
          id?: string;
          rule_key: string;
          source_key: string;
          user_id: string;
          xp: number;
        };
        Update: {
          cap_group?: string;
          coins?: number;
          created_at?: string;
          description?: string;
          id?: string;
          rule_key?: string;
          source_key?: string;
          user_id?: string;
          xp?: number;
        };
        Relationships: [
          {
            foreignKeyName: "reward_events_rule_key_fkey";
            columns: ["rule_key"];
            isOneToOne: false;
            referencedRelation: "reward_rules";
            referencedColumns: ["rule_key"];
          },
        ];
      };
      reward_rules: {
        Row: {
          cap_group: string;
          coins: number;
          description: string;
          group_daily_xp_cap: number;
          rule_key: string;
          xp: number;
        };
        ComputedFields: never;
        Insert: {
          cap_group: string;
          coins: number;
          description: string;
          group_daily_xp_cap: number;
          rule_key: string;
          xp: number;
        };
        Update: {
          cap_group?: string;
          coins?: number;
          description?: string;
          group_daily_xp_cap?: number;
          rule_key?: string;
          xp?: number;
        };
        Relationships: [];
      };
      selfcare_logs: {
        Row: {
          amount: number | null;
          created_at: string;
          day: string;
          id: string;
          kind: string;
          notes: string | null;
          quality: number | null;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          amount?: number | null;
          created_at?: string;
          day: string;
          id?: string;
          kind: string;
          notes?: string | null;
          quality?: number | null;
          updated_at?: string;
          user_id?: string;
        };
        Update: {
          amount?: number | null;
          created_at?: string;
          day?: string;
          id?: string;
          kind?: string;
          notes?: string | null;
          quality?: number | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      shop_items: {
        Row: {
          asset: string;
          category: string;
          description: string | null;
          id: string;
          is_active: boolean;
          item_key: string;
          name: string;
          price: number;
          sort_order: number;
        };
        ComputedFields: never;
        Insert: {
          asset: string;
          category: string;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          item_key: string;
          name: string;
          price: number;
          sort_order?: number;
        };
        Update: {
          asset?: string;
          category?: string;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          item_key?: string;
          name?: string;
          price?: number;
          sort_order?: number;
        };
        Relationships: [];
      };
      tasks: {
        Row: {
          completed_at: string | null;
          created_at: string;
          due_date: string | null;
          due_time: string | null;
          id: string;
          notes: string | null;
          quadrant: Database["public"]["Enums"]["task_quadrant"] | null;
          status: Database["public"]["Enums"]["task_status"];
          title: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          completed_at?: string | null;
          created_at?: string;
          due_date?: string | null;
          due_time?: string | null;
          id?: string;
          notes?: string | null;
          quadrant?: Database["public"]["Enums"]["task_quadrant"] | null;
          status?: Database["public"]["Enums"]["task_status"];
          title: string;
          updated_at?: string;
          user_id?: string;
        };
        Update: {
          completed_at?: string | null;
          created_at?: string;
          due_date?: string | null;
          due_time?: string | null;
          id?: string;
          notes?: string | null;
          quadrant?: Database["public"]["Enums"]["task_quadrant"] | null;
          status?: Database["public"]["Enums"]["task_status"];
          title?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      user_equipped: {
        Row: {
          avatar_item_id: string | null;
          created_at: string;
          frame_item_id: string | null;
          title_item_id: string | null;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          avatar_item_id?: string | null;
          created_at?: string;
          frame_item_id?: string | null;
          title_item_id?: string | null;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          avatar_item_id?: string | null;
          created_at?: string;
          frame_item_id?: string | null;
          title_item_id?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_equipped_avatar_item_id_fkey";
            columns: ["avatar_item_id"];
            isOneToOne: false;
            referencedRelation: "shop_items";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "user_equipped_frame_item_id_fkey";
            columns: ["frame_item_id"];
            isOneToOne: false;
            referencedRelation: "shop_items";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "user_equipped_title_item_id_fkey";
            columns: ["title_item_id"];
            isOneToOne: false;
            referencedRelation: "shop_items";
            referencedColumns: ["id"];
          },
        ];
      };
      user_items: {
        Row: {
          created_at: string;
          id: string;
          item_id: string;
          price_paid: number;
          purchased_at: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          item_id: string;
          price_paid: number;
          purchased_at?: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          item_id?: string;
          price_paid?: number;
          purchased_at?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_items_item_id_fkey";
            columns: ["item_id"];
            isOneToOne: false;
            referencedRelation: "shop_items";
            referencedColumns: ["id"];
          },
        ];
      };
      user_rewards: {
        Row: {
          coins: number;
          total_xp: number;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          coins?: number;
          total_xp?: number;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          coins?: number;
          total_xp?: number;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      award_reward: {
        Args: {
          p_description: string;
          p_rule: string;
          p_source_key: string;
          p_user: string;
        };
        Returns: undefined;
      };
      claim_due_reminders: { Args: { p_limit?: number }; Returns: Json };
      equip_item: { Args: { p_item_id: string }; Returns: string };
      get_push_config: { Args: Record<PropertyKey, never>; Returns: Json };
      next_occurrence: {
        Args: {
          p_after: string;
          p_base: string;
          p_repeat: string;
          p_tz: string;
        };
        Returns: string;
      };
      purchase_item: { Args: { p_item_id: string }; Returns: string };
      save_push_subscription: {
        Args: {
          p_auth: string;
          p_endpoint: string;
          p_p256dh: string;
          p_user_agent: string;
        };
        Returns: string;
      };
      unequip_category: { Args: { p_category: string }; Returns: string };
    };
    Enums: {
      task_quadrant: "fazer_agora" | "planejar" | "delegar" | "eliminar";
      task_status: "pending" | "done";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      task_quadrant: ["fazer_agora", "planejar", "delegar", "eliminar"],
      task_status: ["pending", "done"],
    },
  },
} as const;

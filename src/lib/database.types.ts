export type QuoteStatus =
  | "pending"
  | "reviewing"
  | "accepted"
  | "confirmed"
  | "rejected"
  | "cancelled";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          phone: string;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string;
          phone?: string;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          full_name?: string;
          phone?: string;
        };
        Relationships: [];
      };
      services: {
        Row: {
          id: string;
          name: string;
          duration_minutes: number;
          price_clp: number;
          is_active: boolean;
          short_description: string;
          description: string;
          includes: string[];
          image_url: string | null;
          display_order: number;
        };
        Insert: {
          id: string;
          name: string;
          duration_minutes: number;
          price_clp: number;
          is_active?: boolean;
          short_description?: string;
          description?: string;
          includes?: string[];
          image_url?: string | null;
          display_order?: number;
        };
        Update: {
          name?: string;
          duration_minutes?: number;
          price_clp?: number;
          is_active?: boolean;
          short_description?: string;
          description?: string;
          includes?: string[];
          image_url?: string | null;
          display_order?: number;
        };
        Relationships: [];
      };
      site_content: {
        Row: {
          key: string;
          value: string;
          updated_at: string;
          updated_by: string | null;
        };
        Insert: {
          key: string;
          value: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          value?: string;
          updated_at?: string;
          updated_by?: string | null;
        };
        Relationships: [];
      };
      quote_requests: {
        Row: {
          id: string;
          user_id: string;
          customer_email: string;
          service_id: string;
          price_clp: number;
          preferred_date: string;
          preferred_time: string;
          message: string | null;
          status: QuoteStatus;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          customer_email: string;
          service_id: string;
          price_clp?: number;
          preferred_date: string;
          preferred_time: string;
          message?: string | null;
          status?: QuoteStatus;
          created_at?: string;
        };
        Update: {
          status?: QuoteStatus;
        };
        Relationships: [
          {
            foreignKeyName: "quote_requests_service_id_fkey";
            columns: ["service_id"];
            isOneToOne: false;
            referencedRelation: "services";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      admin_set_quote_status: {
        Args: {
          p_quote_request_id: string;
          p_new_status: QuoteStatus;
        };
        Returns: undefined;
      };
      admin_set_profile_active: {
        Args: {
          p_user_id: string;
          p_is_active: boolean;
        };
        Returns: undefined;
      };
      admin_list_user_roles: {
        Args: Record<PropertyKey, never>;
        Returns: Array<{
          user_id: string;
          admin_enabled: boolean;
          owner_enabled: boolean;
        }>;
      };
      admin_set_user_admin: {
        Args: {
          p_user_id: string;
          p_is_admin: boolean;
        };
        Returns: undefined;
      };
      update_my_profile: {
        Args: {
          p_full_name: string;
          p_phone: string;
        };
        Returns: undefined;
      };
      is_account_active: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      is_owner: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      is_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
}

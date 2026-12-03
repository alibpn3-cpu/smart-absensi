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
    PostgrestVersion: "13.0.4"
  }
  public: {
    Tables: {
      ad_images: {
        Row: {
          created_at: string
          display_order: number
          id: string
          image_url: string
          is_active: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_order: number
          id?: string
          image_url: string
          is_active?: boolean
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_order?: number
          id?: string
          image_url?: string
          is_active?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      admin_accounts: {
        Row: {
          created_at: string
          id: string
          password_hash: string
          username: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          password_hash: string
          username: string
        }
        Update: {
          created_at?: string
          id?: string
          password_hash?: string
          username?: string
        }
        Relationships: []
      }
      admin_activity_logs: {
        Row: {
          action_type: string
          admin_username: string
          created_at: string
          details: Json | null
          id: string
          target_name: string
          target_type: string
        }
        ComputedFields: never
        Insert: {
          action_type: string
          admin_username: string
          created_at?: string
          details?: Json | null
          id?: string
          target_name: string
          target_type: string
        }
        Update: {
          action_type?: string
          admin_username?: string
          created_at?: string
          details?: Json | null
          id?: string
          target_name?: string
          target_type?: string
        }
        Relationships: []
      }
      announcements: {
        Row: {
          body: string
          created_at: string
          created_by_name: string | null
          created_by_uid: string | null
          ends_at: string | null
          id: string
          image_url: string | null
          is_active: boolean
          link_url: string | null
          starts_at: string | null
          title: string
          updated_at: string
          work_area: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          created_by_name?: string | null
          created_by_uid?: string | null
          ends_at?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          link_url?: string | null
          starts_at?: string | null
          title: string
          updated_at?: string
          work_area: string
        }
        Update: {
          body?: string
          created_at?: string
          created_by_name?: string | null
          created_by_uid?: string | null
          ends_at?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          link_url?: string | null
          starts_at?: string | null
          title?: string
          updated_at?: string
          work_area?: string
        }
        Relationships: []
      }
      app_settings: {
        Row: {
          created_at: string
          description: string | null
          id: string
          setting_key: string
          setting_value: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          setting_key: string
          setting_value?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          setting_key?: string
          setting_value?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      attendance_correction_requests: {
        Row: {
          attendance_record_id: string | null
          created_at: string
          division: string | null
          id: string
          original_check_in: string | null
          original_check_out: string | null
          reason: string
          request_date: string
          request_kind: string
          requested_check_in: string | null
          requested_check_out: string | null
          reviewed_at: string | null
          reviewer_comment: string | null
          reviewer_name: string | null
          reviewer_uid: string | null
          staff_name: string
          staff_uid: string
          status: string
          updated_at: string
          work_area: string | null
        }
        ComputedFields: never
        Insert: {
          attendance_record_id?: string | null
          created_at?: string
          division?: string | null
          id?: string
          original_check_in?: string | null
          original_check_out?: string | null
          reason: string
          request_date: string
          request_kind?: string
          requested_check_in?: string | null
          requested_check_out?: string | null
          reviewed_at?: string | null
          reviewer_comment?: string | null
          reviewer_name?: string | null
          reviewer_uid?: string | null
          staff_name: string
          staff_uid: string
          status?: string
          updated_at?: string
          work_area?: string | null
        }
        Update: {
          attendance_record_id?: string | null
          created_at?: string
          division?: string | null
          id?: string
          original_check_in?: string | null
          original_check_out?: string | null
          reason?: string
          request_date?: string
          request_kind?: string
          requested_check_in?: string | null
          requested_check_out?: string | null
          reviewed_at?: string | null
          reviewer_comment?: string | null
          reviewer_name?: string | null
          reviewer_uid?: string | null
          staff_name?: string
          staff_uid?: string
          status?: string
          updated_at?: string
          work_area?: string | null
        }
        Relationships: []
      }
      attendance_records: {
        Row: {
          attendance_type: string | null
          check_in_time: string | null
          check_out_time: string | null
          checkin_location_address: string | null
          checkin_location_lat: number | null
          checkin_location_lng: number | null
          checkin_reason: string | null
          checkout_location_address: string | null
          checkout_location_lat: number | null
          checkout_location_lng: number | null
          checkout_reason: string | null
          checkout_status: string | null
          client_ip: string | null
          client_ip_in: string | null
          client_ip_out: string | null
          client_timestamp: string | null
          clock_skew_seconds: number | null
          clock_skew_seconds_in: number | null
          clock_skew_seconds_out: number | null
          created_at: string
          date: string
          device_flag: string | null
          device_flag_in: string | null
          device_flag_out: string | null
          device_id: string | null
          device_id_in: string | null
          device_id_out: string | null
          device_label: string | null
          device_label_in: string | null
          device_label_out: string | null
          extend_reason: string | null
          gps_accuracy_in: number | null
          gps_accuracy_out: number | null
          gps_altitude_in: number | null
          gps_altitude_out: number | null
          gps_confidence_in: number | null
          gps_confidence_out: number | null
          gps_speed_in: number | null
          gps_speed_out: number | null
          hours_worked: number | null
          id: string
          offline_queued: boolean
          offline_queued_at: string | null
          reason: string | null
          selfie_checkin_url: string | null
          selfie_checkout_url: string | null
          selfie_photo_url: string | null
          shift_type: string | null
          staff_name: string
          staff_uid: string
          status: string
          time_sync_verified_at_in: string | null
          time_sync_verified_at_out: string | null
          updated_at: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          attendance_type?: string | null
          check_in_time?: string | null
          check_out_time?: string | null
          checkin_location_address?: string | null
          checkin_location_lat?: number | null
          checkin_location_lng?: number | null
          checkin_reason?: string | null
          checkout_location_address?: string | null
          checkout_location_lat?: number | null
          checkout_location_lng?: number | null
          checkout_reason?: string | null
          checkout_status?: string | null
          client_ip?: string | null
          client_ip_in?: string | null
          client_ip_out?: string | null
          client_timestamp?: string | null
          clock_skew_seconds?: number | null
          clock_skew_seconds_in?: number | null
          clock_skew_seconds_out?: number | null
          created_at?: string
          date?: string
          device_flag?: string | null
          device_flag_in?: string | null
          device_flag_out?: string | null
          device_id?: string | null
          device_id_in?: string | null
          device_id_out?: string | null
          device_label?: string | null
          device_label_in?: string | null
          device_label_out?: string | null
          extend_reason?: string | null
          gps_accuracy_in?: number | null
          gps_accuracy_out?: number | null
          gps_altitude_in?: number | null
          gps_altitude_out?: number | null
          gps_confidence_in?: number | null
          gps_confidence_out?: number | null
          gps_speed_in?: number | null
          gps_speed_out?: number | null
          hours_worked?: number | null
          id?: string
          offline_queued?: boolean
          offline_queued_at?: string | null
          reason?: string | null
          selfie_checkin_url?: string | null
          selfie_checkout_url?: string | null
          selfie_photo_url?: string | null
          shift_type?: string | null
          staff_name: string
          staff_uid: string
          status: string
          time_sync_verified_at_in?: string | null
          time_sync_verified_at_out?: string | null
          updated_at?: string
          user_agent?: string | null
        }
        Update: {
          attendance_type?: string | null
          check_in_time?: string | null
          check_out_time?: string | null
          checkin_location_address?: string | null
          checkin_location_lat?: number | null
          checkin_location_lng?: number | null
          checkin_reason?: string | null
          checkout_location_address?: string | null
          checkout_location_lat?: number | null
          checkout_location_lng?: number | null
          checkout_reason?: string | null
          checkout_status?: string | null
          client_ip?: string | null
          client_ip_in?: string | null
          client_ip_out?: string | null
          client_timestamp?: string | null
          clock_skew_seconds?: number | null
          clock_skew_seconds_in?: number | null
          clock_skew_seconds_out?: number | null
          created_at?: string
          date?: string
          device_flag?: string | null
          device_flag_in?: string | null
          device_flag_out?: string | null
          device_id?: string | null
          device_id_in?: string | null
          device_id_out?: string | null
          device_label?: string | null
          device_label_in?: string | null
          device_label_out?: string | null
          extend_reason?: string | null
          gps_accuracy_in?: number | null
          gps_accuracy_out?: number | null
          gps_altitude_in?: number | null
          gps_altitude_out?: number | null
          gps_confidence_in?: number | null
          gps_confidence_out?: number | null
          gps_speed_in?: number | null
          gps_speed_out?: number | null
          hours_worked?: number | null
          id?: string
          offline_queued?: boolean
          offline_queued_at?: string | null
          reason?: string | null
          selfie_checkin_url?: string | null
          selfie_checkout_url?: string | null
          selfie_photo_url?: string | null
          shift_type?: string | null
          staff_name?: string
          staff_uid?: string
          status?: string
          time_sync_verified_at_in?: string | null
          time_sync_verified_at_out?: string | null
          updated_at?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "attendance_records_staff_uid_fkey"
            columns: ["staff_uid"]
            isOneToOne: false
            referencedRelation: "staff_users"
            referencedColumns: ["uid"]
          },
        ]
      }
      birthdays: {
        Row: {
          created_at: string
          id: string
          level: string | null
          lokasi: string | null
          nama: string
          tanggal: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          level?: string | null
          lokasi?: string | null
          nama: string
          tanggal: string
        }
        Update: {
          created_at?: string
          id?: string
          level?: string | null
          lokasi?: string | null
          nama?: string
          tanggal?: string
        }
        Relationships: []
      }
      daily_scores: {
        Row: {
          calculation_method: string | null
          check_in_time: string | null
          check_out_time: string | null
          clock_in_score: number
          clock_out_score: number
          created_at: string
          employee_type: string | null
          final_score: number
          id: string
          is_late: boolean | null
          p2h_score: number
          score_date: string
          staff_name: string
          staff_uid: string
          toolbox_score: number
          updated_at: string
          work_area: string | null
        }
        ComputedFields: never
        Insert: {
          calculation_method?: string | null
          check_in_time?: string | null
          check_out_time?: string | null
          clock_in_score?: number
          clock_out_score?: number
          created_at?: string
          employee_type?: string | null
          final_score?: number
          id?: string
          is_late?: boolean | null
          p2h_score?: number
          score_date?: string
          staff_name: string
          staff_uid: string
          toolbox_score?: number
          updated_at?: string
          work_area?: string | null
        }
        Update: {
          calculation_method?: string | null
          check_in_time?: string | null
          check_out_time?: string | null
          clock_in_score?: number
          clock_out_score?: number
          created_at?: string
          employee_type?: string | null
          final_score?: number
          id?: string
          is_late?: boolean | null
          p2h_score?: number
          score_date?: string
          staff_name?: string
          staff_uid?: string
          toolbox_score?: number
          updated_at?: string
          work_area?: string | null
        }
        Relationships: []
      }
      debug_logs: {
        Row: {
          console_logs: string[] | null
          created_at: string | null
          device_id: string | null
          error_message: string | null
          error_stack: string | null
          id: string
          issue_type: string | null
          location_data: Json | null
          permissions_state: Json | null
          platform: string | null
          screen_height: number | null
          screen_width: number | null
          staff_name: string | null
          staff_uid: string | null
          user_agent: string | null
          user_notes: string | null
          work_areas_data: Json | null
        }
        ComputedFields: never
        Insert: {
          console_logs?: string[] | null
          created_at?: string | null
          device_id?: string | null
          error_message?: string | null
          error_stack?: string | null
          id?: string
          issue_type?: string | null
          location_data?: Json | null
          permissions_state?: Json | null
          platform?: string | null
          screen_height?: number | null
          screen_width?: number | null
          staff_name?: string | null
          staff_uid?: string | null
          user_agent?: string | null
          user_notes?: string | null
          work_areas_data?: Json | null
        }
        Update: {
          console_logs?: string[] | null
          created_at?: string | null
          device_id?: string | null
          error_message?: string | null
          error_stack?: string | null
          id?: string
          issue_type?: string | null
          location_data?: Json | null
          permissions_state?: Json | null
          platform?: string | null
          screen_height?: number | null
          screen_width?: number | null
          staff_name?: string | null
          staff_uid?: string | null
          user_agent?: string | null
          user_notes?: string | null
          work_areas_data?: Json | null
        }
        Relationships: []
      }
      geofence_areas: {
        Row: {
          center_lat: number | null
          center_lng: number | null
          company_id: number | null
          coordinates: Json | null
          created_at: string
          id: string
          is_active: boolean
          name: string
          radius: number | null
          tolerance_meters: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          center_lat?: number | null
          center_lng?: number | null
          company_id?: number | null
          coordinates?: Json | null
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          radius?: number | null
          tolerance_meters?: number
          updated_at?: string
        }
        Update: {
          center_lat?: number | null
          center_lng?: number | null
          company_id?: number | null
          coordinates?: Json | null
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          radius?: number | null
          tolerance_meters?: number
          updated_at?: string
        }
        Relationships: []
      }
      leave_balances: {
        Row: {
          created_at: string | null
          id: string
          staff_uid: string
          total_days: number
          updated_at: string | null
          used_days: number
          year: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          staff_uid: string
          total_days?: number
          updated_at?: string | null
          used_days?: number
          year: number
        }
        Update: {
          created_at?: string | null
          id?: string
          staff_uid?: string
          total_days?: number
          updated_at?: string | null
          used_days?: number
          year?: number
        }
        Relationships: []
      }
      leave_requests: {
        Row: {
          created_at: string | null
          days_requested: number
          department: string | null
          hcga_approved_at: string | null
          hcga_approver_uid: string | null
          hcga_notes: string | null
          hcga_status: string | null
          id: string
          join_date: string | null
          leave_dates: NonNullable<Json>
          leave_year: number
          other_decisions: string | null
          position: string | null
          previous_year_balance: number | null
          remaining_balance: number | null
          request_number: string
          staff_name: string
          staff_uid: string
          status: string | null
          supervisor_approved_at: string | null
          supervisor_notes: string | null
          supervisor_recommendation: string | null
          supervisor_status: string | null
          supervisor_uid: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          days_requested: number
          department?: string | null
          hcga_approved_at?: string | null
          hcga_approver_uid?: string | null
          hcga_notes?: string | null
          hcga_status?: string | null
          id?: string
          join_date?: string | null
          leave_dates: NonNullable<Json>
          leave_year: number
          other_decisions?: string | null
          position?: string | null
          previous_year_balance?: number | null
          remaining_balance?: number | null
          request_number: string
          staff_name: string
          staff_uid: string
          status?: string | null
          supervisor_approved_at?: string | null
          supervisor_notes?: string | null
          supervisor_recommendation?: string | null
          supervisor_status?: string | null
          supervisor_uid?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          days_requested?: number
          department?: string | null
          hcga_approved_at?: string | null
          hcga_approver_uid?: string | null
          hcga_notes?: string | null
          hcga_status?: string | null
          id?: string
          join_date?: string | null
          leave_dates?: NonNullable<Json>
          leave_year?: number
          other_decisions?: string | null
          position?: string | null
          previous_year_balance?: number | null
          remaining_balance?: number | null
          request_number?: string
          staff_name?: string
          staff_uid?: string
          status?: string | null
          supervisor_approved_at?: string | null
          supervisor_notes?: string | null
          supervisor_recommendation?: string | null
          supervisor_status?: string | null
          supervisor_uid?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      monthly_ranking_overrides: {
        Row: {
          created_at: string | null
          display_order: number | null
          display_score: number | null
          id: string
          month: number
          photo_url: string | null
          staff_name: string
          staff_uid: string
          tier: string
          updated_at: string | null
          year: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          display_order?: number | null
          display_score?: number | null
          id?: string
          month: number
          photo_url?: string | null
          staff_name: string
          staff_uid: string
          tier: string
          updated_at?: string | null
          year: number
        }
        Update: {
          created_at?: string | null
          display_order?: number | null
          display_score?: number | null
          id?: string
          month?: number
          photo_url?: string | null
          staff_name?: string
          staff_uid?: string
          tier?: string
          updated_at?: string | null
          year?: number
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string
          created_at: string
          data: Json | null
          id: string
          link: string | null
          read_at: string | null
          staff_uid: string
          title: string
          type: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          data?: Json | null
          id?: string
          link?: string | null
          read_at?: string | null
          staff_uid: string
          title: string
          type?: string
        }
        Update: {
          body?: string
          created_at?: string
          data?: Json | null
          id?: string
          link?: string | null
          read_at?: string | null
          staff_uid?: string
          title?: string
          type?: string
        }
        Relationships: []
      }
      p2h_toolbox_checklist: {
        Row: {
          checklist_date: string
          created_at: string
          id: string
          p2h_checked: boolean | null
          p2h_photo_url: string | null
          staff_name: string
          staff_uid: string
          toolbox_checked: boolean | null
          toolbox_photo_url: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          checklist_date?: string
          created_at?: string
          id?: string
          p2h_checked?: boolean | null
          p2h_photo_url?: string | null
          staff_name: string
          staff_uid: string
          toolbox_checked?: boolean | null
          toolbox_photo_url?: string | null
          updated_at?: string
        }
        Update: {
          checklist_date?: string
          created_at?: string
          id?: string
          p2h_checked?: boolean | null
          p2h_photo_url?: string | null
          staff_name?: string
          staff_uid?: string
          toolbox_checked?: boolean | null
          toolbox_photo_url?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      permission_requests: {
        Row: {
          created_at: string | null
          department: string | null
          hcga_approved_at: string | null
          hcga_approver_uid: string | null
          hcga_notes: string | null
          hcga_status: string | null
          id: string
          join_date: string | null
          permission_date: string
          permission_duration: string
          permission_type: string
          phone_number: string | null
          position: string | null
          reason: string
          request_number: string
          staff_name: string
          staff_uid: string
          status: string | null
          supervisor_approved_at: string | null
          supervisor_notes: string | null
          supervisor_status: string | null
          supervisor_uid: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          department?: string | null
          hcga_approved_at?: string | null
          hcga_approver_uid?: string | null
          hcga_notes?: string | null
          hcga_status?: string | null
          id?: string
          join_date?: string | null
          permission_date: string
          permission_duration: string
          permission_type?: string
          phone_number?: string | null
          position?: string | null
          reason: string
          request_number: string
          staff_name: string
          staff_uid: string
          status?: string | null
          supervisor_approved_at?: string | null
          supervisor_notes?: string | null
          supervisor_status?: string | null
          supervisor_uid?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          department?: string | null
          hcga_approved_at?: string | null
          hcga_approver_uid?: string | null
          hcga_notes?: string | null
          hcga_status?: string | null
          id?: string
          join_date?: string | null
          permission_date?: string
          permission_duration?: string
          permission_type?: string
          phone_number?: string | null
          position?: string | null
          reason?: string
          request_number?: string
          staff_name?: string
          staff_uid?: string
          status?: string | null
          supervisor_approved_at?: string | null
          supervisor_notes?: string | null
          supervisor_status?: string | null
          supervisor_uid?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          last_seen_at: string
          p256dh: string
          staff_uid: string
          updated_at: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          last_seen_at?: string
          p256dh: string
          staff_uid: string
          updated_at?: string
          user_agent?: string | null
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          last_seen_at?: string
          p256dh?: string
          staff_uid?: string
          updated_at?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      staff_users: {
        Row: {
          company_id: number | null
          created_at: string
          division: string | null
          email: string | null
          employee_type: string | null
          evening_reminder_enabled: boolean
          hcga_approver_uid: string | null
          id: string
          is_active: boolean
          is_admin: boolean | null
          is_first_login: boolean | null
          is_manager: boolean | null
          is_site_admin: boolean
          join_date: string | null
          leave_supervisor_only: boolean
          morning_reminder_enabled: boolean
          name: string
          password_hash: string | null
          phone_number: string | null
          photo_url: string | null
          position: string
          shift_available: boolean
          shift_type: string
          show_attendance_status: boolean | null
          supervisor_uid: string | null
          uid: string
          updated_at: string
          work_area: string
        }
        ComputedFields: never
        Insert: {
          company_id?: number | null
          created_at?: string
          division?: string | null
          email?: string | null
          employee_type?: string | null
          evening_reminder_enabled?: boolean
          hcga_approver_uid?: string | null
          id?: string
          is_active?: boolean
          is_admin?: boolean | null
          is_first_login?: boolean | null
          is_manager?: boolean | null
          is_site_admin?: boolean
          join_date?: string | null
          leave_supervisor_only?: boolean
          morning_reminder_enabled?: boolean
          name: string
          password_hash?: string | null
          phone_number?: string | null
          photo_url?: string | null
          position: string
          shift_available?: boolean
          shift_type?: string
          show_attendance_status?: boolean | null
          supervisor_uid?: string | null
          uid: string
          updated_at?: string
          work_area: string
        }
        Update: {
          company_id?: number | null
          created_at?: string
          division?: string | null
          email?: string | null
          employee_type?: string | null
          evening_reminder_enabled?: boolean
          hcga_approver_uid?: string | null
          id?: string
          is_active?: boolean
          is_admin?: boolean | null
          is_first_login?: boolean | null
          is_manager?: boolean | null
          is_site_admin?: boolean
          join_date?: string | null
          leave_supervisor_only?: boolean
          morning_reminder_enabled?: boolean
          name?: string
          password_hash?: string | null
          phone_number?: string | null
          photo_url?: string | null
          position?: string
          shift_available?: boolean
          shift_type?: string
          show_attendance_status?: boolean | null
          supervisor_uid?: string | null
          uid?: string
          updated_at?: string
          work_area?: string
        }
        Relationships: []
      }
      work_area_schedules: {
        Row: {
          clock_in_time: string
          clock_out_time: string
          company_id: number | null
          created_at: string
          employee_type: string
          id: string
          updated_at: string
          work_area: string
        }
        ComputedFields: never
        Insert: {
          clock_in_time?: string
          clock_out_time?: string
          company_id?: number | null
          created_at?: string
          employee_type?: string
          id?: string
          updated_at?: string
          work_area: string
        }
        Update: {
          clock_in_time?: string
          clock_out_time?: string
          company_id?: number | null
          created_at?: string
          employee_type?: string
          id?: string
          updated_at?: string
          work_area?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      update_staff_uid: {
        Args: { new_uid: string; old_uid: string }
        Returns: boolean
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

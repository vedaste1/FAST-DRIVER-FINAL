
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "app_settings": {
                  Row: {
                    "key": string,"updated_at": string,"value": NonNullable<Json>
                  }
                  ComputedFields: never
                  Insert: {
                    "key": string,"updated_at"?: string,"value"?: NonNullable<Json>
                  }
                  Update: {
                    "key"?: string,"updated_at"?: string,"value"?: NonNullable<Json>
                  }
                  Relationships: [
                    
                  ]
                },"bookings": {
                  Row: {
                    "amount_paid_rwf": number,"completed_at": string | null,"created_at": string,"customer_email": string | null,"customer_name": string,"destination": string,"driver_assigned_at": string | null,"driver_id": string | null,"fare_rwf": number | null,"id": string,"notes": string | null,"passengers": number,"payment_status": string,"phone": string,"pickup": string,"service": string,"service_id": string | null,"status": string,"trip_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount_paid_rwf"?: number,"completed_at"?: string | null,"created_at"?: string,"customer_email"?: string | null,"customer_name": string,"destination": string,"driver_assigned_at"?: string | null,"driver_id"?: string | null,"fare_rwf"?: number | null,"id"?: string,"notes"?: string | null,"passengers"?: number,"payment_status"?: string,"phone": string,"pickup": string,"service": string,"service_id"?: string | null,"status"?: string,"trip_at": string
                  }
                  Update: {
                    "amount_paid_rwf"?: number,"completed_at"?: string | null,"created_at"?: string,"customer_email"?: string | null,"customer_name"?: string,"destination"?: string,"driver_assigned_at"?: string | null,"driver_id"?: string | null,"fare_rwf"?: number | null,"id"?: string,"notes"?: string | null,"passengers"?: number,"payment_status"?: string,"phone"?: string,"pickup"?: string,"service"?: string,"service_id"?: string | null,"status"?: string,"trip_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "bookings_service_id_fkey"
      columns: ["service_id"]
isOneToOne: false
      referencedRelation: "services"
      referencedColumns: ["id"]
    }
                  ]
                },"drivers": {
                  Row: {
                    "created_at": string,"experience_years": number | null,"full_name": string,"licence_categories": string,"licence_expiry": string | null,"licence_number": string,"phone": string,"status": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"experience_years"?: number | null,"full_name": string,"licence_categories"?: string,"licence_expiry"?: string | null,"licence_number": string,"phone": string,"status"?: string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"experience_years"?: number | null,"full_name"?: string,"licence_categories"?: string,"licence_expiry"?: string | null,"licence_number"?: string,"phone"?: string,"status"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"event_bookings": {
                  Row: {
                    "accessibility": string | null,"admin_notes": string | null,"amount_paid_rwf": number,"budget_rwf": number | null,"created_at": string,"description": string | null,"destination": string | null,"email": string | null,"end_time": string | null,"event_category": string,"event_date": string,"event_name": string,"extra_services": string | null,"id": string,"instructions": string | null,"location": string,"organization": string | null,"organizer_name": string,"participants": number,"payment_preference": string | null,"phone": string,"pickup_points": (string)[],"quote_extra_rwf": number,"quote_notes": string | null,"quote_total_rwf": number | null,"quote_vehicle_total_rwf": number | null,"return_at": string | null,"return_required": boolean,"start_time": string | null,"status": string,"transport_category": string,"venue": string,"vip": boolean
                  }
                  ComputedFields: never
                  Insert: {
                    "accessibility"?: string | null,"admin_notes"?: string | null,"amount_paid_rwf"?: number,"budget_rwf"?: number | null,"created_at"?: string,"description"?: string | null,"destination"?: string | null,"email"?: string | null,"end_time"?: string | null,"event_category": string,"event_date": string,"event_name": string,"extra_services"?: string | null,"id"?: string,"instructions"?: string | null,"location": string,"organization"?: string | null,"organizer_name": string,"participants"?: number,"payment_preference"?: string | null,"phone": string,"pickup_points"?: (string)[],"quote_extra_rwf"?: number,"quote_notes"?: string | null,"quote_total_rwf"?: number | null,"quote_vehicle_total_rwf"?: number | null,"return_at"?: string | null,"return_required"?: boolean,"start_time"?: string | null,"status"?: string,"transport_category"?: string,"venue": string,"vip"?: boolean
                  }
                  Update: {
                    "accessibility"?: string | null,"admin_notes"?: string | null,"amount_paid_rwf"?: number,"budget_rwf"?: number | null,"created_at"?: string,"description"?: string | null,"destination"?: string | null,"email"?: string | null,"end_time"?: string | null,"event_category"?: string,"event_date"?: string,"event_name"?: string,"extra_services"?: string | null,"id"?: string,"instructions"?: string | null,"location"?: string,"organization"?: string | null,"organizer_name"?: string,"participants"?: number,"payment_preference"?: string | null,"phone"?: string,"pickup_points"?: (string)[],"quote_extra_rwf"?: number,"quote_notes"?: string | null,"quote_total_rwf"?: number | null,"quote_vehicle_total_rwf"?: number | null,"return_at"?: string | null,"return_required"?: boolean,"start_time"?: string | null,"status"?: string,"transport_category"?: string,"venue"?: string,"vip"?: boolean
                  }
                  Relationships: [
                    
                  ]
                },"event_requirements": {
                  Row: {
                    "capacity": number | null,"driver_id": string | null,"event_id": string,"id": string,"pickup": string | null,"quantity": number,"quote_rwf": number | null,"route": string | null,"schedule": string | null,"sort_order": number,"vehicle_type": string
                  }
                  ComputedFields: never
                  Insert: {
                    "capacity"?: number | null,"driver_id"?: string | null,"event_id": string,"id"?: string,"pickup"?: string | null,"quantity"?: number,"quote_rwf"?: number | null,"route"?: string | null,"schedule"?: string | null,"sort_order"?: number,"vehicle_type": string
                  }
                  Update: {
                    "capacity"?: number | null,"driver_id"?: string | null,"event_id"?: string,"id"?: string,"pickup"?: string | null,"quantity"?: number,"quote_rwf"?: number | null,"route"?: string | null,"schedule"?: string | null,"sort_order"?: number,"vehicle_type"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "event_requirements_event_id_fkey"
      columns: ["event_id"]
isOneToOne: false
      referencedRelation: "event_bookings"
      referencedColumns: ["id"]
    }
                  ]
                },"notifications": {
                  Row: {
                    "body": string,"created_at": string,"id": string,"link": string | null,"read": boolean,"title": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body"?: string,"created_at"?: string,"id"?: string,"link"?: string | null,"read"?: boolean,"title": string,"user_id": string
                  }
                  Update: {
                    "body"?: string,"created_at"?: string,"id"?: string,"link"?: string | null,"read"?: boolean,"title"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"reviews": {
                  Row: {
                    "booking_id": string,"comment": string,"created_at": string,"customer_name": string,"id": string,"rating": number,"service": string
                  }
                  ComputedFields: never
                  Insert: {
                    "booking_id": string,"comment": string,"created_at"?: string,"customer_name": string,"id"?: string,"rating": number,"service": string
                  }
                  Update: {
                    "booking_id"?: string,"comment"?: string,"created_at"?: string,"customer_name"?: string,"id"?: string,"rating"?: number,"service"?: string
                  }
                  Relationships: [
                    
                  ]
                },"services": {
                  Row: {
                    "active": boolean,"base_price_rwf": number | null,"capacity": number | null,"category": string,"created_at": string,"description": string,"featured": boolean,"features": (string)[],"id": string,"name": string,"price_note": string | null,"slug": string,"sort_order": number
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"base_price_rwf"?: number | null,"capacity"?: number | null,"category": string,"created_at"?: string,"description"?: string,"featured"?: boolean,"features"?: (string)[],"id"?: string,"name": string,"price_note"?: string | null,"slug": string,"sort_order"?: number
                  }
                  Update: {
                    "active"?: boolean,"base_price_rwf"?: number | null,"capacity"?: number | null,"category"?: string,"created_at"?: string,"description"?: string,"featured"?: boolean,"features"?: (string)[],"id"?: string,"name"?: string,"price_note"?: string | null,"slug"?: string,"sort_order"?: number
                  }
                  Relationships: [
                    
                  ]
                },"user_roles": {
                  Row: {
                    "id": string,"role": Database["public"]['Enums']["app_role"],"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"role": Database["public"]['Enums']["app_role"],"user_id": string
                  }
                  Update: {
                    "id"?: string,"role"?: Database["public"]['Enums']["app_role"],"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"vehicles": {
                  Row: {
                    "capacity": number,"category": string,"created_at": string,"description": string,"driver_id": string | null,"features": (string)[],"id": string,"image_url": string | null,"name": string,"registration": string | null,"status": string,"transport_type": string
                  }
                  ComputedFields: never
                  Insert: {
                    "capacity"?: number,"category"?: string,"created_at"?: string,"description"?: string,"driver_id"?: string | null,"features"?: (string)[],"id"?: string,"image_url"?: string | null,"name": string,"registration"?: string | null,"status"?: string,"transport_type"?: string
                  }
                  Update: {
                    "capacity"?: number,"category"?: string,"created_at"?: string,"description"?: string,"driver_id"?: string | null,"features"?: (string)[],"id"?: string,"image_url"?: string | null,"name"?: string,"registration"?: string | null,"status"?: string,"transport_type"?: string
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "event_customer_decision":
{ Args: { "_accept": boolean,"_phone": string,"_ref": string }; Returns: string
                           },
"get_booking_status":
{ Args: { "_phone": string,"_ref": string }; Returns: {
              "amount_paid_rwf": number,"completed_at": string,"created_at": string,"customer_name": string,"destination": string,"driver_name": string,"driver_phone": string,"fare_rwf": number,"payment_status": string,"pickup": string,"reference": string,"service": string,"status": string,"trip_at": string
            }[]
                           },
"get_event_status":
{ Args: { "_phone": string,"_ref": string }; Returns: Json
                           },
"get_public_reviews":
{ Args: Record<PropertyKey, never>; Returns: {
              "comment": string,"created_at": string,"customer_name": string,"id": string,"rating": number,"service": string
            }[]
                           },
"has_role":
{ Args: { "_role": Database["public"]['Enums']["app_role"],"_user_id": string }; Returns: boolean
                           },
"normalize_phone":
{ Args: { "_value": string }; Returns: string
                           },
"notify_admins":
{ Args: { "_body": string,"_link"?: string,"_title": string }; Returns: undefined
                           },
"notify_user":
{ Args: { "_body": string,"_link"?: string,"_title": string,"_user_id": string }; Returns: undefined
                           },
"submit_event_request":
{ Args: { "_event": Json,"_requirements"?: Json }; Returns: string
                           },
"submit_review":
{ Args: { "_comment": string,"_phone": string,"_rating": number,"_ref": string }; Returns: string
                           }
          }
          Enums: {
            "app_role": "admin"|"driver"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            "app_role": ["admin", "driver"]
          }
        }
} as const

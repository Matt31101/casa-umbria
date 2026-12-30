export type TableShape = "round" | "square" | "rectangular" | "large" | "group";
export type ReservationStatus = "confirmed" | "seated" | "completed" | "cancelled" | "no_show";
export type ReservationSource = "online" | "admin" | "phone";
export type MenuTag = "chef" | "vegetarian" | "vegan" | "gluten_free" | "house_special";

export type PublicTableStatus =
  | "available"
  | "occupied"
  | "blocked"
  | "too_small"
  | "unavailable"
  | "filtered";

export type AdminTableStatus = PublicTableStatus | "inactive";

export interface RestaurantSettings {
  id: number;
  name: string;
  legal_name: string | null;
  tagline: string;
  hero_kicker: string | null;
  hero_title: string;
  hero_subtitle: string | null;
  description: string | null;
  story_title: string | null;
  story_body: string | null;
  philosophy: string | null;
  chef_name: string | null;
  chef_role: string | null;
  chef_bio: string | null;
  chef_quote: string | null;
  chef_image_url: string | null;
  logo_url: string | null;
  phone: string | null;
  email: string | null;
  whatsapp: string | null;
  instagram_url: string | null;
  facebook_url: string | null;
  address_line: string | null;
  city: string | null;
  postal_code: string | null;
  country: string | null;
  maps_url: string | null;
  latitude: number | null;
  longitude: number | null;
  timezone: string;
  currency: string;
  reservation_duration_minutes: number;
  booking_interval_minutes: number;
  max_party_size: number;
  room_capacity: number;
  min_advance_minutes: number;
  advance_booking_days: number;
  cancellation_policy: string | null;
  updated_at: string;
}

export interface OpeningPeriod {
  id: string;
  day_of_week: number;
  label: string;
  open_time: string;
  close_time: string;
  sort_order: number;
  is_active: boolean;
}

export interface RestaurantArea {
  id: string;
  code: string;
  name: string;
  description: string | null;
  features: string[];
  x: number;
  y: number;
  width: number;
  height: number;
  sort_order: number;
  is_active?: boolean;
}

export interface RestaurantTable {
  id: string;
  code: string;
  number: number;
  shape: TableShape;
  capacity: number;
  area_id: string;
  area_name?: string;
  location_label: string;
  features: string[];
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  is_active: boolean;
  is_blocked: boolean;
  blocked_reason: string | null;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface FloorTable extends RestaurantTable {
  status: PublicTableStatus;
}

export interface TableBlock {
  id: string;
  table_id: string;
  block_date: string;
  start_time: string;
  end_time: string;
  reason: string | null;
  created_at?: string;
}

export interface Customer {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  notes?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface Reservation {
  id: string;
  reference: string;
  table_id: string;
  customer_id: string;
  party_size: number;
  reservation_date: string;
  start_time: string;
  end_time: string;
  start_at: string;
  end_at: string;
  status: ReservationStatus;
  source: ReservationSource;
  occasion: string | null;
  special_requests: string | null;
  internal_notes: string | null;
  created_at: string;
  updated_at: string;
  cancelled_at: string | null;
  cancellation_reason: string | null;
}

export interface AdminReservation extends Reservation {
  customer: Customer | null;
  table:
    | (Pick<RestaurantTable, "id" | "code" | "number" | "capacity" | "location_label" | "area_id"> & {
        area?: Pick<RestaurantArea, "name"> | null;
      })
    | null;
}

export interface MenuCategory {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  sort_order: number;
  is_active: boolean;
}

export interface MenuItem {
  id: string;
  category_id: string;
  slug: string;
  name: string;
  description: string;
  ingredients: string[];
  price_cents: number;
  image_url: string | null;
  tags: MenuTag[];
  allergens: string[];
  is_available: boolean;
  is_featured: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface NotificationOutboxRow {
  id: string;
  reservation_id: string;
  recipient: string;
  subject: string;
  template: string;
  status: "pending" | "sent" | "failed" | "skipped";
  provider: string | null;
  error: string | null;
  created_at: string;
  sent_at: string | null;
}

export type ClosedReason =
  | "invalid_date"
  | "invalid_party"
  | "past_date"
  | "too_far"
  | "closed_day"
  | "fully_booked"
  | "not_configured";

export interface BookingSlot {
  time: string;
  end_time: string;
  period: string;
  available_tables: number;
  is_available: boolean;
}

export interface BookingSlotsResponse {
  date: string | null;
  party_size: number | null;
  timezone: string;
  duration_minutes: number;
  max_party_size: number;
  is_open: boolean;
  closed_reason: ClosedReason | null;
  slots: BookingSlot[];
}

export interface FloorAvailabilityResponse {
  valid: boolean;
  reason?: string | null;
  date: string;
  time: string;
  end_time?: string;
  period?: string;
  party_size: number;
  duration_minutes?: number;
  available_count?: number;
  tables: FloorTable[];
  areas: RestaurantArea[];
}

export interface ReservationConfirmation {
  reservation_id: string;
  reference: string;
  status: ReservationStatus;
  source: ReservationSource;
  date: string;
  start_time: string;
  end_time: string;
  start_at: string;
  end_at: string;
  party_size: number;
  special_requests: string | null;
  occasion: string | null;
  created_at: string;
  table: {
    id: string;
    code: string;
    number: number;
    shape: TableShape;
    capacity: number;
    location_label: string;
    area_name: string;
  };
  customer: {
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
  };
  restaurant: {
    name: string;
    phone: string | null;
    email: string | null;
    address_line: string | null;
    city: string | null;
    postal_code: string | null;
    cancellation_policy: string | null;
  };
  notification_id: string | null;
}

export interface CustomerFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  occasion: string;
  specialRequests: string;
  privacyAccepted: boolean;
}

import type { TableShape } from "@/lib/types";

/** Select de PostgREST compartido por las pantallas de reservas. */
export const ADMIN_RESERVATION_SELECT =
  "id,reference,table_id,customer_id,party_size,reservation_date,start_time,end_time,start_at,end_at,status,source,occasion,special_requests,internal_notes,created_at,updated_at,cancelled_at,cancellation_reason,customer:customers(id,first_name,last_name,email,phone,created_at,updated_at),table:restaurant_tables(id,code,number,capacity,shape,location_label,area_id,area:restaurant_areas(id,name))";

export interface AdminTableOption {
  id: string;
  code: string;
  number: number;
  capacity: number;
  shape: TableShape;
  location_label: string;
  area_id: string;
  area_name: string;
  is_active: boolean;
  is_blocked: boolean;
}

export interface AdminTableQueryRow {
  id: string;
  code: string;
  number: number;
  capacity: number;
  shape: TableShape;
  location_label: string;
  area_id: string;
  is_active: boolean;
  is_blocked: boolean;
  area: { id?: string; name: string } | { id?: string; name: string }[] | null;
}

export function normalizeTableOptions(rows: AdminTableQueryRow[] | null | undefined): AdminTableOption[] {
  return (rows ?? [])
    .map((row) => {
      const area = Array.isArray(row.area) ? row.area[0] : row.area;
      return {
        id: row.id,
        code: row.code,
        number: row.number,
        capacity: row.capacity,
        shape: row.shape,
        location_label: row.location_label,
        area_id: row.area_id,
        area_name: area?.name || "Sala",
        is_active: row.is_active,
        is_blocked: row.is_blocked,
      };
    })
    .sort((a, b) => a.number - b.number);
}

export const ADMIN_TABLES_SELECT =
  "id,code,number,capacity,shape,location_label,area_id,is_active,is_blocked,area:restaurant_areas(id,name)";

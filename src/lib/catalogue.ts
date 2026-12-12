import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type ServiceRow = {
  id: string;
  name: string;
  slug: string;
  category: "land" | "water" | "air" | "special" | "event";
  description: string;
  capacity: number | null;
  base_price_rwf: number | null;
  price_note: string | null;
  features: string[];
  active: boolean;
  featured: boolean;
  sort_order: number;
};

export type VehicleRow = {
  id: string;
  name: string;
  registration: string | null;
  category: "land" | "water" | "air";
  transport_type: string;
  capacity: number;
  description: string;
  image_url: string | null;
  features: string[];
  driver_id: string | null;
  status: string;
};

export const SERVICE_COLUMNS =
  "id,name,slug,category,description,capacity,base_price_rwf,price_note,features,active,featured,sort_order";
export const VEHICLE_COLUMNS =
  "id,name,registration,category,transport_type,capacity,description,image_url,features,driver_id,status";

export const categoryLabels: Record<string, string> = {
  land: "Land Way",
  water: "Water Way",
  air: "Air Way",
  special: "Special transport",
  event: "Special & Events",
};

export const categoryDescriptions: Record<string, string> = {
  land: "Cars, taxis, minibuses and buses with professional drivers.",
  water: "Licensed boat captains and water transport.",
  air: "Certified pilots, charter flights and helicopters.",
  special: "Luxury, VIP and other special transportation.",
  event: "Weddings, conferences, groups and multi-vehicle events.",
};

// Used only when the catalogue cannot be loaded (offline preview).
const fallback: ServiceRow[] = [
  { id: "f1", name: "Private car with driver", slug: "private-car", category: "land", description: "A professional driver for your own car or one of ours.", capacity: 4, base_price_rwf: 15000, price_note: null, features: ["Professional driver", "Door to door"], active: true, featured: true, sort_order: 1 },
  { id: "f2", name: "Boat transport", slug: "boat-transport", category: "water", description: "Licensed boat captains for lake crossings.", capacity: 12, base_price_rwf: 40000, price_note: null, features: ["Licensed captain", "Life jackets"], active: true, featured: true, sort_order: 2 },
  { id: "f3", name: "Private air charter", slug: "air-charter", category: "air", description: "Certified pilots and charter flights.", capacity: 8, base_price_rwf: 250000, price_note: null, features: ["Certified pilot"], active: true, featured: false, sort_order: 3 },
];

export function formatRwf(amount: number | null | undefined): string {
  if (amount == null) return "On request";
  return `${amount.toLocaleString("en-US")} RWF`;
}

export function useServices() {
  const [services, setServices] = useState<ServiceRow[] | null>(null);
  useEffect(() => {
    supabase
      .from("services")
      .select(SERVICE_COLUMNS)
      .eq("active", true)
      .order("sort_order")
      .then(({ data }) => setServices(data && data.length > 0 ? (data as ServiceRow[]) : fallback));
  }, []);
  return services ?? fallback;
}

export function useVehicles(limit?: number) {
  const [vehicles, setVehicles] = useState<VehicleRow[]>([]);
  useEffect(() => {
    let q = supabase
      .from("vehicles")
      .select(VEHICLE_COLUMNS)
      .neq("status", "inactive")
      .neq("status", "maintenance")
      .order("created_at");
    if (limit) q = q.limit(limit);
    q.then(({ data }) => setVehicles((data as VehicleRow[] | null) ?? []));
  }, [limit]);
  return vehicles;
}

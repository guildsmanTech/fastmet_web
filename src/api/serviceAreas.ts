import {API_URL} from "@/helper/constant";

/** Admin-managed pickup service areas (same list the apps use). */
export type ServiceAreaRegion = {
  id: string;
  name: string;
  cities: {code: string; label: string; enabled: boolean}[];
};

export async function fetchServiceAreas(): Promise<ServiceAreaRegion[]> {
  const res = await fetch(`${API_URL}/api/app-config/service-areas`);
  if (!res.ok) throw new Error("Failed to load service areas");
  const data = await res.json();
  return Array.isArray(data?.regions) ? data.regions : [];
}

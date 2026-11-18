import {useQuery} from "@tanstack/react-query";
import {fetchServiceAreas} from "@/api/serviceAreas";

export type ServiceAreaGroup = {id: string; name: string; locations: string[]};

/** Regions with the cities that take pickups now (empty regions hidden). */
export const useServiceAreas = () => {
  const query = useQuery({
    queryKey: ["serviceAreas"],
    queryFn: fetchServiceAreas,
    // Admin can change the list at any time; re-read it on each visit.
    staleTime: 5 * 60 * 1000,
  });
  const areas: ServiceAreaGroup[] = (query.data ?? [])
    .map((region) => ({
      id: region.id,
      name: region.name,
      locations: region.cities.filter((c) => c.enabled).map((c) => c.label),
    }))
    .filter((area) => area.locations.length > 0);
  return {...query, areas};
};

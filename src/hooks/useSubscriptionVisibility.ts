import {useQuery} from "@tanstack/react-query";
import {fetchSubscriptionVisibility} from "@/api/subscription";

export function useSubscriptionVisibility() {
  const query = useQuery({
    queryKey: ["subscription", "visibility"],
    queryFn: fetchSubscriptionVisibility,
    staleTime: 30_000,
    retry: false,
    networkMode: "always",
  });

  return {
    visible: query.isSuccess && query.data === true,
    loading: query.isPending,
  };
}

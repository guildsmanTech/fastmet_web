import {Navigate, Outlet} from "react-router-dom";
import {useSubscriptionVisibility} from "@/hooks/useSubscriptionVisibility";

export default function SubscriptionRoute() {
  const {visible, loading} = useSubscriptionVisibility();

  if (loading) {
    return (
      <p role="status" className="px-4 py-24 text-center text-sm text-muted-foreground">
        Loading…
      </p>
    );
  }

  return visible ? <Outlet /> : <Navigate to="/partner-driver" replace />;
}

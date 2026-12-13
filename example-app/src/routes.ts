import { useEffect, useState } from "react";

export const ROUTE_IDS = ["login", "accounts", "trade", "transactions", "dashboard"] as const;
export type RouteId = (typeof ROUTE_IDS)[number];

export function routeFromHash(hash: string): RouteId {
  const id = hash.replace(/^#\/?/, "");
  return (ROUTE_IDS as readonly string[]).includes(id) ? (id as RouteId) : "dashboard";
}

export function useHashRoute(): RouteId {
  const [route, setRoute] = useState<RouteId>(() => routeFromHash(window.location.hash));
  useEffect(() => {
    const onHashChange = () => setRoute(routeFromHash(window.location.hash));
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);
  return route;
}

import { getOfflineRoutes } from "@/lib/data/offline-routes";

/** Static list of app pages for the service worker to precache. */
export function GET() {
  return Response.json(getOfflineRoutes());
}

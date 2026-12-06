import { Outlet, createRootRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site";

export const Route = createRootRoute({
  component: () => (
    <SiteLayout>
      <Outlet />
    </SiteLayout>
  ),
});
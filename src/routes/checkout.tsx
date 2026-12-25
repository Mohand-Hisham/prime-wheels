import { createFileRoute, redirect } from "@tanstack/react-router";

/** The shop had a cart and a checkout once. Links to it now lead to the dealer page. */
export const Route = createFileRoute("/checkout")({
  beforeLoad: () => {
    throw redirect({ to: "/contact-dealer", statusCode: 301 });
  },
});

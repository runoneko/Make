import { createFileRoute } from "@tanstack/react-router";
import { Home } from "@/components/house/Editorial";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "/",
      "Vundamendist võtmeteni",
      "Ehitame ja renoveerime kodusid ning hooneid. Tutvu MAKE teenustega interaktiivse maja kaudu.",
    ),
  component: Home,
});

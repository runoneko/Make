import { createFileRoute } from "@tanstack/react-router";
import { Service } from "@/components/house/Editorial";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/valitood")({
  head: () =>
    pageHead(
      "/valitood",
      "Välitööd",
      "Terrasside ja varjualuste ehitus, tänavakivide paigaldus ja välisviimistlus.",
    ),
  component: Service,
});

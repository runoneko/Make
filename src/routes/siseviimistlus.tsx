import { createFileRoute } from "@tanstack/react-router";
import { Service } from "@/components/house/Editorial";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/siseviimistlus")({
  head: () =>
    pageHead(
      "/siseviimistlus",
      "Siseviimistlus",
      "Sisetööd ja maalritööd alates pindade ettevalmistusest kuni detailide viimistluseni.",
    ),
  component: Service,
});

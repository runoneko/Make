import { createFileRoute } from "@tanstack/react-router";
import { Service } from "@/components/house/Editorial";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/ehitustood")({
  head: () =>
    pageHead(
      "/ehitustood",
      "Ehitustööd",
      "Eramute ehitus, üldehitustööd, betoonitööd ning katuste ja fassaadide renoveerimine.",
    ),
  component: Service,
});

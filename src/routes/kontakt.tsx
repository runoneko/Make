import { createFileRoute } from "@tanstack/react-router";
import { Contact } from "@/components/house/Editorial";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/kontakt")({
  head: () =>
    pageHead(
      "/kontakt",
      "Kontakt ja hinnapakkumine",
      "Võta ühendust MAKE Ehituspartneriga ja küsi oma ehitusprojektile pakkumist.",
    ),
  component: Contact,
});

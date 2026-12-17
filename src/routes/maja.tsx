import { createFileRoute } from "@tanstack/react-router";
import { HouseInfo } from "@/components/house/Editorial";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/maja")({
  head: () =>
    pageHead("/maja", "Avasta maja", "Vali majal katus, fassaad, terrass, välisuks või postkast."),
  component: HouseInfo,
});

import { createFileRoute } from "@tanstack/react-router";
import { InformationPage, informationHead } from "@/components/site/InformationPage";

export const Route = createFileRoute("/advertise")({
  head: () => informationHead("advertise"),
  component: Page,
});

function Page() {
  return <InformationPage pageKey="advertise" />;
}

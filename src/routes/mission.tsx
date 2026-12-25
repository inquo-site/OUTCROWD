import { createFileRoute } from "@tanstack/react-router";
import { InformationPage, informationHead } from "@/components/site/InformationPage";

export const Route = createFileRoute("/mission")({
  head: () => informationHead("mission"),
  component: Page,
});

function Page() {
  return <InformationPage pageKey="mission" />;
}

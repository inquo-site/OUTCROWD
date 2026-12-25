import { createFileRoute } from "@tanstack/react-router";
import { InformationPage, informationHead } from "@/components/site/InformationPage";

export const Route = createFileRoute("/community-guidelines")({
  head: () => informationHead("community-guidelines"),
  component: Page,
});

function Page() {
  return <InformationPage pageKey="community-guidelines" />;
}

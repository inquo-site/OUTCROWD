import { createFileRoute } from "@tanstack/react-router";
import { InformationPage, informationHead } from "@/components/site/InformationPage";

export const Route = createFileRoute("/about")({
  head: () => informationHead("about"),
  component: Page,
});

function Page() {
  return <InformationPage pageKey="about" />;
}

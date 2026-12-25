import { createFileRoute } from "@tanstack/react-router";
import { InformationPage, informationHead } from "@/components/site/InformationPage";

export const Route = createFileRoute("/cookies")({
  head: () => informationHead("cookies"),
  component: Page,
});

function Page() {
  return <InformationPage pageKey="cookies" />;
}

import { createFileRoute } from "@tanstack/react-router";
import { InformationPage, informationHead } from "@/components/site/InformationPage";

export const Route = createFileRoute("/help-center")({
  head: () => informationHead("help-center"),
  component: Page,
});

function Page() {
  return <InformationPage pageKey="help-center" />;
}

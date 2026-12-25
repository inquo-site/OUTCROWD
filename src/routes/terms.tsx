import { createFileRoute } from "@tanstack/react-router";
import { InformationPage, informationHead } from "@/components/site/InformationPage";

export const Route = createFileRoute("/terms")({
  head: () => informationHead("terms"),
  component: Page,
});

function Page() {
  return <InformationPage pageKey="terms" />;
}

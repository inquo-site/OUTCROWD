import { createFileRoute } from "@tanstack/react-router";
import { InformationPage, informationHead } from "@/components/site/InformationPage";

export const Route = createFileRoute("/contact")({
  head: () => informationHead("contact"),
  component: Page,
});

function Page() {
  return <InformationPage pageKey="contact" />;
}

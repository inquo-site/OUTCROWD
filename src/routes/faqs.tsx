import { createFileRoute } from "@tanstack/react-router";
import { InformationPage, informationHead } from "@/components/site/InformationPage";

export const Route = createFileRoute("/faqs")({
  head: () => informationHead("faqs"),
  component: Page,
});

function Page() {
  return <InformationPage pageKey="faqs" />;
}

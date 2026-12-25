import { createFileRoute } from "@tanstack/react-router";
import { InformationPage, informationHead } from "@/components/site/InformationPage";

export const Route = createFileRoute("/report-issue")({
  head: () => informationHead("report-issue"),
  component: Page,
});

function Page() {
  return <InformationPage pageKey="report-issue" />;
}

import { createFileRoute } from "@tanstack/react-router";
import { DemoWorkspace } from "@/components/demo-workspace";

export const Route = createFileRoute("/demo")({
  head: () => ({
    meta: [
      { title: "Interactive Demo · SRAS" },
      { name: "description", content: "Explore the applicant, registrar and admin workspaces with synthetic SRAS data." },
      { property: "og:title", content: "Interactive Demo · SRAS" },
      { property: "og:description", content: "Try the complete registration and approval journey with synthetic data." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DemoWorkspace,
});

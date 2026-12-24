import { createFileRoute } from "@tanstack/react-router";
import { AuthForm } from "@/components/auth-form";
export const Route = createFileRoute("/auth")({ head: () => ({ meta: [{ title: "Sign in · SRAS" }, { name: "description", content: "Sign in to your SRAS applicant account." }, { property: "og:title", content: "Sign in · SRAS" }, { property: "og:description", content: "Continue your registration journey." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }), component: AuthForm });

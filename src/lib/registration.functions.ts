import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const transitionApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid(), action: z.enum(["submit", "start_review", "approve", "reject", "return", "pay"]), comment: z.string().trim().max(2000).default("") }))
  .handler(async ({ data, context }) => {
    const result = data.action === "submit"
      ? await context.supabase.rpc("submit_application", { app_id: data.id })
      : data.action === "pay"
        ? await context.supabase.rpc("mock_pay_application", { app_id: data.id })
        : await context.supabase.rpc("review_application", { app_id: data.id, action: data.action, decision_comment: data.comment });
    if (result.error) throw new Error(result.error.message);
    return { success: true };
  });

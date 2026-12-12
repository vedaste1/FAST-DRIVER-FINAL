import { createServerFn } from "@tanstack/react-start";

export const getRecommendation = createServerFn({ method: "POST" })
  .inputValidator((input: { needs: string }) => {
    const needs = String(input?.needs ?? "").trim();
    if (needs.length < 5 || needs.length > 1500) throw new Error("Please describe your trip in 5–1500 characters.");
    return { needs };
  })
  .handler(async ({ data }) => {
    const { recommendService } = await import("./advisor.server");
    return { text: await recommendService(data.needs) };
  });

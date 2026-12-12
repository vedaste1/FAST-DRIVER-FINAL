import { createServerFn } from "@tanstack/react-start";

export const getRecommendation = createServerFn({ method: "POST" })
  .inputValidator((input: { needs: string; catalog?: string }) => {
    const needs = String(input?.needs ?? "").trim();
    if (needs.length < 5 || needs.length > 1500) throw new Error("Please describe your trip in 5–1500 characters.");
    const catalog = String(input?.catalog ?? "").trim().slice(0, 3000);
    return { needs, catalog };
  })
  .handler(async ({ data }) => {
    const { recommendService } = await import("./advisor.server");
    return { text: await recommendService(data.needs, data.catalog) };
  });

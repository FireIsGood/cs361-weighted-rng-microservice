import { serve } from "@hono/node-server";
import { Hono } from "hono";
import * as z from "zod";
import { zValidator } from "@hono/zod-validator";

const app = new Hono();

const CaseSchema = z.object({
  value: z.union([z.string(), z.number(), z.boolean(), z.null()]),
  chance: z.number().gt(0).lte(1.0).optional(),
});
const EventSchema = z.object({
  name: z.string(),
  cases: z.array(CaseSchema),
});
type Event = z.infer<typeof EventSchema>;
type Case = z.infer<typeof CaseSchema>;
type Result = {
  name: string;
  value: string | number | boolean | null;
};

const RngRequestSchema = z.array(EventSchema);
app.post("/rng", zValidator("json", RngRequestSchema), (c) => {
  const events: Event[] = c.req.valid("json");

  const res: Result[] = [];

  for (const event of events) {
    // Obtain fallback
    const fallback = event.cases.find((e) => e.chance === undefined);

    // Non-fallback cases
    const cases: Case[] = event.cases.filter((e) => e.chance).toSorted((a, b) => (a.chance ?? 0) - (b.chance ?? 0));

    // Ensure total chance is not greater than 100%
    const caseChanceTotal = cases.reduce((acc, c) => acc + (c.chance ?? 0), 0);
    if (caseChanceTotal > 1.0) {
      c.status(400);
      return c.json({ error: "An Event has over 1.0 total chance" });
    }

    // Adjust cases to accumulate
    let acc = 0;
    for (let i = 0; i < cases.length; i++) {
      const element = cases[i];
      if (element.chance) {
        element.chance += acc;
        acc = element.chance;
      }
    }

    // Actually calculate weighted cases
    const rng = Math.random();
    const selectedCase = cases.find((c) => rng < (c.chance ?? 0)) ?? fallback;

    if (selectedCase === undefined) {
      res.push({ name: event.name, value: null });
      continue;
    }

    res.push({ name: event.name, value: selectedCase.value });
  }
  return c.json(res);
});

serve(
  {
    fetch: app.fetch,
    port: 4664,
  },
  (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);
  },
);

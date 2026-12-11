import { z } from "zod";

// Fail at startup with a clear message instead of a vague connection error later.
const envSchema = z.object({
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
});

export const env = envSchema.parse(process.env);

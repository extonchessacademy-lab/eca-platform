import { z } from "zod";

/** Public review form. Stored as PENDING; shown only after admin approval. */
export const reviewSubmissionSchema = z.object({
  rating: z.number().int().min(1).max(5),
  name: z.string().trim().min(2).max(60),
  role: z.enum(["Parent", "Student", "Adult learner"]),
  email: z.email().max(120),
  text: z.string().trim().min(20).max(1500),
  consent: z.literal(true),
  website: z.string().max(0).optional(), // honeypot: must stay empty
});

export type ReviewSubmission = z.infer<typeof reviewSubmissionSchema>;

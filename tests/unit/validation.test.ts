import { describe, expect, it } from "vitest";
import { reviewSubmissionSchema } from "@/lib/validation";

const valid = { rating: 5, name: "A Parent", role: "Parent", email: "parent@example.com", text: "Great coaching and my child loves the classes.", consent: true };

describe("review submission", () => {
  it("accepts a valid review", () => {
    expect(reviewSubmissionSchema.safeParse(valid).success).toBe(true);
  });
  it("requires consent", () => {
    expect(reviewSubmissionSchema.safeParse({ ...valid, consent: false }).success).toBe(false);
  });
  it("rejects bots that fill the honeypot", () => {
    expect(reviewSubmissionSchema.safeParse({ ...valid, website: "spam.example" }).success).toBe(false);
  });
  it("rejects out-of-range ratings", () => {
    expect(reviewSubmissionSchema.safeParse({ ...valid, rating: 6 }).success).toBe(false);
  });
});

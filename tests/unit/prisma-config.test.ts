import { describe, expect, it } from "vitest";
import { migrationUrl } from "../../prisma.config";

describe("migration url", () => {
  it("drops Neon's pooler for migrations", () => {
    expect(migrationUrl({ DATABASE_URL: "postgresql://u:p@ep-x-123-pooler.c-1.us-east-1.aws.neon.tech/neondb?sslmode=require" })).toBe(
      "postgresql://u:p@ep-x-123.c-1.us-east-1.aws.neon.tech/neondb?sslmode=require",
    );
  });
  it("prefers DIRECT_URL and leaves other hosts alone", () => {
    expect(migrationUrl({ DIRECT_URL: "postgresql://d", DATABASE_URL: "postgresql://x" })).toBe("postgresql://d");
    expect(migrationUrl({ DATABASE_URL: "postgresql://postgres:pw@localhost:5432/eca" })).toBe("postgresql://postgres:pw@localhost:5432/eca");
  });
});

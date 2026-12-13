import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { PLANS } from "../src/lib/plans";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

const TRACKS = ["beginner", "intermediate", "advanced"] as const;
const LEVELS = ["pawn", "knight", "bishop", "rook", "queen", "king"] as const;
const title = (s: string) => s[0].toUpperCase() + s.slice(1);

async function main() {
  for (const [i, slug] of TRACKS.entries()) {
    const path = await db.learningPath.upsert({ where: { slug }, update: {}, create: { slug, title: title(slug), order: i + 1 } });
    for (const [j, level] of LEVELS.entries()) {
      await db.course.upsert({
        where: { pathId_slug: { pathId: path.id, slug: level } },
        update: {},
        create: { pathId: path.id, slug: level, title: `${title(slug)} · ${title(level)}`, order: j + 1 },
      });
    }
  }
  for (const p of Object.values(PLANS)) {
    await db.plan.upsert({
      where: { code: p.code },
      update: { priceCents: p.priceCents, aiReviewsPerMonth: p.aiReviewsPerMonth },
      create: { code: p.code, name: p.name, interval: p.interval, priceCents: p.priceCents, aiReviewsPerMonth: p.aiReviewsPerMonth },
    });
  }
  console.log("Seeded 3 learning paths, 18 courses, 5 plans");
}

main().finally(() => db.$disconnect());

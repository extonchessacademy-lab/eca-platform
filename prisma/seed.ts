import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { PLANS } from "../src/lib/plans";
import { BADGES } from "../src/lib/badges";
import { DEMO_LESSONS } from "./demo-lessons";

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
  for (const b of BADGES) {
    await db.achievement.upsert({
      where: { code: b.code },
      update: { title: b.title, description: b.description },
      create: { code: b.code, title: b.title, description: b.description, rule: { code: b.code } },
    });
  }
  let lessons = 0;
  for (const demo of DEMO_LESSONS) {
    const course = await db.course.findFirstOrThrow({ where: { slug: demo.level, path: { slug: demo.track } } });
    if (await db.module.findFirst({ where: { courseId: course.id, title: demo.module } })) continue; // already seeded
    if (course.status !== "PUBLISHED") await db.course.update({ where: { id: course.id }, data: { status: "PUBLISHED" } });
    const mod = await db.module.create({ data: { courseId: course.id, title: demo.module, order: 1 } });
    for (const [i, l] of demo.lessons.entries()) {
      const video = l.videoS3Key
        ? await db.video.upsert({ where: { s3Key: l.videoS3Key }, update: {}, create: { s3Key: l.videoS3Key, durationSec: l.durationSec } })
        : null;
      await db.lesson.create({
        data: {
          moduleId: mod.id,
          title: l.title,
          order: i + 1,
          type: video ? "MIXED" : "INTERACTIVE",
          status: "PUBLISHED",
          videoId: video?.id,
          steps: { create: l.steps.map((s, j) => ({ ...s, order: j + 1 })) },
        },
      });
      lessons++;
    }
  }
  console.log(`Seeded 3 learning paths, 18 courses, 5 plans, ${BADGES.length} badges, ${lessons} new demo lessons`);
}

main().finally(() => db.$disconnect());

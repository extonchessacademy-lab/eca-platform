/**
 * Creates/updates ECA products and prices in Stripe (test mode by default) and saves
 * stripePriceId on Plan rows when DATABASE_URL is set. Safe to re-run.
 *   npx tsx scripts/stripe-sync.ts
 */
import "dotenv/config";
import Stripe from "stripe";
import { PLANS } from "../src/lib/plans";
import { lookupKeyFor, recurringFor } from "../src/lib/billing";

const key = process.env.STRIPE_SECRET_KEY;
if (!key) throw new Error("STRIPE_SECRET_KEY is not set");
if (!key.startsWith("sk_test_") && process.argv[2] !== "--live") throw new Error("Refusing a non-test key without --live");
// Fetch client honours HTTPS_PROXY when run with NODE_USE_ENV_PROXY=1.
const stripe = new Stripe(key, { httpClient: Stripe.createFetchHttpClient() });

async function main() {
  const ids: Record<string, string> = {};
  for (const plan of Object.values(PLANS)) {
    const productId = `eca_${plan.code}`;
    const product = await stripe.products.retrieve(productId).catch(() => null)
      ?? await stripe.products.create({ id: productId, name: `ECA ${plan.name}`, metadata: { planCode: plan.code } });
    if (product.name !== `ECA ${plan.name}`) await stripe.products.update(productId, { name: `ECA ${plan.name}` });

    const lookup = lookupKeyFor(plan.code);
    const recurring = recurringFor(plan);
    const [current] = (await stripe.prices.list({ lookup_keys: [lookup], active: true, limit: 1 })).data;
    const matches = current && current.unit_amount === plan.priceCents && current.product === productId
      && (current.recurring?.interval ?? null) === (recurring?.interval ?? null)
      && (current.recurring?.interval_count ?? null) === (recurring?.interval_count ?? null);
    const price = matches ? current : await stripe.prices.create({
      product: productId, currency: "usd", unit_amount: plan.priceCents, lookup_key: lookup, transfer_lookup_key: true,
      ...(recurring ? { recurring } : {}), metadata: { planCode: plan.code },
    });
    ids[plan.code] = price.id;
    console.log(`${plan.code}: ${price.id} ${matches ? "(unchanged)" : "(created)"}`);
  }

  if (process.env.DATABASE_URL) {
    const { PrismaClient } = await import("../src/generated/prisma/client");
    const { PrismaPg } = await import("@prisma/adapter-pg");
    const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
    for (const [code, id] of Object.entries(ids)) await db.plan.update({ where: { code }, data: { stripePriceId: id } });
    await db.$disconnect();
    console.log("Saved price ids on Plan rows");
  }
}

main().catch((e) => { console.error(e); process.exit(1); });

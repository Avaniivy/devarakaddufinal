import { Router, type IRouter } from "express";
import { eq, ilike, or, sql } from "drizzle-orm";
import { db, grovesTable } from "@workspace/db";
import {
  ListGrovesQueryParams,
  CreateGroveBody,
  GetGroveParams,
  GetGroveResponse,
  UpdateGroveParams,
  UpdateGroveBody,
  DeleteGroveParams,
  ListGrovesResponse,
  UpdateGroveResponse,
  GetGrovesSummaryResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/groves/summary", async (_req, res): Promise<void> => {
  const [total, byType, byState, byStatus] = await Promise.all([
    db.select({ count: sql<number>`count(*)::int` }).from(grovesTable),
    db
      .select({ groveType: grovesTable.groveType, count: sql<number>`count(*)::int` })
      .from(grovesTable)
      .groupBy(grovesTable.groveType),
    db
      .select({ state: grovesTable.state, count: sql<number>`count(*)::int` })
      .from(grovesTable)
      .groupBy(grovesTable.state),
    db
      .select({ conservationStatus: grovesTable.conservationStatus, count: sql<number>`count(*)::int` })
      .from(grovesTable)
      .groupBy(grovesTable.conservationStatus),
  ]);
  res.json(
    GetGrovesSummaryResponse.parse({
      total: total[0]?.count ?? 0,
      byType,
      byState,
      byStatus,
    }),
  );
});

router.get("/groves", async (req, res): Promise<void> => {
  const params = ListGrovesQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const { search, groveType, state } = params.data;
  let query = db.select().from(grovesTable).$dynamic();
  const conditions = [];
  if (search) {
    conditions.push(
      or(
        ilike(grovesTable.name, `%${search}%`),
        ilike(grovesTable.district, `%${search}%`),
        ilike(grovesTable.deity ?? sql`''`, `%${search}%`),
      ),
    );
  }
  if (groveType) {
    conditions.push(eq(grovesTable.groveType, groveType));
  }
  if (state) {
    conditions.push(eq(grovesTable.state, state));
  }
  if (conditions.length > 0) {
    query = query.where(or(...conditions));
  }
  const groves = await query.orderBy(grovesTable.createdAt);
  res.json(ListGrovesResponse.parse(groves));
});

router.post("/groves", async (req, res): Promise<void> => {
  const parsed = CreateGroveBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [grove] = await db.insert(grovesTable).values(parsed.data).returning();
  res.status(201).json(GetGroveResponse.parse(grove));
});

router.get("/groves/:id", async (req, res): Promise<void> => {
  const params = GetGroveParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [grove] = await db.select().from(grovesTable).where(eq(grovesTable.id, params.data.id));
  if (!grove) {
    res.status(404).json({ error: "Grove not found" });
    return;
  }
  res.json(GetGroveResponse.parse(grove));
});

router.patch("/groves/:id", async (req, res): Promise<void> => {
  const params = UpdateGroveParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateGroveBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [grove] = await db
    .update(grovesTable)
    .set(parsed.data)
    .where(eq(grovesTable.id, params.data.id))
    .returning();
  if (!grove) {
    res.status(404).json({ error: "Grove not found" });
    return;
  }
  res.json(UpdateGroveResponse.parse(grove));
});

router.delete("/groves/:id", async (req, res): Promise<void> => {
  const params = DeleteGroveParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [grove] = await db.delete(grovesTable).where(eq(grovesTable.id, params.data.id)).returning();
  if (!grove) {
    res.status(404).json({ error: "Grove not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;

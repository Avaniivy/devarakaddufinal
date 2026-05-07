import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, legendsTable } from "@workspace/db";
import {
  ListLegendsQueryParams,
  CreateLegendBody,
  ListGroveLegendsParams,
  ListGroveLegendsResponse,
  ListLegendsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/groves/:groveId/legends", async (req, res): Promise<void> => {
  const params = ListGroveLegendsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const legends = await db
    .select()
    .from(legendsTable)
    .where(eq(legendsTable.groveId, params.data.groveId))
    .orderBy(legendsTable.createdAt);
  res.json(ListGroveLegendsResponse.parse(legends));
});

router.get("/legends", async (req, res): Promise<void> => {
  const params = ListLegendsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  let query = db.select().from(legendsTable).$dynamic();
  if (params.data.legendType) {
    query = query.where(eq(legendsTable.legendType, params.data.legendType));
  }
  const legends = await query.orderBy(legendsTable.createdAt);
  res.json(ListLegendsResponse.parse(legends));
});

router.post("/legends", async (req, res): Promise<void> => {
  const parsed = CreateLegendBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [legend] = await db.insert(legendsTable).values(parsed.data).returning();
  res.status(201).json(legend);
});

export default router;

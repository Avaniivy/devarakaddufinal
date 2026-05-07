import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, alertsTable } from "@workspace/db";
import {
  ListAlertsQueryParams,
  CreateAlertBody,
  GetAlertParams,
  GetAlertResponse,
  UpdateAlertParams,
  UpdateAlertBody,
  ListGroveAlertsParams,
  ListGroveAlertsResponse,
  ListAlertsResponse,
  GetAlertStatsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/alerts/stats", async (_req, res): Promise<void> => {
  const [total, byStatus, byType] = await Promise.all([
    db.select({ count: sql<number>`count(*)::int` }).from(alertsTable),
    db
      .select({ status: alertsTable.status, count: sql<number>`count(*)::int` })
      .from(alertsTable)
      .groupBy(alertsTable.status),
    db
      .select({ alertType: alertsTable.alertType, count: sql<number>`count(*)::int` })
      .from(alertsTable)
      .groupBy(alertsTable.alertType),
  ]);

  const statusMap = Object.fromEntries(byStatus.map((s) => [s.status, s.count]));
  res.json(
    GetAlertStatsResponse.parse({
      total: total[0]?.count ?? 0,
      reported: statusMap["reported"] ?? 0,
      investigating: statusMap["investigating"] ?? 0,
      resolved: statusMap["resolved"] ?? 0,
      byType,
    }),
  );
});

router.get("/groves/:groveId/alerts", async (req, res): Promise<void> => {
  const params = ListGroveAlertsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const alerts = await db
    .select()
    .from(alertsTable)
    .where(eq(alertsTable.groveId, params.data.groveId))
    .orderBy(alertsTable.createdAt);
  res.json(ListGroveAlertsResponse.parse(alerts));
});

router.get("/alerts", async (req, res): Promise<void> => {
  const params = ListAlertsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  let query = db.select().from(alertsTable).$dynamic();
  const conditions = [];
  if (params.data.status) {
    conditions.push(eq(alertsTable.status, params.data.status));
  }
  if (params.data.alertType) {
    conditions.push(eq(alertsTable.alertType, params.data.alertType));
  }
  if (conditions.length > 0) {
    const { and } = await import("drizzle-orm");
    query = query.where(and(...conditions));
  }
  const alerts = await query.orderBy(alertsTable.createdAt);
  res.json(ListAlertsResponse.parse(alerts));
});

router.post("/alerts", async (req, res): Promise<void> => {
  const parsed = CreateAlertBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [alert] = await db
    .insert(alertsTable)
    .values({ ...parsed.data, status: "reported" })
    .returning();
  res.status(201).json(GetAlertResponse.parse(alert));
});

router.get("/alerts/:id", async (req, res): Promise<void> => {
  const params = GetAlertParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [alert] = await db.select().from(alertsTable).where(eq(alertsTable.id, params.data.id));
  if (!alert) {
    res.status(404).json({ error: "Alert not found" });
    return;
  }
  res.json(GetAlertResponse.parse(alert));
});

router.patch("/alerts/:id", async (req, res): Promise<void> => {
  const params = UpdateAlertParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateAlertBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [alert] = await db
    .update(alertsTable)
    .set(parsed.data)
    .where(eq(alertsTable.id, params.data.id))
    .returning();
  if (!alert) {
    res.status(404).json({ error: "Alert not found" });
    return;
  }
  res.json(GetAlertResponse.parse(alert));
});

export default router;

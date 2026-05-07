import { Router, type IRouter } from "express";
import { eq, ilike, or } from "drizzle-orm";
import { db, speciesTable } from "@workspace/db";
import {
  ListSpeciesQueryParams,
  CreateSpeciesBody,
  GetSpeciesParams,
  GetSpeciesResponse,
  ListGroveSpeciesParams,
  ListGroveSpeciesResponse,
  ListSpeciesResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/groves/:groveId/species", async (req, res): Promise<void> => {
  const params = ListGroveSpeciesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const species = await db
    .select()
    .from(speciesTable)
    .where(eq(speciesTable.groveId, params.data.groveId));
  res.json(ListGroveSpeciesResponse.parse(species));
});

router.get("/species", async (req, res): Promise<void> => {
  const params = ListSpeciesQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const { search, conservationStatus } = params.data;
  let query = db.select().from(speciesTable).$dynamic();
  const conditions = [];
  if (search) {
    conditions.push(
      or(
        ilike(speciesTable.commonName, `%${search}%`),
        ilike(speciesTable.scientificName, `%${search}%`),
      ),
    );
  }
  if (conservationStatus) {
    conditions.push(eq(speciesTable.conservationStatus, conservationStatus));
  }
  if (conditions.length > 0) {
    query = query.where(or(...conditions));
  }
  const species = await query.orderBy(speciesTable.createdAt);
  res.json(ListSpeciesResponse.parse(species));
});

router.post("/species", async (req, res): Promise<void> => {
  const parsed = CreateSpeciesBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [species] = await db.insert(speciesTable).values(parsed.data).returning();
  res.status(201).json(GetSpeciesResponse.parse(species));
});

router.get("/species/:id", async (req, res): Promise<void> => {
  const params = GetSpeciesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [species] = await db.select().from(speciesTable).where(eq(speciesTable.id, params.data.id));
  if (!species) {
    res.status(404).json({ error: "Species not found" });
    return;
  }
  res.json(GetSpeciesResponse.parse(species));
});

export default router;

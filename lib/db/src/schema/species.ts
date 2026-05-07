import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const speciesTable = pgTable("species", {
  id: serial("id").primaryKey(),
  groveId: integer("grove_id"),
  commonName: text("common_name").notNull(),
  scientificName: text("scientific_name").notNull(),
  conservationStatus: text("conservation_status").notNull(),
  description: text("description").notNull(),
  medicinalUses: text("medicinal_uses"),
  culturalSignificance: text("cultural_significance"),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertSpeciesSchema = createInsertSchema(speciesTable).omit({ id: true, createdAt: true });
export type InsertSpecies = z.infer<typeof insertSpeciesSchema>;
export type Species = typeof speciesTable.$inferSelect;

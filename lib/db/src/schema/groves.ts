import { pgTable, text, serial, timestamp, doublePrecision } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const grovesTable = pgTable("groves", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  groveType: text("grove_type").notNull(),
  state: text("state").notNull(),
  district: text("district").notNull(),
  deity: text("deity"),
  description: text("description").notNull(),
  area: text("area"),
  conservationStatus: text("conservation_status").notNull(),
  latitude: doublePrecision("latitude"),
  longitude: doublePrecision("longitude"),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertGroveSchema = createInsertSchema(grovesTable).omit({ id: true, createdAt: true });
export type InsertGrove = z.infer<typeof insertGroveSchema>;
export type Grove = typeof grovesTable.$inferSelect;

import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const legendsTable = pgTable("legends", {
  id: serial("id").primaryKey(),
  groveId: integer("grove_id").notNull(),
  title: text("title").notNull(),
  legendType: text("legend_type").notNull(),
  content: text("content").notNull(),
  deity: text("deity"),
  source: text("source"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertLegendSchema = createInsertSchema(legendsTable).omit({ id: true, createdAt: true });
export type InsertLegend = z.infer<typeof insertLegendSchema>;
export type Legend = typeof legendsTable.$inferSelect;

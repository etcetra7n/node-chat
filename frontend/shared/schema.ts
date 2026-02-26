import { pgTable, text, serial, integer, primaryKey, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "./models/auth";
import { relations } from "drizzle-orm";

export * from "./models/auth";

export const interests = pgTable("interests", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  description: text("description"),
  category: text("category"), // e.g., "Technology", "Art", "Sports"
});

export const userInterests = pgTable("user_interests", {
  userId: text("user_id").notNull().references(() => users.id),
  interestId: integer("interest_id").notNull().references(() => interests.id),
}, (t) => ({
  pk: primaryKey({ columns: [t.userId, t.interestId] }),
}));

// Relations
export const interestsRelations = relations(interests, ({ many }) => ({
  users: many(userInterests),
}));

export const userInterestsRelations = relations(userInterests, ({ one }) => ({
  user: one(users, {
    fields: [userInterests.userId],
    references: [users.id],
  }),
  interest: one(interests, {
    fields: [userInterests.interestId],
    references: [interests.id],
  }),
}));

export const usersRelations = relations(users, ({ many }) => ({
  interests: many(userInterests),
}));

export const insertInterestSchema = createInsertSchema(interests).omit({ id: true });
export const insertUserInterestSchema = createInsertSchema(userInterests);

export type Interest = typeof interests.$inferSelect;
export type InsertInterest = z.infer<typeof insertInterestSchema>;
export type UserInterest = typeof userInterests.$inferSelect;

export type CreateInterestRequest = InsertInterest;

// Graph Types
export interface Node {
  id: string | number;
  name: string;
  val?: number; // Size/Importance
  group?: number; // Color grouping
  img?: string; // Profile image for users
}

export interface Link {
  source: string | number;
  target: string | number;
  value?: number; // Strength of connection
}

export interface GraphData {
  nodes: Node[];
  links: Link[];
}

import { db } from "./db";
import { eq, sql } from "drizzle-orm";
import { 
  users, interests, userInterests, 
  type Interest, type InsertInterest, 
  type UserInterest,
  type CreateInterestRequest
} from "@shared/schema";

// We extend the auth storage, but keep the core user logic there if needed.
// However, since we defined `users` in shared/models/auth.ts and re-exported in schema,
// we can use standard drizzle queries here.

export interface IStorage {
  // Interest CRUD
  getInterests(search?: string): Promise<Interest[]>;
  getInterest(id: number): Promise<Interest | undefined>;
  getInterestByName(name: string): Promise<Interest | undefined>;
  createInterest(interest: InsertInterest): Promise<Interest>;
  
  // User Interests
  getUserInterests(userId: string): Promise<Interest[]>;
  addUserInterest(userId: string, interestId: number): Promise<void>;
  removeUserInterest(userId: string, interestId: number): Promise<void>;
  
  // Graph Data
  getPeopleGraphData(): Promise<{ nodes: any[], links: any[] }>;
  getInterestGraphData(): Promise<{ nodes: any[], links: any[] }>;
}

export class DatabaseStorage implements IStorage {
  async getInterests(search?: string): Promise<Interest[]> {
    if (search) {
      return await db.select().from(interests)
        .where(sql`LOWER(${interests.name}) LIKE ${`%${search.toLowerCase()}%`}`);
    }
    return await db.select().from(interests);
  }

  async getInterest(id: number): Promise<Interest | undefined> {
    const [interest] = await db.select().from(interests).where(eq(interests.id, id));
    return interest;
  }

  async getInterestByName(name: string): Promise<Interest | undefined> {
    const [interest] = await db.select().from(interests).where(eq(interests.name, name));
    return interest;
  }

  async createInterest(insertInterest: InsertInterest): Promise<Interest> {
    const [interest] = await db.insert(interests).values(insertInterest).returning();
    return interest;
  }

  async getUserInterests(userId: string): Promise<Interest[]> {
    const result = await db.select({
      id: interests.id,
      name: interests.name,
      description: interests.description,
      category: interests.category
    })
    .from(userInterests)
    .innerJoin(interests, eq(userInterests.interestId, interests.id))
    .where(eq(userInterests.userId, userId));
    
    return result;
  }

  async addUserInterest(userId: string, interestId: number): Promise<void> {
    await db.insert(userInterests)
      .values({ userId, interestId })
      .onConflictDoNothing();
  }

  async removeUserInterest(userId: string, interestId: number): Promise<void> {
    await db.delete(userInterests)
      .where(sql`${userInterests.userId} = ${userId} AND ${userInterests.interestId} = ${interestId}`);
  }

  // --- Graph Queries ---

  async getPeopleGraphData() {
    // Nodes: All users who have at least one interest
    // Links: Users sharing an interest. Weight = count of shared interests.
    
    // 1. Get Users (Nodes)
    const allUsers = await db.select({
      id: users.id,
      username: users.username,
      firstName: users.firstName,
      lastName: users.lastName,
      profileImageUrl: users.profileImageUrl
    }).from(users);

    // 2. Calculate Links (Shared Interests)
    // Self-join user_interests table to find pairs of users on the same interest
    const shared = await db.execute(sql`
      SELECT 
        ui1.user_id as source, 
        ui2.user_id as target, 
        COUNT(*) as weight
      FROM user_interests ui1
      JOIN user_interests ui2 ON ui1.interest_id = ui2.interest_id
      WHERE ui1.user_id < ui2.user_id -- Avoid duplicates and self-loops
      GROUP BY ui1.user_id, ui2.user_id
      HAVING COUNT(*) > 0
    `);

    const nodes = allUsers.map(u => ({
      id: u.id,
      name: u.firstName ? `${u.firstName} ${u.lastName || ''}` : (u.username || 'Anonymous'),
      img: u.profileImageUrl,
      group: 1
    }));

    const links = shared.rows.map((row: any) => ({
      source: row.source,
      target: row.target,
      value: Number(row.weight)
    }));

    return { nodes, links };
  }

  async getInterestGraphData() {
    // Nodes: All interests
    // Links: Two interests are linked if a user has BOTH. Weight = count of users having both.

    const allInterests = await db.select().from(interests);
    
    // Self-join user_interests on user_id to find pairs of interests held by same user
    const cooccurrence = await db.execute(sql`
      SELECT 
        ui1.interest_id as source, 
        ui2.interest_id as target, 
        COUNT(*) as weight
      FROM user_interests ui1
      JOIN user_interests ui2 ON ui1.user_id = ui2.user_id
      WHERE ui1.interest_id < ui2.interest_id
      GROUP BY ui1.interest_id, ui2.interest_id
      HAVING COUNT(*) > 0
    `);

    const nodes = allInterests.map(i => ({
      id: i.id,
      name: i.name,
      group: 2
    }));

    const links = cooccurrence.rows.map((row: any) => ({
      source: row.source,
      target: row.target,
      value: Number(row.weight)
    }));

    return { nodes, links };
  }
}

export const storage = new DatabaseStorage();

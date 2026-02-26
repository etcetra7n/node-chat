import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Auth
  await setupAuth(app);
  registerAuthRoutes(app);

  // --- Interests API ---

  app.get(api.interests.list.path, async (req, res) => {
    const search = req.query.search as string | undefined;
    const results = await storage.getInterests(search);
    res.json(results);
  });

  app.post(api.interests.create.path, isAuthenticated, async (req, res) => {
    try {
      const input = api.interests.create.input.parse(req.body);
      
      // Check if exists first
      const existing = await storage.getInterestByName(input.name);
      if (existing) {
        return res.status(200).json(existing); // Return existing if duplicate
      }

      const interest = await storage.createInterest(input);
      res.status(201).json(interest);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  // --- User Interests API ---

  app.get(api.userInterests.list.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const interests = await storage.getUserInterests(userId);
    res.json(interests);
  });

  app.post(api.userInterests.add.path, isAuthenticated, async (req: any, res) => {
    try {
      const { interestId } = req.body;
      if (!interestId) return res.status(400).json({ message: "Interest ID required" });

      const userId = req.user.claims.sub;
      await storage.addUserInterest(userId, interestId);
      res.status(201).json({ success: true });
    } catch (err) {
      res.status(500).json({ message: "Failed to add interest" });
    }
  });

  app.delete(api.userInterests.remove.path, isAuthenticated, async (req: any, res) => {
    try {
      const interestId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      await storage.removeUserInterest(userId, interestId);
      res.status(204).end();
    } catch (err) {
      res.status(500).json({ message: "Failed to remove interest" });
    }
  });

  // --- Graph Data API ---

  app.get(api.graphs.people.path, isAuthenticated, async (req, res) => {
    const data = await storage.getPeopleGraphData();
    res.json(data);
  });

  app.get(api.graphs.interests.path, isAuthenticated, async (req, res) => {
    const data = await storage.getInterestGraphData();
    res.json(data);
  });

  // Seed Data (Optional, could be moved to separate script)
  // We'll add some initial interests if none exist
  const existingInterests = await storage.getInterests();
  if (existingInterests.length === 0) {
    const seedInterests = [
      { name: "Coding", category: "Technology" },
      { name: "Music", category: "Art" },
      { name: "Hiking", category: "Sports" },
      { name: "Gaming", category: "Technology" },
      { name: "Cooking", category: "Lifestyle" },
      { name: "Reading", category: "Lifestyle" },
      { name: "Travel", category: "Lifestyle" },
      { name: "Movies", category: "Art" },
    ];
    for (const i of seedInterests) {
      await storage.createInterest(i);
    }
    console.log("Seeded initial interests");
  }

  return httpServer;
}

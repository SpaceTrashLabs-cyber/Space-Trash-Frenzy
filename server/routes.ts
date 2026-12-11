import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertLeaderboardSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/leaderboard", async (req, res) => {
    try {
      const entry = insertLeaderboardSchema.parse(req.body);
      const result = await storage.addScore(entry);
      res.json(result);
    } catch (error) {
      console.error("Leaderboard submit error:", error);
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  app.get("/api/leaderboard", async (req, res) => {
    try {
      const requestedLimit = parseInt(req.query.limit as string) || 50;
      const limit = Math.min(Math.max(1, requestedLimit), 50);
      const topScores = await storage.getTopScores(limit);
      res.json(topScores);
    } catch (error) {
      console.error("Leaderboard fetch error:", error);
      res.status(500).json({ error: "Failed to fetch leaderboard" });
    }
  });

  app.get("/api/leaderboard/personal-best/:playerName", async (req, res) => {
    try {
      const playerName = req.params.playerName;
      const personalBest = await storage.getPlayerBest(playerName);
      res.json(personalBest);
    } catch (error) {
      console.error("Personal best fetch error:", error);
      res.status(500).json({ error: "Failed to fetch personal best" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}

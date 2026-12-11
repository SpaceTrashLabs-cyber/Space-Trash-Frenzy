import { db } from "./db";
import { leaderboard, type Leaderboard, type InsertLeaderboard } from "@shared/schema";
import { desc, sql, eq } from "drizzle-orm";

const MAX_LEADERBOARD_SIZE = 50;

export interface ScoreSubmitResult {
  entry: Leaderboard;
  rank: number;
  isTop50: boolean;
  totalScores: number;
}

export interface PersonalBest {
  score: number;
  rank: number;
}

export interface IStorage {
  addScore(entry: InsertLeaderboard): Promise<ScoreSubmitResult>;
  getTopScores(limit: number): Promise<Leaderboard[]>;
  getPlayerBest(playerName: string): Promise<PersonalBest | null>;
  getRankForScore(score: number): Promise<number>;
  getTotalScores(): Promise<number>;
}

export class DatabaseStorage implements IStorage {
  async addScore(entry: InsertLeaderboard): Promise<ScoreSubmitResult> {
    const [newEntry] = await db.insert(leaderboard).values({
      playerName: entry.playerName,
      score: entry.score,
      wave: entry.wave,
    }).returning();

    const rank = await this.getRankForScore(newEntry.score);
    const totalScores = await this.getTotalScores();
    const isTop50 = rank <= MAX_LEADERBOARD_SIZE;

    return {
      entry: newEntry,
      rank,
      isTop50,
      totalScores,
    };
  }

  async getTopScores(limit: number): Promise<Leaderboard[]> {
    const effectiveLimit = Math.min(limit, MAX_LEADERBOARD_SIZE);
    return db.select()
      .from(leaderboard)
      .orderBy(desc(leaderboard.score))
      .limit(effectiveLimit);
  }

  async getPlayerBest(playerName: string): Promise<PersonalBest | null> {
    const [best] = await db.select()
      .from(leaderboard)
      .where(eq(leaderboard.playerName, playerName))
      .orderBy(desc(leaderboard.score))
      .limit(1);

    if (!best) return null;

    const rank = await this.getRankForScore(best.score);
    return { score: best.score, rank };
  }

  async getRankForScore(score: number): Promise<number> {
    const [result] = await db.select({
      count: sql<number>`COUNT(*)::int`
    })
      .from(leaderboard)
      .where(sql`${leaderboard.score} > ${score}`);

    return (result?.count ?? 0) + 1;
  }

  async getTotalScores(): Promise<number> {
    const [result] = await db.select({
      count: sql<number>`COUNT(*)::int`
    }).from(leaderboard);

    return result?.count ?? 0;
  }
}

export const storage = new DatabaseStorage();

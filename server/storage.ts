import dotenv from "dotenv";
dotenv.config();
import { drizzle } from "drizzle-orm/neon-serverless";
import { neon } from "@neondatabase/serverless";
import { eq, desc, and, or, sql } from "drizzle-orm";
import {
  type User,
  type InsertUser,
  type Post,
  type InsertPost,
  type Comment,
  type InsertComment,
  type Message,
  type InsertMessage,
  type Transaction,
  users,
  posts,
  comments,
  likes,
  follows,
  messages,
  transactions
} from "@shared/schema";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required");
}

const sql_client = neon(process.env.DATABASE_URL,
{ connectionTimeoutMillis: 30000 });
const db = drizzle(sql_client);

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByWallet(walletAddress: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User>;
  upgradeVerified(userId: string, level: "Blue" | "Gold", amount: number, token: "USDCe" | "Somnia"): Promise<Transaction>;

  // Posts
  getPosts(limit?: number, offset?: number): Promise<Post[]>;
  getPostsByUserId(userId: string, limit?: number): Promise<Post[]>;
  createPost(post: InsertPost): Promise<Post>;
  likePost(postId: string, userId: string): Promise<void>;
  unlikePost(postId: string, userId: string): Promise<void>;

  // Comments
  getCommentsByPostId(postId: string): Promise<Comment[]>;
  createComment(comment: InsertComment): Promise<Comment>;

  // Messages
  getMessages(userId: string, otherUserId: string): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;

  // Transactions
  getUserTransactions(userId: string): Promise<Transaction[]>;
  createTransaction(transaction: Omit<Transaction, 'id' | 'createdAt'>): Promise<Transaction>;

  // Follows
  followUser(followerId: string, followingId: string): Promise<void>;
  unfollowUser(followerId: string, followingId: string): Promise<void>;

  // Trending/Explore
  getTrendingPosts(): Promise<Post[]>;
  getRecommendedUsers(userId: string): Promise<User[]>;
}

export class DatabaseStorage implements IStorage {
  // --- Users ---
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByWallet(walletAddress: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.walletAddress, walletAddress)).limit(1);
    return result[0];
  }

  async createUser(user: InsertUser): Promise<User> {
    const result = await db.insert(users).values(user).returning();
    return result[0];
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User> {
    const result = await db.update(users).set({ ...updates, updatedAt: new Date() }).where(eq(users.id, id)).returning();
    return result[0];
  }

  // --- Upgrade Verified ---
  async upgradeVerified(userId: string, level: "Blue" | "Gold", amount: number, token: "USDCe" | "Somnia"): Promise<Transaction> {
    // Update verified level
    await db.update(users).set({ verifiedLevel: level, updatedAt: new Date() }).where(eq(users.id, userId));

    // Simpan transaksi
    const transaction = await db.insert(transactions).values({
      userId,
      type: "VerifiedUpgrade",
      amount,
      currency: token,
      note: `${level} verified upgrade`
    }).returning();

    return transaction[0];
  }

  // --- Posts ---
  async getPosts(limit = 20, offset = 0): Promise<Post[]> {
    return await db.select().from(posts).orderBy(desc(posts.createdAt)).limit(limit).offset(offset);
  }

  async getPostsByUserId(userId: string, limit = 20): Promise<Post[]> {
    return await db.select().from(posts).where(eq(posts.authorId, userId)).orderBy(desc(posts.createdAt)).limit(limit);
  }

  async createPost(post: InsertPost): Promise<Post> {
    const result = await db.insert(posts).values(post).returning();
    return result[0];
  }

  async likePost(postId: string, userId: string): Promise<void> {
    await db.insert(likes).values({ postId, userId });
    await db.update(posts).set({ likesCount: sql`${posts.likesCount} + 1` }).where(eq(posts.id, postId));
  }

  async unlikePost(postId: string, userId: string): Promise<void> {
    await db.delete(likes).where(and(eq(likes.postId, postId), eq(likes.userId, userId)));
    await db.update(posts).set({ likesCount: sql`${posts.likesCount} - 1` }).where(eq(posts.id, postId));
  }

  // --- Comments ---
  async getCommentsByPostId(postId: string): Promise<Comment[]> {
    return await db.select().from(comments).where(eq(comments.postId, postId)).orderBy(desc(comments.createdAt));
  }

  async createComment(comment: InsertComment): Promise<Comment> {
    const result = await db.insert(comments).values(comment).returning();
    await db.update(posts).set({ commentsCount: sql`${posts.commentsCount} + 1` }).where(eq(posts.id, comment.postId));
    return result[0];
  }

  // --- Messages ---
  async getMessages(userId: string, otherUserId: string): Promise<Message[]> {
    return await db.select()
      .from(messages)
      .where(
        or(
          and(eq(messages.senderId, userId), eq(messages.receiverId, otherUserId)),
          and(eq(messages.senderId, otherUserId), eq(messages.receiverId, userId))
        )
      )
      .orderBy(desc(messages.createdAt));
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const result = await db.insert(messages).values(message).returning();
    return result[0];
  }

  // --- Transactions ---
  async getUserTransactions(userId: string): Promise<Transaction[]> {
    return await db.select().from(transactions).where(eq(transactions.userId, userId)).orderBy(desc(transactions.createdAt));
  }

  async createTransaction(transaction: Omit<Transaction, 'id' | 'createdAt'>): Promise<Transaction> {
    const result = await db.insert(transactions).values(transaction).returning();
    return result[0];
  }

  // --- Follows ---
  async followUser(followerId: string, followingId: string): Promise<void> {
    await db.insert(follows).values({ followerId, followingId });
    await db.update(users).set({ followersCount: sql`${users.followersCount} + 1` }).where(eq(users.id, followingId));
    await db.update(users).set({ followingCount: sql`${users.followingCount} + 1` }).where(eq(users.id, followerId));
  }

  async unfollowUser(followerId: string, followingId: string): Promise<void> {
    await db.delete(follows).where(and(eq(follows.followerId, followerId), eq(follows.followingId, followingId)));
    await db.update(users).set({ followersCount: sql`${users.followersCount} - 1` }).where(eq(users.id, followingId));
    await db.update(users).set({ followingCount: sql`${users.followingCount} - 1` }).where(eq(users.id, followerId));
  }

  // --- Trending/Explore ---
  async getTrendingPosts(): Promise<Post[]> {
    return await db.select()
      .from(posts)
      .orderBy(desc(sql`${posts.likesCount} + ${posts.commentsCount} + ${posts.repostsCount}`))
      .limit(20);
  }

  async getRecommendedUsers(userId: string): Promise<User[]> {
    return await db.select()
      .from(users)
      .where(sql`${users.id} != ${userId}`)
      .orderBy(desc(users.followersCount))
      .limit(10);
  }
}

export const storage = new DatabaseStorage();

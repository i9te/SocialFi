import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertPostSchema, insertCommentSchema, insertMessageSchema, insertUserSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  
  // --- WebSocket server for real-time chat ---
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  const clients = new Map<string, WebSocket>();
  
  wss.on('connection', (ws, request) => {
    const userId = request.url?.split('?userId=')[1];
    if (userId) {
      clients.set(userId, ws);
    }
    
    ws.on('message', async (data) => {
      try {
        const message = JSON.parse(data.toString());
        
        if (message.type === 'chat_message') {
          const savedMessage = await storage.createMessage({
            senderId: message.senderId,
            receiverId: message.receiverId,
            content: message.content,
            messageType: 'text'
          });
          
          // Send to recipient if online
          const recipientWs = clients.get(message.receiverId);
          if (recipientWs && recipientWs.readyState === WebSocket.OPEN) {
            recipientWs.send(JSON.stringify({
              type: 'new_message',
              message: savedMessage
            }));
          }
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });
    
    ws.on('close', () => {
      if (userId) {
        clients.delete(userId);
      }
    });
  });

  // --- Auth routes ---
  app.post('/api/auth/register', async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const user = await storage.createUser(userData);
      res.json({ user: { ...user, password: undefined } });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // --- Posts routes ---
  app.get('/api/posts', async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;
      const posts = await storage.getPosts(limit, offset);
      res.json(posts);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post('/api/posts', async (req, res) => {
    try {
      const postData = insertPostSchema.parse(req.body);
      const post = await storage.createPost(postData);
      res.json(post);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post('/api/posts/:id/like', async (req, res) => {
    try {
      const { id } = req.params;
      const { userId } = req.body;
      await storage.likePost(id, userId);
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete('/api/posts/:id/like', async (req, res) => {
    try {
      const { id } = req.params;
      const { userId } = req.body;
      await storage.unlikePost(id, userId);
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // --- Comments routes ---
  app.get('/api/posts/:id/comments', async (req, res) => {
    try {
      const { id } = req.params;
      const comments = await storage.getCommentsByPostId(id);
      res.json(comments);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post('/api/posts/:id/comments', async (req, res) => {
    try {
      const { id } = req.params;
      const commentData = insertCommentSchema.parse({ ...req.body, postId: id });
      const comment = await storage.createComment(commentData);
      res.json(comment);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // --- Messages routes ---
  app.get('/api/messages/:otherUserId', async (req, res) => {
    try {
      const { otherUserId } = req.params;
      const userId = req.query.userId as string;
      
      if (!userId) {
        return res.status(400).json({ message: 'User ID required' });
      }
      
      const messages = await storage.getMessages(userId, otherUserId);
      res.json(messages);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // --- Quest routes ---
  app.get('/api/quests', async (req, res) => {
    try {
      const quests = await storage.getActiveQuests();
      res.json(quests);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get('/api/users/:id/quests', async (req, res) => {
    try {
      const { id } = req.params;
      const userQuests = await storage.getUserQuests(id);
      res.json(userQuests);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // --- Transactions routes ---
  app.get('/api/users/:id/transactions', async (req, res) => {
    try {
      const { id } = req.params;
      const transactions = await storage.getUserTransactions(id);
      res.json(transactions);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // --- Trending/Explore routes ---
  app.get('/api/posts/trending', async (req, res) => {
    try {
      const posts = await storage.getTrendingPosts();
      res.json(posts);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get('/api/users/recommended', async (req, res) => {
    try {
      const userId = req.query.userId as string;
      if (!userId) {
        return res.status(400).json({ message: 'User ID required' });
      }
      
      const users = await storage.getRecommendedUsers(userId);
      res.json(users);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // --- Follow routes ---
  app.post('/api/users/:id/follow', async (req, res) => {
    try {
      const { id } = req.params;
      const { followerId } = req.body;
      await storage.followUser(followerId, id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete('/api/users/:id/follow', async (req, res) => {
    try {
      const { id } = req.params;
      const { followerId } = req.body;
      await storage.unfollowUser(followerId, id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // --- Upgrade Verified Endpoint ---
  app.post('/api/upgradeVerified', async (req, res) => {
    try {
      const { userId, level, amount, token } = req.body;

      if (!userId || !level || !amount || !token) {
        return res.status(400).json({ error: "Missing parameters" });
      }

      if (!["Blue", "Gold"].includes(level)) {
        return res.status(400).json({ error: "Invalid level, must be Blue or Gold" });
      }

      if (!["USDCe", "Somnia"].includes(token)) {
        return res.status(400).json({ error: "Invalid token, must be USDCe or Somnia" });
      }

      const transaction = await storage.createTransaction({
        userId,
        type: "Upgrade Verified",
        level,
        amount,
        token,
      });

      await storage.updateUser(userId, { verifiedLevel: level });

      res.json({ success: true, transaction });
    } catch (err: any) {
      console.error(err);
      res.status(500).json({ error: err.message });
    }
  });

  return httpServer;
}

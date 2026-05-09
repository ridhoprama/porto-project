import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import cors from "cors";
import multer from "multer";
import sqlite3 from "sqlite3";
import { open } from "sqlite";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JWT_SECRET = process.env.JWT_SECRET || "default_portfolio_secret_123";
const PORT = 3000;

async function startServer() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  // Database Setup
  const db = await open({
    filename: "./database.sqlite",
    driver: sqlite3.Database,
  });

  await db.exec(`
    CREATE TABLE IF NOT EXISTS profiles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      bio TEXT,
      avatar_url TEXT,
      email TEXT,
      social_links TEXT
    );

    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      description TEXT,
      image_url TEXT,
      link TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      content TEXT,
      slug TEXT UNIQUE,
      published_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE,
      password TEXT
    );
  `);

  // Seed default admin if none exists
  const admin = await db.get("SELECT * FROM admins LIMIT 1");
  if (!admin) {
    const hashedPassword = await bcrypt.hash("admin123", 10);
    await db.run("INSERT INTO admins (username, password) VALUES (?, ?)", ["admin", hashedPassword]);
    
    // Seed initial profile
    await db.run("INSERT INTO profiles (name, bio, email) VALUES (?, ?, ?)", [
      "Portfolio Owner",
      "Full Stack Developer & CMS Enthusiast",
      "owner@example.com"
    ]);
  }

  // Storage Setup
  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      const uploadDir = "./uploads";
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir);
      }
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      cb(null, `${Date.now()}-${file.originalname}`);
    },
  });
  const upload = multer({ storage });

  app.use("/uploads", express.static(path.join(__dirname, "uploads")));

  // Middleware
  const authenticateToken = (req: any, res: any, next: any) => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
      if (err) return res.sendStatus(403);
      req.user = user;
      next();
    });
  };

  // Auth Routes
  app.post("/api/auth/login", async (req, res) => {
    const { username, password } = req.body;
    const user = await db.get("SELECT * FROM admins WHERE username = ?", [username]);
    
    if (user && (await bcrypt.compare(password, user.password))) {
      const accessToken = jwt.sign({ username: user.username }, JWT_SECRET);
      res.json({ accessToken });
    } else {
      res.status(401).json({ message: "Invalid credentials" });
    }
  });

  // Public API Routes
  app.get("/api/profile", async (req, res) => {
    const profile = await db.get("SELECT * FROM profiles LIMIT 1");
    res.json(profile);
  });

  app.get("/api/projects", async (req, res) => {
    const projects = await db.all("SELECT * FROM projects ORDER BY created_at DESC");
    res.json(projects);
  });

  app.get("/api/posts", async (req, res) => {
    const posts = await db.all("SELECT * FROM posts ORDER BY published_at DESC");
    res.json(posts);
  });

  app.get("/api/posts/:slug", async (req, res) => {
    const post = await db.get("SELECT * FROM posts WHERE slug = ?", [req.params.slug]);
    if (post) res.json(post);
    else res.status(404).json({ message: "Post not found" });
  });

  // Admin Protected Routes
  app.put("/api/admin/profile", authenticateToken, async (req, res) => {
    const { name, bio, email, social_links, avatar_url } = req.body;
    await db.run(
      "UPDATE profiles SET name = ?, bio = ?, email = ?, social_links = ?, avatar_url = ? WHERE id = 1",
      [name, bio, email, social_links, avatar_url]
    );
    res.json({ message: "Profile updated" });
  });

  app.post("/api/admin/projects", authenticateToken, upload.single("image"), async (req, res) => {
    const { title, description, link } = req.body;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;
    await db.run(
      "INSERT INTO projects (title, description, image_url, link) VALUES (?, ?, ?, ?)",
      [title, description, imageUrl, link]
    );
    res.json({ message: "Project added" });
  });

  app.delete("/api/admin/projects/:id", authenticateToken, async (req, res) => {
    await db.run("DELETE FROM projects WHERE id = ?", [req.params.id]);
    res.json({ message: "Project deleted" });
  });

  app.post("/api/admin/posts", authenticateToken, async (req, res) => {
    const { title, content, slug } = req.body;
    await db.run(
      "INSERT INTO posts (title, content, slug) VALUES (?, ?, ?)",
      [title, content, slug]
    );
    res.json({ message: "Post added" });
  });

  app.put("/api/admin/posts/:id", authenticateToken, async (req, res) => {
    const { title, content, slug } = req.body;
    await db.run(
      "UPDATE posts SET title = ?, content = ?, slug = ? WHERE id = ?",
      [title, content, slug, req.params.id]
    );
    res.json({ message: "Post updated" });
  });

  app.delete("/api/admin/posts/:id", authenticateToken, async (req, res) => {
    await db.run("DELETE FROM posts WHERE id = ?", [req.params.id]);
    res.json({ message: "Post deleted" });
  });

  app.post("/api/admin/upload", authenticateToken, upload.single("file"), (req, res) => {
    if (req.file) {
      res.json({ url: `/uploads/${req.file.filename}` });
    } else {
      res.status(400).json({ message: "No file uploaded" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

import express from 'express';
import { createServer as createViteServer } from 'vite';
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

// Initialize Database
const dbPath = path.join(process.cwd(), 'database.sqlite');
const db = new Database(dbPath);

// Create Tables
db.exec(`
  CREATE TABLE IF NOT EXISTS deeds (
    id TEXT PRIMARY KEY,
    type TEXT,
    title TEXT,
    category TEXT,
    level TEXT,
    description TEXT,
    points INTEGER,
    timestamp INTEGER
  );

  CREATE TABLE IF NOT EXISTS settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    data TEXT
  );

  CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    role TEXT,
    expires_at INTEGER
  );
`);

// Default Settings
const defaultBehaviors = [
  // Good Deeds
  { id: 'g1', type: 'good', category: 'Tự giác - Kỷ luật', title: 'Dậy đúng giờ', level: 'Tốt', defaultPoints: 1 },
  { id: 'g2', type: 'good', category: 'Tự giác - Kỷ luật', title: 'Tự gấp chăn, dọn giường', level: 'Tốt', defaultPoints: 1 },
  { id: 'g3', type: 'good', category: 'Tự giác - Kỷ luật', title: 'Tự chuẩn bị đồ đi học', level: 'Rất tốt', defaultPoints: 2 },
  { id: 'g4', type: 'good', category: 'Tự giác - Kỷ luật', title: 'Không cần nhắc vẫn hoàn thành việc', level: 'Xuất sắc', defaultPoints: 3 },
  // ... (rest of defaults, but we can just init with empty if needed, or full list)
  // B. Học tập
  { id: 'g5', type: 'good', category: 'Học tập', title: 'Làm xong bài tập', level: 'Tốt', defaultPoints: 1 },
  { id: 'g6', type: 'good', category: 'Học tập', title: 'Làm bài cẩn thận', level: 'Rất tốt', defaultPoints: 2 },
  { id: 'g7', type: 'good', category: 'Học tập', title: 'Tự học thêm', level: 'Xuất sắc', defaultPoints: 3 },
  { id: 'g8', type: 'good', category: 'Học tập', title: 'Được điểm tốt ở trường', level: 'Xuất sắc', defaultPoints: 4 },
  // C. Lễ phép - Ứng xử
  { id: 'g9', type: 'good', category: 'Lễ phép - Ứng xử', title: 'Chào hỏi người lớn', level: 'Tốt', defaultPoints: 1 },
  { id: 'g10', type: 'good', category: 'Lễ phép - Ứng xử', title: 'Biết xin lỗi khi làm sai', level: 'Rất tốt', defaultPoints: 2 },
  { id: 'g11', type: 'good', category: 'Lễ phép - Ứng xử', title: 'Bình tĩnh khi bị nhắc nhở', level: 'Xuất sắc', defaultPoints: 3 },
  // D. Giúp đỡ - Chia sẻ
  { id: 'g12', type: 'good', category: 'Giúp đỡ - Chia sẻ', title: 'Giúp việc nhà khi được nhờ', level: 'Rất tốt', defaultPoints: 2 },
  { id: 'g13', type: 'good', category: 'Giúp đỡ - Chia sẻ', title: 'Chủ động giúp người lớn', level: 'Xuất sắc', defaultPoints: 3 },
  { id: 'g14', type: 'good', category: 'Giúp đỡ - Chia sẻ', title: 'Nhường nhịn, chia sẻ với bạn', level: 'Rất tốt', defaultPoints: 2 },
  // E. Sinh hoạt - Nếp sống
  { id: 'g15', type: 'good', category: 'Sinh hoạt - Nếp sống', title: 'Ăn uống gọn gàng', level: 'Tốt', defaultPoints: 1 },
  { id: 'g16', type: 'good', category: 'Sinh hoạt - Nếp sống', title: 'Tự dọn đồ chơi', level: 'Tốt', defaultPoints: 1 },
  { id: 'g17', type: 'good', category: 'Sinh hoạt - Nếp sống', title: 'Giữ gìn đồ dùng cá nhân', level: 'Rất tốt', defaultPoints: 2 },
  // Bad Deeds
  { id: 'b1', type: 'bad', category: 'Thái độ - Lời nói', title: 'Nói trống không', level: 'Chưa tốt', defaultPoints: 1 },
  { id: 'b2', type: 'bad', category: 'Thái độ - Lời nói', title: 'Cãi lời người lớn', level: 'Xấu', defaultPoints: 3 },
  { id: 'b3', type: 'bad', category: 'Thái độ - Lời nói', title: 'La hét, cáu gắt', level: 'Xấu', defaultPoints: 2 },
  { id: 'b4', type: 'bad', category: 'Học tập', title: 'Làm bài đối phó', level: 'Chưa tốt', defaultPoints: 2 },
  { id: 'b5', type: 'bad', category: 'Học tập', title: 'Không làm bài tập', level: 'Xấu', defaultPoints: 3 },
  { id: 'b6', type: 'bad', category: 'Học tập', title: 'Nói dối về việc học', level: 'Rất xấu', defaultPoints: 5 },
  { id: 'b7', type: 'bad', category: 'Sinh hoạt - Kỷ luật', title: 'Xem TV / điện thoại quá giờ', level: 'Chưa tốt', defaultPoints: 2 },
  { id: 'b8', type: 'bad', category: 'Sinh hoạt - Kỷ luật', title: 'Đi ngủ trễ', level: 'Chưa tốt', defaultPoints: 1 },
  { id: 'b9', type: 'bad', category: 'Sinh hoạt - Kỷ luật', title: 'Bày bừa không dọn', level: 'Chưa tốt', defaultPoints: 2 },
  { id: 'b10', type: 'bad', category: 'Hành vi nghiêm trọng', title: 'Nói dối nhiều lần', level: 'Rất xấu', defaultPoints: 5 },
  { id: 'b11', type: 'bad', category: 'Hành vi nghiêm trọng', title: 'Đánh bạn, gây gổ', level: 'Rất xấu', defaultPoints: 5 },
  { id: 'b12', type: 'bad', category: 'Hành vi nghiêm trọng', title: 'Cố tình làm hỏng đồ', level: 'Rất xấu', defaultPoints: 4 },
];

const defaultSettings = {
  behaviors: defaultBehaviors,
  pin: null,
  childName: 'Bé Yêu',
};

// Initialize settings if empty
const initSettings = db.prepare('SELECT data FROM settings WHERE id = 1').get() as { data: string } | undefined;
if (!initSettings) {
  db.prepare('INSERT INTO settings (id, data) VALUES (1, ?)').run(JSON.stringify(defaultSettings));
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Middleware to check if user is parent
  const isParent = (req: express.Request) => {
    const role = req.headers['x-user-role'];
    return role === 'parent';
  };

  // API Routes
  app.get('/api/deeds', (req, res) => {
    const deeds = db.prepare('SELECT * FROM deeds ORDER BY timestamp DESC').all();
    res.json(deeds);
  });

  app.post('/api/deeds', (req, res) => {
    if (!isParent(req)) return res.status(403).json({ error: 'Permission denied' });
    const deed = req.body;
    const stmt = db.prepare(`
      INSERT INTO deeds (id, type, title, category, level, description, points, timestamp)
      VALUES (@id, @type, @title, @category, @level, @description, @points, @timestamp)
    `);
    stmt.run(deed);
    res.json({ success: true });
  });

  app.delete('/api/deeds/:id', (req, res) => {
    if (!isParent(req)) return res.status(403).json({ error: 'Permission denied' });
    const { id } = req.params;
    db.prepare('DELETE FROM deeds WHERE id = ?').run(id);
    res.json({ success: true });
  });

  app.delete('/api/deeds', (req, res) => {
    if (!isParent(req)) return res.status(403).json({ error: 'Permission denied' });
    db.prepare('DELETE FROM deeds').run();
    res.json({ success: true });
  });

  app.get('/api/settings', (req, res) => {
    const row = db.prepare('SELECT data FROM settings WHERE id = 1').get() as { data: string };
    res.json(JSON.parse(row.data));
  });

  app.post('/api/settings', (req, res) => {
    if (!isParent(req)) return res.status(403).json({ error: 'Permission denied' });
    const newSettings = req.body;
    const row = db.prepare('SELECT data FROM settings WHERE id = 1').get() as { data: string };
    const currentSettings = JSON.parse(row.data);
    const updatedSettings = { ...currentSettings, ...newSettings };
    
    db.prepare('UPDATE settings SET data = ? WHERE id = 1').run(JSON.stringify(updatedSettings));
    res.json(updatedSettings);
  });

  // Auth Route
  app.post('/api/auth/login', (req, res) => {
    const { pin } = req.body;
    const row = db.prepare('SELECT data FROM settings WHERE id = 1').get() as { data: string };
    const settings = JSON.parse(row.data);
    
    const userPin = pin || '';
    const storedPin = settings.pin || '';
    
    if (storedPin === userPin) {
      res.json({ role: 'parent', success: true });
    } else {
      res.status(401).json({ success: false, message: 'Mã PIN không đúng' });
    }
  });

  // Vite Middleware
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production (if we were building)
    // For this environment, we mostly rely on dev mode, but good practice:
    app.use(express.static('dist'));
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

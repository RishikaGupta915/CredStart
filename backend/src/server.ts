import cors from 'cors';
import dotenv from 'dotenv';
import express, { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { PrismaClient, OrderStatus } from '@prisma/client';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const prisma = new PrismaClient();

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';
const DEFAULT_CREDITS = Number(process.env.DEFAULT_STUDENT_CREDITS || 1000);
const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || '').split(',').map((e) => e.trim().toLowerCase()).filter(Boolean);

// Simple in-memory OTP store for demo
const otpStore = new Map<string, { code: string; expires: number }>();
const OTP_TTL_MS = 5 * 60 * 1000;

function makeKey(email: string, role: string) {
  return `${role}:${email.toLowerCase()}`;
}

function generateOtp() {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

function formatOrderTimestamp(value: Date | string) {
  return new Date(value).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });
}

function normalizeOrderForApp(order: any, studentCode: string) {
  const sourceItems = Array.isArray(order.items) ? order.items : [];
  const items = sourceItems.map((item: any) => ({
    name: String(item?.name ?? ''),
    credits: Number(item?.credits ?? 0),
    qty: Number(item?.qty ?? item?.quantity ?? 1)
  }));

  return {
    orderId: order.orderId,
    studentId: studentCode,
    studentName: order.studentName,
    items,
    total: Number(order.total),
    status: String(order.status).toLowerCase(),
    timestamp: formatOrderTimestamp(order.createdAt)
  };
}

async function nextOrderId(): Promise<string> {
  const counter = await prisma.counter.upsert({
    where: { key: 'order' },
    update: { value: { increment: 1 } },
    create: { key: 'order', value: 1000 }
  });
  return `#${counter.value}`;
}

function signToken(payload: object) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

function requireAuth(roles?: ('student' | 'admin')[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing token' });
    }
    const token = header.slice(7);
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      if (roles && !roles.includes(decoded.role)) {
        return res.status(403).json({ error: 'Forbidden' });
      }
      (req as any).user = decoded;
      next();
    } catch {
      return res.status(401).json({ error: 'Invalid token' });
    }
  };
}

app.get('/health', (_req, res) => res.json({ ok: true }));

// --- Auth ---
app.post('/auth/request-otp', async (req, res) => {
  const { email, role } = req.body as { email?: string; role?: 'student' | 'admin' };
  if (!email || !role) return res.status(400).json({ error: 'email and role are required' });
  const code = generateOtp();
  otpStore.set(makeKey(email, role), { code, expires: Date.now() + OTP_TTL_MS });
  return res.json({ message: 'OTP sent', devOtp: code });
});

app.post('/auth/verify-otp', async (req, res) => {
  const { email, role, otp } = req.body as { email?: string; role?: 'student' | 'admin'; otp?: string };
  if (!email || !role || !otp) return res.status(400).json({ error: 'email, role, otp are required' });

  const entry = otpStore.get(makeKey(email, role));
  if (!entry || entry.expires < Date.now() || entry.code !== otp) {
    return res.status(401).json({ error: 'Invalid or expired OTP' });
  }

  let user;
  if (role === 'student') {
    user = await prisma.student.upsert({
      where: { email: email.toLowerCase() },
      update: {},
      create: {
        email: email.toLowerCase(),
        name: email.split('@')[0].replace(/[._]/g, ' '),
        credits: DEFAULT_CREDITS,
        studentId: `STD-${Math.floor(Math.random() * 9000 + 1000)}`
      }
    });
  } else {
    if (ADMIN_EMAILS.length && !ADMIN_EMAILS.includes(email.toLowerCase())) {
      return res.status(403).json({ error: 'Admin not allowed' });
    }
    user = { id: email.toLowerCase(), name: email.split('@')[0], email: email.toLowerCase(), role: 'admin' } as any;
  }

  const token = signToken({ sub: user.id, role, email: user.email });
  return res.json({ token, role, user });
});

app.get('/auth/me', requireAuth(), async (req, res) => {
  const { role, email, sub } = (req as any).user;
  if (role === 'student') {
    const student = await prisma.student.findUnique({ where: { id: sub } });
    if (!student) return res.status(401).json({ error: 'Session expired' });
    return res.json({ role, user: student });
  }
  return res.json({ role, user: { name: email.split('@')[0], email, role } });
});

// --- Snapshot ---
app.get('/menu/daily', async (_req, res) => {
  const items = await prisma.menuItem.findMany({ where: { isDaily: true }, orderBy: { createdAt: 'desc' } });
  res.json(items);
});

app.get('/orders', async (_req, res) => {
  const orders = await prisma.order.findMany({
    include: { student: { select: { studentId: true } } },
    orderBy: { createdAt: 'desc' }
  });
  res.json(
    orders.map((order) => normalizeOrderForApp(order, order.student.studentId))
  );
});

app.get('/admin/students', async (_req, res) => {
  const students = await prisma.student.findMany({
    orderBy: { createdAt: 'desc' }
  });
  res.json(
    students.map((student) => ({
      studentId: student.studentId,
      name: student.name,
      email: student.email,
      credits: student.credits
    }))
  );
});

app.get('/snapshot', async (_req, res) => {
  const [dailyMenu, orders, students] = await Promise.all([
    prisma.menuItem.findMany({ where: { isDaily: true }, orderBy: { createdAt: 'desc' } }),
    prisma.order.findMany({
      include: { student: { select: { studentId: true } } },
      orderBy: { createdAt: 'desc' }
    }),
    prisma.student.findMany({ orderBy: { createdAt: 'desc' } })
  ]);
  res.json({
    dailyMenu,
    orders: orders.map((order) =>
      normalizeOrderForApp(order, order.student.studentId)
    ),
    students: students.map((student) => ({
      studentId: student.studentId,
      name: student.name,
      email: student.email,
      credits: student.credits
    })),
    nextOrderNum:
      (await prisma.counter.findUnique({ where: { key: 'order' } }))?.value ??
      1000
  });
});

// --- Admin: daily menu ---
app.post('/admin/menu/daily', requireAuth(['admin']), async (req, res) => {
  const { name, credits, category } = req.body as { name?: string; credits?: number; category?: string };
  if (!name || !credits || !category) return res.status(400).json({ error: 'name, credits, category required' });
  const item = await prisma.menuItem.create({
    data: { name, credits, category, isNew: true, isDaily: true }
  });
  res.json(item);
});

app.delete('/admin/menu/daily/:id', requireAuth(['admin']), async (req, res) => {
  const { id } = req.params;
  await prisma.menuItem.delete({ where: { id } }).catch(() => undefined);
  res.status(204).end();
});

// --- Orders ---
app.post('/orders', requireAuth(['student']), async (req, res) => {
  const { sub } = (req as any).user;
  const { items } = req.body as { items: Array<{ id: string; name: string; credits: number; quantity: number }> };
  if (!items?.length) return res.status(400).json({ error: 'Cart is empty' });

  const student = await prisma.student.findUnique({ where: { id: sub } });
  if (!student) return res.status(404).json({ error: 'Student not found' });

  const total = items.reduce((sum, item) => sum + item.credits * item.quantity, 0);
  if (student.credits < total) return res.status(400).json({ error: 'Insufficient credits' });

  const orderId = await nextOrderId();

  const order = await prisma.$transaction(async (tx) => {
    const updated = await tx.student.update({
      where: { id: student.id },
      data: { credits: { decrement: total } }
    });
    const created = await tx.order.create({
      data: {
        orderId,
        studentId: student.id,
        studentName: student.name,
        total,
        status: OrderStatus.PREPARING,
        items: items.map((i) => ({ name: i.name, credits: i.credits, qty: i.quantity }))
      }
    });
    return { created, updatedCredits: updated.credits };
  });

  res.json({
    order: normalizeOrderForApp(order.created, student.studentId),
    studentCredits: order.updatedCredits,
    nextOrderNum: Number(orderId.replace('#', '')) + 1
  });
});

app.patch('/orders/:orderId/status', requireAuth(['admin']), async (req, res) => {
  const { orderId } = req.params;
  const { status } = req.body as { status?: string };
  if (!status || !['pending', 'preparing', 'completed'].includes(status.toLowerCase())) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  const order = await prisma.order
    .update({
      where: { orderId },
      data: { status: status.toUpperCase() as OrderStatus },
      include: { student: { select: { studentId: true } } }
    })
    .catch(() => null);

  if (!order) return res.status(404).json({ error: 'Order not found' });
  res.json(normalizeOrderForApp(order, order.student.studentId));
});

const port = Number(process.env.PORT || 4000);
app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});

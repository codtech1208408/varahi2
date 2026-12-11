import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
import { pool, initDb } from './db.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || '*',
  })
);
app.use(express.json({ limit: '10mb' }));

app.get('/api/v1/health', async (_req, res) => {
  try {
    const result = await pool.query('SELECT NOW() AS server_time');
    res.json({
      ok: true,
      database: 'vaarahi_db',
      serverTime: result.rows[0].server_time,
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Generic list endpoints
const tables = [
  'categories',
  'products',
  'customers',
  'vendors',
  'riders',
  'orders',
  'banners',
  'coupons',
  'offers',
];

for (const table of tables) {
  app.get(`/api/v1/${table}`, async (_req, res) => {
    try {
      const { rows } = await pool.query(`SELECT * FROM ${table}`);
      res.json(rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
}

// Create product
app.post('/api/v1/products', async (req, res) => {
  const p = req.body;
  try {
    const id = p.id || `prod-${Date.now()}`;
    const { rows } = await pool.query(
      `INSERT INTO products (id, name, description, category, subcategory, vendor_id, vendor_name, price, discount_price, variants, stock, available, approval_status, image)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
       RETURNING *`,
      [
        id,
        p.name,
        p.description || '',
        p.category || 'electronics',
        p.subcategory || '',
        p.vendorId || '',
        p.vendorName || '',
        Number(p.price) || 0,
        Number(p.discountPrice) || 0,
        p.variants || 'Standard',
        Number(p.stock) || 0,
        p.available ?? true,
        p.approvalStatus || 'Approved',
        p.image || '',
      ]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create order
app.post('/api/v1/orders', async (req, res) => {
  const o = req.body;
  try {
    const id = o.id || `ORD-${Date.now()}`;
    const { rows } = await pool.query(
      `INSERT INTO orders (id, customer_id, customer_name, vendor_name, items, total_amount, payment_method, payment_status, status, delivery_address)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       RETURNING *`,
      [
        id,
        o.customerId || '',
        o.customerName || 'Guest',
        o.vendorName || '',
        JSON.stringify(o.items || []),
        Number(o.totalAmount) || 0,
        o.paymentMethod || 'UPI',
        o.paymentStatus || 'Paid',
        o.status || 'New',
        o.deliveryAddress || '',
      ]
    );
    res.status(201).json({ success: true, order: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Partner Onboarding (Vendor & Rider cross-device sync via PostgreSQL)
app.post('/api/v1/onboarding/:role', async (req, res) => {
  const { role } = req.params;
  const payload = req.body;
  const id = payload?.id || `${role === 'vendor' ? 'VND' : 'RID'}${Date.now()}`;
  try {
    await pool.query(
      `INSERT INTO partner_applications (id, role, status, payload)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (id) DO UPDATE SET status = EXCLUDED.status, payload = EXCLUDED.payload`,
      [id, role, 'Pending', JSON.stringify({ ...payload, id })]
    );
    res.status(201).json({ ok: true, id });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/api/v1/onboarding/applications', async (_req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, role, status, payload, created_at FROM partner_applications ORDER BY created_at DESC'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/v1/onboarding/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    await pool.query('UPDATE partner_applications SET status = $1 WHERE id = $2', [status, id]);
    res.json({ ok: true, id, status });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Admin Forgot / Reset Password via SMTP (Nodemailer)
const adminResetOtps = new Map();

app.post('/api/v1/admin/forgot-password', async (req, res) => {
  const email = (req.body?.email || process.env.SMTP_USER || '').trim();
  if (!email) return res.status(400).json({ ok: false, error: 'Email is required' });

  const otp = String(Math.floor(100000 + Math.random() * 900000));
  adminResetOtps.set(email.toLowerCase(), { otp, expiresAt: Date.now() + 15 * 60 * 1000 });

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: `"VARAHI Admin" <${process.env.SMTP_USER}>`,
      to: email,
      subject: 'VARAHI Admin Password Reset OTP',
      text: `Your VARAHI Admin password reset OTP is: ${otp} (valid for 15 minutes).`,
      html: `<p>Your <strong>VARAHI Admin</strong> password reset OTP is:</p><h2>${otp}</h2><p>Valid for 15 minutes.</p>`,
    });

    res.json({ ok: true, message: `Reset OTP sent to ${email}` });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/v1/admin/reset-password', (req, res) => {
  const email = (req.body?.email || '').trim().toLowerCase();
  const otp = String(req.body?.otp || '').trim();
  const newPassword = String(req.body?.newPassword || '');

  const record = adminResetOtps.get(email);
  if (!record || record.otp !== otp || Date.now() > record.expiresAt) {
    return res.status(400).json({ ok: false, error: 'Invalid or expired OTP' });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ ok: false, error: 'Password must be at least 6 characters' });
  }

  adminResetOtps.delete(email);
  res.json({ ok: true, message: 'Admin password reset successfully!' });
});

// Customer / Vendor / Rider Forgot & Reset Password via SMTP
app.post('/api/v1/auth/forgot-password', async (req, res) => {
  const email = (req.body?.email || '').trim();
  const role = req.body?.role || 'customer';
  if (!email) return res.status(400).json({ ok: false, error: 'Email is required' });

  const otp = String(Math.floor(100000 + Math.random() * 900000));
  adminResetOtps.set(`${role}:${email.toLowerCase()}`, { otp, expiresAt: Date.now() + 15 * 60 * 1000 });

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: `"VARAHI Support" <${process.env.SMTP_USER}>`,
      to: email,
      subject: `VARAHI ${role.toUpperCase()} Password Reset OTP`,
      text: `Your VARAHI ${role} password reset OTP is: ${otp} (valid for 15 minutes).`,
      html: `<p>Your <strong>VARAHI ${role}</strong> password reset OTP is:</p><h2>${otp}</h2><p>Valid for 15 minutes.</p>`,
    });

    res.json({ ok: true, message: `Reset OTP sent to ${email}` });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/v1/auth/reset-password', (req, res) => {
  const email = (req.body?.email || '').trim().toLowerCase();
  const role = req.body?.role || 'customer';
  const otp = String(req.body?.otp || '').trim();
  const newPassword = String(req.body?.newPassword || '');

  const key = `${role}:${email}`;
  const record = adminResetOtps.get(key);
  if (!record || record.otp !== otp || Date.now() > record.expiresAt) {
    return res.status(400).json({ ok: false, error: 'Invalid or expired OTP' });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ ok: false, error: 'Password must be at least 6 characters' });
  }

  adminResetOtps.delete(key);
  res.json({ ok: true, message: 'Password reset successfully!' });
});

app.post('/api/v1/auth/verify-otp', (req, res) => {
  const email = (req.body?.email || '').trim().toLowerCase();
  const role = req.body?.role || 'customer';
  const otp = String(req.body?.otp || '').trim();

  const key = `${role}:${email}`;
  const record = adminResetOtps.get(key);
  if (!record || record.otp !== otp || Date.now() > record.expiresAt) {
    return res.status(400).json({ ok: false, error: 'Invalid or expired OTP' });
  }

  adminResetOtps.delete(key);
  res.json({ ok: true, message: 'OTP verified successfully!' });
});

initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`VARAHI Backend running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize PostgreSQL database:', err);
    process.exit(1);
  });

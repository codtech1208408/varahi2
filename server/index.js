import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
import crypto from 'crypto';
import { pool, initDb } from './db.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || '*',
  })
);
app.use(express.json({ limit: '50mb' }));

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
    try {
      const appRow = await pool.query("SELECT payload->>'email' AS email, role FROM partner_applications WHERE id = $1", [id]);
      if (appRow.rows.length > 0 && appRow.rows[0].email) {
        const mappedStatus = status === 'Approved' ? 'Active' : status === 'Verified' ? 'Verified' : status;
        await pool.query('UPDATE auth_accounts SET status = $1 WHERE email = $2 AND role = $3', [
          mappedStatus,
          appRow.rows[0].email.trim().toLowerCase(),
          appRow.rows[0].role,
        ]);
      }
    } catch {}
    res.json({ ok: true, id, status });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.delete('/api/v1/onboarding/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const row = await pool.query("SELECT payload->>'email' AS email, role FROM partner_applications WHERE id = $1", [id]);
    await pool.query('DELETE FROM partner_applications WHERE id = $1', [id]);
    if (row.rows.length > 0 && row.rows[0].email) {
      await pool.query('DELETE FROM auth_accounts WHERE email = $1 AND role = $2', [
        row.rows[0].email.trim().toLowerCase(),
        row.rows[0].role,
      ]);
    }
    res.json({ ok: true, id });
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

app.post('/api/v1/auth/reset-password', async (req, res) => {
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
  try {
    const hash = crypto.createHash('sha256').update(newPassword).digest('hex');
    await pool.query('UPDATE auth_accounts SET password_hash = $1 WHERE email = $2 AND role = $3', [hash, email, role]);
  } catch {}
  res.json({ ok: true, message: 'Password reset successfully!' });
});

function hashPassword(pw) {
  return crypto.createHash('sha256').update(String(pw || '')).digest('hex');
}

async function ensureAuthTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS auth_accounts (
      id SERIAL PRIMARY KEY,
      email TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer',
      name TEXT NOT NULL DEFAULT '',
      password_hash TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Active',
      created_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE(email, role)
    )
  `);
}

app.post('/api/v1/auth/register', async (req, res) => {
  try {
    await ensureAuthTable();
    const email = (req.body?.email || '').trim().toLowerCase();
    const role = (req.body?.role || 'customer').trim().toLowerCase();
    const name = (req.body?.name || '').trim();
    const password = String(req.body?.password || '');

    if (!email || !email.includes('@')) {
      return res.status(400).json({ ok: false, error: 'Valid email is required' });
    }
    if (!password) {
      return res.status(400).json({ ok: false, error: 'Password is required' });
    }

    const status = role === 'customer' ? 'Active' : 'Pending';
    const existing = await pool.query('SELECT id FROM auth_accounts WHERE email = $1 AND role = $2', [email, role]);
    if (existing.rows.length > 0 && role === 'customer') {
      return res.status(409).json({ ok: false, error: 'Account already registered. Please login.' });
    }

    const result = await pool.query(
      `INSERT INTO auth_accounts (email, role, name, password_hash, status)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email, role) DO UPDATE SET name = EXCLUDED.name, password_hash = EXCLUDED.password_hash
       RETURNING id, email, role, name, status`,
      [email, role, name || email.split('@')[0], hashPassword(password), status]
    );
    res.json({ ok: true, user: result.rows[0] });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/v1/auth/login', async (req, res) => {
  try {
    await ensureAuthTable();
    const email = (req.body?.email || '').trim().toLowerCase();
    const role = (req.body?.role || 'customer').trim().toLowerCase();
    const password = String(req.body?.password || '');

    const result = await pool.query('SELECT id, email, role, name, password_hash, status FROM auth_accounts WHERE email = $1 AND role = $2', [email, role]);
    if (result.rows.length === 0) {
      return res.status(404).json({ ok: false, notRegistered: true, error: 'Account not registered. Please sign up first.' });
    }
    const user = result.rows[0];
    if (user.password_hash !== hashPassword(password)) {
      return res.status(401).json({ ok: false, error: 'Invalid email or password.' });
    }
    if ((role === 'vendor' || role === 'rider') && user.status !== 'Active' && user.status !== 'Verified') {
      const appCheck = await pool.query(
        "SELECT status FROM partner_applications WHERE LOWER(payload->>'email') = $1 AND role = $2 AND status IN ('Approved', 'Active', 'Verified') LIMIT 1",
        [email, role]
      );
      if (appCheck.rows.length > 0) {
        const newStatus = role === 'vendor' ? 'Active' : 'Verified';
        await pool.query('UPDATE auth_accounts SET status = $1 WHERE id = $2', [newStatus, user.id]);
        user.status = newStatus;
      } else {
        return res.status(403).json({ ok: false, pendingApproval: true, status: user.status, error: 'Your account is pending admin approval.' });
      }
    }
    res.json({ ok: true, user: { id: user.id, email: user.email, role: user.role, name: user.name, status: user.status } });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/v1/auth/google', async (req, res) => {
  try {
    await ensureAuthTable();
    const email = (req.body?.email || '').trim().toLowerCase();
    const role = (req.body?.role || 'customer').trim().toLowerCase();

    if (!email || !email.includes('@')) {
      return res.status(400).json({ ok: false, error: 'Valid Google email is required' });
    }
    const result = await pool.query('SELECT id, email, role, name, status FROM auth_accounts WHERE email = $1 AND role = $2', [email, role]);
    if (result.rows.length === 0) {
      return res.status(404).json({ ok: false, notRegistered: true, error: 'Account not registered. Please sign up first.' });
    }
    const user = result.rows[0];
    if ((role === 'vendor' || role === 'rider') && user.status !== 'Active' && user.status !== 'Verified') {
      const appCheck = await pool.query(
        "SELECT status FROM partner_applications WHERE LOWER(payload->>'email') = $1 AND role = $2 AND status IN ('Approved', 'Active', 'Verified') LIMIT 1",
        [email, role]
      );
      if (appCheck.rows.length > 0) {
        const newStatus = role === 'vendor' ? 'Active' : 'Verified';
        await pool.query('UPDATE auth_accounts SET status = $1 WHERE id = $2', [newStatus, user.id]);
        user.status = newStatus;
      } else {
        return res.status(403).json({ ok: false, pendingApproval: true, status: user.status, error: 'Your account is pending admin approval.' });
      }
    }
    res.json({ ok: true, user });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/v1/auth/partner-status', async (req, res) => {
  try {
    await ensureAuthTable();
    const email = (req.body?.email || '').trim().toLowerCase();
    const role = (req.body?.role || '').trim().toLowerCase();
    const status = (req.body?.status || '').trim();
    if (!email || !role || !status) {
      return res.status(400).json({ ok: false, error: 'email, role, and status are required' });
    }
    await pool.query('UPDATE auth_accounts SET status = $1 WHERE email = $2 AND role = $3', [status, email, role]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

async function ensureStoreTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS app_store (
      key TEXT PRIMARY KEY,
      value JSONB NOT NULL,
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);
}

app.get('/api/v1/admin/customers', async (_req, res) => {
  try {
    await ensureAuthTable();
    const result = await pool.query(
      "SELECT id, email, name, status, created_at FROM auth_accounts WHERE role = 'customer' ORDER BY created_at DESC"
    );
    res.json({ ok: true, customers: result.rows });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/api/v1/store/:key', async (req, res) => {
  try {
    if (req.params.key === 'varahi_vendor_products') {
      let prodRes = await pool.query('SELECT * FROM products ORDER BY created_at DESC');
      if (prodRes.rows.length === 0) {
        await ensureStoreTable();
        const oldRes = await pool.query('SELECT value FROM app_store WHERE key = $1', ['varahi_vendor_products']);
        const oldList = oldRes.rows[0]?.value;
        if (Array.isArray(oldList) && oldList.length > 0) {
          for (const p of oldList) {
            if (!p?.id) continue;
            const img = Array.isArray(p.images) ? (p.images[0] || '') : (p.image || '');
            await pool.query(
              `INSERT INTO products (id, name, description, category, subcategory, vendor_id, vendor_name, price, discount_price, variants, stock, available, approval_status, image)
               VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) ON CONFLICT (id) DO NOTHING`,
              [
                String(p.id),
                String(p.name || 'Product'),
                String(p.description || ''),
                String(p.category || 'grocery'),
                String(p.subcategory || ''),
                String(p.vendorId || ''),
                String(p.vendorName || ''),
                Number(p.originalPrice || p.price || 0),
                Number(p.price || 0),
                JSON.stringify(p.variants || []),
                Number(p.stock ?? 20),
                true,
                'Approved',
                String(img),
              ]
            );
          }
          prodRes = await pool.query('SELECT * FROM products ORDER BY created_at DESC');
        }
      }
      const rows = prodRes.rows.map((r) => ({
        id: r.id,
        name: r.name,
        description: r.description || '',
        category: r.category,
        subcategory: r.subcategory || '',
        vendorId: r.vendor_id || '',
        vendorName: r.vendor_name || '',
        price: Number(r.discount_price || r.price || 0),
        originalPrice: Number(r.price || r.discount_price || 0),
        stock: Number(r.stock ?? 0),
        images: r.image ? [r.image] : [],
        rating: 4.7,
        reviewCount: 0,
        isPopular: true,
        isTrending: true,
      }));
      return res.json({ ok: true, value: rows });
    }
    if (req.params.key === 'varahi_admin_categories') {
      const catRes = await pool.query('SELECT id, slug, name, description, image, status, subcategories FROM categories ORDER BY created_at ASC');
      const rows = catRes.rows.map((r) => ({
        id: r.id,
        slug: r.slug,
        name: r.name,
        shortName: r.name,
        description: r.description || '',
        image: r.image || '',
        status: r.status || 'Enabled',
        enabled: r.status !== 'Disabled',
        subcategories: Array.isArray(r.subcategories) ? r.subcategories : [],
        itemCount: 'Active',
        accentText: 'text-brand-700',
        badge: '',
        bgGradient: 'from-brand-50 to-purple-50',
      }));
      return res.json({ ok: true, value: rows });
    }
    await ensureStoreTable();
    const result = await pool.query('SELECT value FROM app_store WHERE key = $1', [req.params.key]);
    if (result.rows.length === 0) {
      return res.json({ ok: true, value: null });
    }
    res.json({ ok: true, value: result.rows[0].value });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.put('/api/v1/store/:key', async (req, res) => {
  try {
    const { key } = req.params;
    const value = req.body?.value ?? null;
    if (key === 'varahi_vendor_products' && Array.isArray(value)) {
      const ids = [];
      for (const p of value) {
        if (!p?.id) continue;
        ids.push(String(p.id));
        const img = Array.isArray(p.images) ? (p.images[0] || '') : (p.image || '');
        await pool.query(
          `INSERT INTO products (id, name, description, category, subcategory, vendor_id, vendor_name, price, discount_price, variants, stock, available, approval_status, image)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
           ON CONFLICT (id) DO UPDATE SET
             name = EXCLUDED.name,
             description = EXCLUDED.description,
             category = EXCLUDED.category,
             subcategory = EXCLUDED.subcategory,
             vendor_id = EXCLUDED.vendor_id,
             vendor_name = EXCLUDED.vendor_name,
             price = EXCLUDED.price,
             discount_price = EXCLUDED.discount_price,
             variants = EXCLUDED.variants,
             stock = EXCLUDED.stock,
             image = EXCLUDED.image`,
          [
            String(p.id),
            String(p.name || 'Product'),
            String(p.description || ''),
            String(p.category || 'grocery'),
            String(p.subcategory || ''),
            String(p.vendorId || ''),
            String(p.vendorName || ''),
            Number(p.originalPrice || p.price || 0),
            Number(p.price || 0),
            JSON.stringify(p.variants || []),
            Number(p.stock ?? 20),
            true,
            'Approved',
            String(img),
          ]
        );
      }
      if (ids.length > 0) {
        await pool.query('DELETE FROM products WHERE NOT (id = ANY($1::text[]))', [ids]);
      }
      return res.json({ ok: true });
    }
    if (key === 'varahi_admin_categories' && Array.isArray(value)) {
      const slugs = [];
      for (const c of value) {
        const slug = String(c.slug || c.name || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
        if (!slug) continue;
        slugs.push(slug);
        await pool.query(
          `INSERT INTO categories (id, slug, name, description, image, status, subcategories)
           VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb)
           ON CONFLICT (slug) DO UPDATE SET
             name = EXCLUDED.name,
             description = EXCLUDED.description,
             image = EXCLUDED.image,
             status = EXCLUDED.status,
             subcategories = EXCLUDED.subcategories`,
          [
            String(c.id || slug),
            slug,
            String(c.name || slug),
            String(c.description || ''),
            String(c.image || ''),
            c.enabled === false ? 'Disabled' : 'Enabled',
            JSON.stringify(Array.isArray(c.subcategories) ? c.subcategories : []),
          ]
        );
      }
      if (slugs.length > 0) {
        await pool.query('DELETE FROM categories WHERE NOT (slug = ANY($1::text[]))', [slugs]);
      }
      return res.json({ ok: true });
    }
    await ensureStoreTable();
    await pool.query(
      'INSERT INTO app_store (key, value, updated_at) VALUES ($1, $2::jsonb, NOW()) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()',
      [key, JSON.stringify(value)]
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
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

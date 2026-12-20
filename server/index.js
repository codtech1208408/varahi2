import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { connectDB, getDbState } from './config/db.js';
import {
  Category,
  Product,
  Customer,
  Vendor,
  Rider,
  Order,
  Banner,
  Coupon,
  Offer,
  PartnerApplication,
  AuthAccount,
  AppSetting,
} from './models/index.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'varahi-dev-jwt-secret';

app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || '*',
  })
);
app.use(express.json({ limit: '50mb' }));

// Ensure MongoDB connection is active before handling API routes
app.use('/api', async (_req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    res.status(503).json({
      ok: false,
      state: getDbState(),
      error: 'Database connection unavailable: ' + err.message,
    });
  }
});

app.get('/api/health', async (_req, res) => {
  try {
    await connectDB();
    res.json({
      ok: true,
      database: 'mongodb',
      state: getDbState(),
      serverTime: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ ok: false, state: getDbState(), error: err.message });
  }
});

app.get('/api/v1/health', async (_req, res) => {
  try {
    await connectDB();
    res.json({
      ok: true,
      database: 'varahi_marketplace_db',
      state: getDbState(),
      serverTime: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ ok: false, state: getDbState(), error: err.message });
  }
});

const modelMap = {
  categories: Category,
  products: Product,
  customers: Customer,
  vendors: Vendor,
  riders: Rider,
  orders: Order,
  banners: Banner,
  coupons: Coupon,
  offers: Offer,
};

for (const [name, Model] of Object.entries(modelMap)) {
  app.get(`/api/v1/${name}`, async (_req, res) => {
    try {
      const docs = await Model.find().sort({ createdAt: -1 }).lean();
      res.json(docs);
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
    const doc = await Product.create({
      id,
      name: p.name,
      description: p.description || '',
      category: p.category || 'electronics',
      subcategory: p.subcategory || '',
      vendorId: p.vendorId || '',
      vendorName: p.vendorName || '',
      price: Number(p.discountPrice || p.price) || 0,
      originalPrice: Number(p.price) || 0,
      variants: p.variants || [],
      stock: Number(p.stock) || 0,
      available: p.available ?? true,
      approvalStatus: p.approvalStatus || 'Approved',
      images: p.image ? [p.image] : Array.isArray(p.images) ? p.images : [],
    });
    res.status(201).json(doc);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create order
app.post('/api/v1/orders', async (req, res) => {
  const o = req.body;
  try {
    const id = o.id || `ORD-${Date.now()}`;
    const doc = await Order.create({
      id,
      customerId: o.customerId || '',
      customerName: o.customerName || 'Guest',
      vendorName: o.vendorName || '',
      items: o.items || [],
      totalAmount: Number(o.totalAmount) || 0,
      paymentMethod: o.paymentMethod || 'UPI',
      paymentStatus: o.paymentStatus || 'Paid',
      status: o.status || 'New',
      deliveryAddress: o.deliveryAddress || '',
    });
    res.status(201).json({ success: true, order: doc });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/v1/public/vendors', async (_req, res) => {
  try {
    const [apps, adminVendorsDoc] = await Promise.all([
      PartnerApplication.find(
        { role: 'vendor', status: { $nin: ['Rejected', 'Suspended'] } },
        {
          id: 1,
          status: 1,
          'payload.businessName': 1,
          'payload.fullName': 1,
          'payload.category': 1,
          'payload.city': 1,
          'payload.location': 1,
          'payload.status': 1,
          'payload.approvalStatus': 1,
          'payload.profilePhoto': 1,
          'payload.storePhoto': 1,
          'payload.logo': 1,
          'payload.onboardingDetails.profilePhoto': 1,
          'payload.onboardingDetails.storePhoto': 1,
        }
      ).lean(),
      AppSetting.findOne({ key: 'varahi_admin_vendors' }).lean(),
    ]);

    const map = new Map();
    if (Array.isArray(adminVendorsDoc?.value)) {
      for (const v of adminVendorsDoc.value) {
        if (v?.id) map.set(v.id, v);
      }
    }
    for (const a of apps) {
      if (!a?.id) continue;
      const p = a.payload || {};
      const name = String(p.businessName || p.fullName || '').trim();
      if (!name) continue;
      const photo =
        p.profilePhoto ||
        p.storePhoto ||
        p.logo ||
        p.onboardingDetails?.profilePhoto ||
        p.onboardingDetails?.storePhoto ||
        '';
      const existing = map.get(a.id) || {};
      map.set(a.id, {
        ...existing,
        id: a.id,
        storeName: existing.storeName || name,
        name: existing.name || name,
        category: existing.category || p.category || '',
        city: existing.city || p.city || '',
        location: existing.location || p.location || p.city || '',
        logo: existing.logo || photo,
        status: existing.status || p.status || 'Active',
        approvalStatus: existing.approvalStatus || p.approvalStatus || a.status || 'Approved',
      });
    }

    res.json({ ok: true, value: Array.from(map.values()) });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Partner Onboarding (Vendor & Rider)
app.post('/api/v1/onboarding/:role', async (req, res) => {
  const { role } = req.params;
  const payload = req.body;
  const id = payload?.id || `${role === 'vendor' ? 'VND' : 'RID'}${Date.now()}`;
  try {
    await PartnerApplication.findOneAndUpdate(
      { id },
      { id, role, status: 'Pending', payload: { ...payload, id } },
      { upsert: true, new: true }
    );
    res.status(201).json({ ok: true, id });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/api/v1/onboarding/applications', async (_req, res) => {
  try {
    const rows = await PartnerApplication.find().sort({ createdAt: -1 }).lean();
    res.json(
      rows.map((r) => ({
        id: r.id,
        role: r.role,
        status: r.status,
        payload: r.payload,
        created_at: r.createdAt,
      }))
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/v1/onboarding/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    const appDoc = await PartnerApplication.findOneAndUpdate(
      { id },
      { status },
      { new: true }
    ).lean();
    if (appDoc?.payload?.email) {
      const mappedStatus = status === 'Approved' ? 'Active' : status === 'Verified' ? 'Verified' : status;
      await AuthAccount.updateOne(
        { email: String(appDoc.payload.email).trim().toLowerCase(), role: appDoc.role },
        { status: mappedStatus }
      );
    }
    res.json({ ok: true, id, status });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.delete('/api/v1/onboarding/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const appDoc = await PartnerApplication.findOne({ id }).lean();
    await PartnerApplication.deleteOne({ id });
    if (appDoc?.payload?.email) {
      await AuthAccount.deleteOne({
        email: String(appDoc.payload.email).trim().toLowerCase(),
        role: appDoc.role,
      });
    }
    res.json({ ok: true, id });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Admin & User Forgot / Reset Password via SMTP (Nodemailer)
const adminResetOtps = new Map();

function createTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

app.post('/api/v1/admin/forgot-password', async (req, res) => {
  const email = (req.body?.email || process.env.SMTP_USER || '').trim();
  if (!email) return res.status(400).json({ ok: false, error: 'Email is required' });

  const otp = String(Math.floor(100000 + Math.random() * 900000));
  adminResetOtps.set(email.toLowerCase(), { otp, expiresAt: Date.now() + 15 * 60 * 1000 });

  try {
    await createTransporter().sendMail({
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

app.post('/api/v1/auth/forgot-password', async (req, res) => {
  const email = (req.body?.email || '').trim();
  const role = req.body?.role || 'customer';
  if (!email) return res.status(400).json({ ok: false, error: 'Email is required' });

  const otp = String(Math.floor(100000 + Math.random() * 900000));
  adminResetOtps.set(`${role}:${email.toLowerCase()}`, { otp, expiresAt: Date.now() + 15 * 60 * 1000 });

  try {
    await createTransporter().sendMail({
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
  const role = (req.body?.role || 'customer').trim().toLowerCase();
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
    const passwordHash = await bcrypt.hash(newPassword, 10);
    await AuthAccount.updateOne({ email, role }, { passwordHash });
  } catch {}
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

function legacySha256(pw) {
  return crypto.createHash('sha256').update(String(pw || '')).digest('hex');
}

function signToken(user) {
  return jwt.sign(
    { id: String(user._id || user.id), email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '30d' }
  );
}

app.post('/api/v1/auth/register', async (req, res) => {
  try {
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

    const existing = await AuthAccount.findOne({ email, role });
    if (existing && role === 'customer') {
      return res.status(409).json({ ok: false, error: 'Account already registered. Please login.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const status = role === 'customer' ? 'Active' : 'Pending';
    const doc = await AuthAccount.findOneAndUpdate(
      { email, role },
      { email, role, name: name || email.split('@')[0], passwordHash, status },
      { upsert: true, new: true }
    ).lean();

    const user = { id: String(doc._id), email: doc.email, role: doc.role, name: doc.name, status: doc.status };
    res.json({ ok: true, user, token: signToken(doc) });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/v1/auth/login', async (req, res) => {
  try {
    const email = (req.body?.email || '').trim().toLowerCase();
    const role = (req.body?.role || 'customer').trim().toLowerCase();
    const password = String(req.body?.password || '');

    const account = await AuthAccount.findOne({ email, role });
    if (!account) {
      return res.status(404).json({ ok: false, notRegistered: true, error: 'Account not registered. Please sign up first.' });
    }

    let valid = false;
    if (account.passwordHash.startsWith('$2')) {
      valid = await bcrypt.compare(password, account.passwordHash);
    } else if (account.passwordHash === legacySha256(password)) {
      valid = true;
      account.passwordHash = await bcrypt.hash(password, 10);
      await account.save();
    }

    if (!valid) {
      return res.status(401).json({ ok: false, error: 'Invalid email or password.' });
    }

    if ((role === 'vendor' || role === 'rider') && account.status !== 'Active' && account.status !== 'Verified') {
      const appCheck = await PartnerApplication.findOne({
        role,
        status: { $in: ['Approved', 'Active', 'Verified'] },
        'payload.email': new RegExp(`^${email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
      }).lean();

      if (appCheck) {
        account.status = role === 'vendor' ? 'Active' : 'Verified';
        await account.save();
      } else {
        return res.status(403).json({ ok: false, pendingApproval: true, status: account.status, error: 'Your account is pending admin approval.' });
      }
    }

    const user = { id: String(account._id), email: account.email, role: account.role, name: account.name, status: account.status };
    res.json({ ok: true, user, token: signToken(account) });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/v1/auth/google', async (req, res) => {
  try {
    const email = (req.body?.email || '').trim().toLowerCase();
    const role = (req.body?.role || 'customer').trim().toLowerCase();

    if (!email || !email.includes('@')) {
      return res.status(400).json({ ok: false, error: 'Valid Google email is required' });
    }
    const account = await AuthAccount.findOne({ email, role });
    if (!account) {
      return res.status(404).json({ ok: false, notRegistered: true, error: 'Account not registered. Please sign up first.' });
    }

    if ((role === 'vendor' || role === 'rider') && account.status !== 'Active' && account.status !== 'Verified') {
      const appCheck = await PartnerApplication.findOne({
        role,
        status: { $in: ['Approved', 'Active', 'Verified'] },
        'payload.email': new RegExp(`^${email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
      }).lean();
      if (appCheck) {
        account.status = role === 'vendor' ? 'Active' : 'Verified';
        await account.save();
      } else {
        return res.status(403).json({ ok: false, pendingApproval: true, status: account.status, error: 'Your account is pending admin approval.' });
      }
    }

    const user = { id: String(account._id), email: account.email, role: account.role, name: account.name, status: account.status };
    res.json({ ok: true, user, token: signToken(account) });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/v1/auth/partner-status', async (req, res) => {
  try {
    const email = (req.body?.email || '').trim().toLowerCase();
    const role = (req.body?.role || '').trim().toLowerCase();
    const status = (req.body?.status || '').trim();
    if (!email || !role || !status) {
      return res.status(400).json({ ok: false, error: 'email, role, and status are required' });
    }
    await AuthAccount.updateOne({ email, role }, { status });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/api/v1/admin/customers', async (_req, res) => {
  try {
    const docs = await AuthAccount.find({ role: 'customer' }).sort({ createdAt: -1 }).lean();
    res.json({
      ok: true,
      customers: docs.map((c) => ({
        id: String(c._id),
        email: c.email,
        name: c.name,
        status: c.status,
        created_at: c.createdAt,
      })),
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

function sendDataUrlImage(res, dataUrl) {
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
    return res.status(404).end();
  }
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) return res.status(404).end();
  const buf = Buffer.from(match[2], 'base64');
  res.setHeader('Content-Type', match[1]);
  res.setHeader('Cache-Control', 'public, max-age=86400');
  return res.send(buf);
}

app.get('/api/v1/media/category/:slug', async (req, res) => {
  try {
    const doc = await Category.findOne({ slug: req.params.slug }).select('image').lean();
    return sendDataUrlImage(res, doc?.image);
  } catch {
    return res.status(404).end();
  }
});

app.get('/api/v1/media/product/:id', async (req, res) => {
  try {
    const doc = await Product.findOne({ id: req.params.id }).select('images').lean();
    return sendDataUrlImage(res, Array.isArray(doc?.images) ? doc.images[0] : '');
  } catch {
    return res.status(404).end();
  }
});

app.get('/api/v1/media/banner/:id', async (req, res) => {
  try {
    const doc = await AppSetting.findOne({ key: 'varahi_admin_banners' }).lean();
    const list = Array.isArray(doc?.value) ? doc.value : [];
    const found = list.find((b) => String(b?.id) === String(req.params.id));
    return sendDataUrlImage(res, found?.image);
  } catch {
    return res.status(404).end();
  }
});

app.post('/api/v1/vendor/products/upsert', async (req, res) => {
  try {
    const p = req.body?.product;
    if (!p?.id) {
      return res.status(400).json({ ok: false, error: 'product.id is required' });
    }
    const pid = String(p.id);
    const existing = await Product.findOne({ id: pid }).select('images').lean();
    let imgs = Array.isArray(p.images) ? p.images : p.image ? [p.image] : [];
    if (typeof imgs[0] === 'string' && imgs[0].startsWith('/api/v1/media/product/')) {
      imgs = existing?.images || imgs;
    }
    await Product.findOneAndUpdate(
      { id: pid },
      {
        id: pid,
        name: String(p.name || 'Product'),
        description: String(p.description || ''),
        category: String(p.category || 'grocery'),
        subcategory: String(p.subcategory || ''),
        vendorId: String(p.vendorId || ''),
        vendorName: String(p.vendorName || ''),
        price: Number(p.price || 0),
        originalPrice: Number(p.originalPrice || p.price || 0),
        variants: p.variants || [],
        specs: p.specs || {},
        stock: Number(p.stock ?? 20),
        available: true,
        approvalStatus: 'Approved',
        isTrending: Boolean(p.isTrending),
        images: imgs,
      },
      { upsert: true }
    );
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

app.delete('/api/v1/vendor/products/:id', async (req, res) => {
  try {
    await Product.deleteOne({ id: String(req.params.id) });
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

// Store endpoints backed by Mongoose collections & AppSetting
app.get('/api/v1/store/:key', async (req, res) => {
  try {
    if (req.params.key === 'varahi_vendor_products') {
      const prodRows = await Product.find().sort({ createdAt: -1 }).lean();
      return res.json({
        ok: true,
        value: prodRows.map((r) => {
          const rawImgs = Array.isArray(r.images) ? r.images : [];
          const ver = new Date(r.updatedAt || Date.now()).getTime();
          const lightImgs = rawImgs.map((img, idx) =>
            idx === 0 && typeof img === 'string' && img.startsWith('data:image/') && img.length > 1000
              ? `/api/v1/media/product/${encodeURIComponent(r.id)}?v=${ver}`
              : img
          );
          return {
            id: r.id,
            name: r.name,
            description: r.description || '',
            category: r.category,
            subcategory: r.subcategory || '',
            vendorId: r.vendorId || '',
            vendorName: r.vendorName || '',
            price: Number(r.price || 0),
            originalPrice: Number(r.originalPrice || r.price || 0),
            variants: r.variants || [],
            specs: r.specs || {},
            stock: Number(r.stock ?? 0),
            images: lightImgs,
            rating: Number(r.rating ?? 4.7),
            reviewCount: Number(r.reviewCount ?? 0),
            isPopular: r.isPopular ?? true,
            isTrending: Boolean(r.isTrending),
            highlights: [],
            reviews: [],
            brand: r.vendorName || 'VARAHI',
            deliveryEta: 'Same Day Delivery',
          };
        }),
      });
    }

    if (req.params.key === 'varahi_admin_categories') {
      const catRows = await Category.find().sort({ createdAt: 1 }).lean();
      return res.json({
        ok: true,
        value: catRows.map((r) => {
          const ver = new Date(r.updatedAt || Date.now()).getTime();
          const img =
            typeof r.image === 'string' && r.image.startsWith('data:image/') && r.image.length > 1000
              ? `/api/v1/media/category/${encodeURIComponent(r.slug)}?v=${ver}`
              : r.image || '';
          return {
            id: r.id,
            slug: r.slug,
            name: r.name,
            shortName: r.shortName || r.name,
            description: r.description || '',
            image: img,
            status: r.status || 'Enabled',
            enabled: r.status !== 'Disabled',
            subcategories: Array.isArray(r.subcategories) ? r.subcategories : [],
            itemCount: 'Active',
            accentText: 'text-brand-700',
            badge: '',
            bgGradient: 'from-brand-50 to-purple-50',
          };
        }),
      });
    }

    if (req.params.key === 'varahi_admin_banners') {
      const doc = await AppSetting.findOne({ key: 'varahi_admin_banners' }).lean();
      const list = Array.isArray(doc?.value) ? doc.value : null;
      if (!list) return res.json({ ok: true, value: null });
      return res.json({
        ok: true,
        value: list.map((b) => ({
          ...b,
          image:
            typeof b?.image === 'string' && b.image.startsWith('data:image/') && b.image.length > 1000
              ? `/api/v1/media/banner/${encodeURIComponent(b.id)}?v=${b._v || 1}`
              : b?.image || '',
        })),
      });
    }

    const doc = await AppSetting.findOne({ key: req.params.key }).lean();
    res.json({ ok: true, value: doc ? doc.value : null });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.put('/api/v1/store/:key', async (req, res) => {
  try {
    const { key } = req.params;
    const value = req.body?.value ?? null;

    if (key === 'varahi_vendor_products' && Array.isArray(value)) {
      const existingRows = await Product.find().select('id images').lean();
      const existingImgMap = new Map(existingRows.map((r) => [r.id, r.images]));
      const ids = [];
      for (const p of value) {
        if (!p?.id) continue;
        const pid = String(p.id);
        ids.push(pid);
        let imgs = Array.isArray(p.images) ? p.images : p.image ? [p.image] : [];
        if (typeof imgs[0] === 'string' && imgs[0].startsWith('/api/v1/media/product/')) {
          imgs = existingImgMap.get(pid) || imgs;
        }
        await Product.findOneAndUpdate(
          { id: pid },
          {
            id: pid,
            name: String(p.name || 'Product'),
            description: String(p.description || ''),
            category: String(p.category || 'grocery'),
            subcategory: String(p.subcategory || ''),
            vendorId: String(p.vendorId || ''),
            vendorName: String(p.vendorName || ''),
            price: Number(p.price || 0),
            originalPrice: Number(p.originalPrice || p.price || 0),
            variants: p.variants || [],
            specs: p.specs || {},
            stock: Number(p.stock ?? 20),
            available: true,
            approvalStatus: 'Approved',
            isTrending: Boolean(p.isTrending),
            images: imgs,
          },
          { upsert: true }
        );
      }
      if (ids.length > 0) {
        await Product.deleteMany({ id: { $nin: ids } });
      }
      return res.json({ ok: true });
    }

    if (key === 'varahi_admin_categories' && Array.isArray(value)) {
      const existingCats = await Category.find().select('slug image').lean();
      const existingCatImg = new Map(existingCats.map((c) => [c.slug, c.image]));
      const slugs = [];
      for (const c of value) {
        const slug = String(c.slug || c.name || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
        if (!slug) continue;
        slugs.push(slug);
        let img = String(c.image || '');
        if (img.startsWith('/api/v1/media/category/')) {
          img = existingCatImg.get(slug) || img;
        }
        await Category.findOneAndUpdate(
          { slug },
          {
            id: String(c.id || slug),
            slug,
            name: String(c.name || slug),
            shortName: String(c.shortName || c.name || slug),
            description: String(c.description || ''),
            image: img,
            status: c.enabled === false || c.status === 'Disabled' ? 'Disabled' : 'Enabled',
            enabled: c.enabled !== false && c.status !== 'Disabled',
            subcategories: Array.isArray(c.subcategories) ? c.subcategories : [],
          },
          { upsert: true }
        );
      }
      if (slugs.length > 0) {
        await Category.deleteMany({ slug: { $nin: slugs } });
      }
      return res.json({ ok: true });
    }

    if (key === 'varahi_admin_banners' && Array.isArray(value)) {
      const existingDoc = await AppSetting.findOne({ key: 'varahi_admin_banners' }).lean();
      const existingMap = new Map(
        (Array.isArray(existingDoc?.value) ? existingDoc.value : []).map((b) => [String(b?.id), b])
      );
      const nextBanners = value.map((b) => {
        const prev = existingMap.get(String(b?.id));
        const img =
          typeof b?.image === 'string' && b.image.startsWith('/api/v1/media/banner/')
            ? prev?.image || b.image
            : b?.image || '';
        const changed = prev?.image !== img;
        return { ...b, image: img, _v: changed ? Date.now() : prev?._v || Date.now() };
      });
      await AppSetting.findOneAndUpdate(
        { key },
        { key, value: nextBanners },
        { upsert: true }
      );
      return res.json({ ok: true });
    }

    await AppSetting.findOneAndUpdate(
      { key },
      { key, value },
      { upsert: true }
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`VARAHI MongoDB Backend running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize MongoDB database:', err);
    process.exit(1);
  });

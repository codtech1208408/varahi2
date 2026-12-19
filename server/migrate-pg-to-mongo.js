import pg from 'pg';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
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

const { Pool } = pg;

async function migrate() {
  await connectDB();
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });

  const safeQuery = async (sql) => {
    try {
      const { rows } = await pool.query(sql);
      return rows;
    } catch {
      return [];
    }
  };

  const cats = await safeQuery('SELECT * FROM categories');
  for (const r of cats) {
    await Category.findOneAndUpdate(
      { slug: r.slug },
      {
        id: r.id,
        slug: r.slug,
        name: r.name,
        shortName: r.name,
        description: r.description || '',
        image: r.image || '',
        status: r.status || 'Enabled',
        enabled: r.status !== 'Disabled',
        subcategories: Array.isArray(r.subcategories) ? r.subcategories : [],
      },
      { upsert: true }
    );
  }
  console.log(`Migrated categories: ${cats.length}`);

  const prods = await safeQuery('SELECT * FROM products');
  for (const r of prods) {
    await Product.findOneAndUpdate(
      { id: r.id },
      {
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
        available: r.available ?? true,
        approvalStatus: r.approval_status || 'Approved',
        images: r.image ? [r.image] : [],
      },
      { upsert: true }
    );
  }
  console.log(`Migrated products: ${prods.length}`);

  const apps = await safeQuery('SELECT * FROM partner_applications');
  for (const r of apps) {
    await PartnerApplication.findOneAndUpdate(
      { id: r.id },
      { id: r.id, role: r.role, status: r.status || 'Pending', payload: r.payload },
      { upsert: true }
    );
  }
  console.log(`Migrated partner_applications: ${apps.length}`);

  const auths = await safeQuery('SELECT * FROM auth_accounts');
  for (const r of auths) {
    await AuthAccount.findOneAndUpdate(
      { email: String(r.email).toLowerCase(), role: r.role },
      {
        email: String(r.email).toLowerCase(),
        role: r.role || 'customer',
        name: r.name || '',
        passwordHash: r.password_hash,
        status: r.status || 'Active',
      },
      { upsert: true }
    );
  }
  console.log(`Migrated auth_accounts: ${auths.length}`);

  const store = await safeQuery('SELECT * FROM app_store');
  for (const r of store) {
    if (r.key === 'varahi_vendor_products' || r.key === 'varahi_admin_categories') continue;
    await AppSetting.findOneAndUpdate(
      { key: r.key },
      { key: r.key, value: r.value },
      { upsert: true }
    );
  }
  console.log(`Migrated app_store keys: ${store.length}`);

  const orders = await safeQuery('SELECT * FROM orders');
  for (const r of orders) {
    await Order.findOneAndUpdate(
      { id: r.id },
      {
        id: r.id,
        customerId: r.customer_id || '',
        customerName: r.customer_name || 'Guest',
        vendorName: r.vendor_name || '',
        riderName: r.rider_name || '',
        items: r.items || [],
        totalAmount: Number(r.total_amount || 0),
        paymentMethod: r.payment_method || 'UPI',
        paymentStatus: r.payment_status || 'Paid',
        status: r.status || 'New',
        deliveryAddress: r.delivery_address || '',
      },
      { upsert: true }
    );
  }
  console.log(`Migrated orders: ${orders.length}`);

  const simpleTables = [
    ['customers', Customer],
    ['vendors', Vendor],
    ['riders', Rider],
    ['banners', Banner],
    ['coupons', Coupon],
    ['offers', Offer],
  ];
  for (const [tbl, Model] of simpleTables) {
    const rows = await safeQuery(`SELECT * FROM ${tbl}`);
    for (const r of rows) {
      const filter = tbl === 'coupons' ? { code: r.code } : { id: r.id };
      await Model.findOneAndUpdate(filter, r, { upsert: true });
    }
    console.log(`Migrated ${tbl}: ${rows.length}`);
  }

  await pool.end();
  process.exit(0);
}

migrate().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});

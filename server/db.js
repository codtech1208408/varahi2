import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      image TEXT DEFAULT '',
      status TEXT DEFAULT 'Enabled',
      subcategories JSONB DEFAULT '[]'::jsonb,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      category TEXT NOT NULL,
      subcategory TEXT DEFAULT '',
      vendor_id TEXT DEFAULT '',
      vendor_name TEXT DEFAULT '',
      price NUMERIC NOT NULL DEFAULT 0,
      discount_price NUMERIC NOT NULL DEFAULT 0,
      variants TEXT DEFAULT 'Standard',
      stock INTEGER NOT NULL DEFAULT 0,
      available BOOLEAN DEFAULT true,
      approval_status TEXT DEFAULT 'Approved',
      image TEXT DEFAULT '',
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT DEFAULT '',
      phone TEXT DEFAULT '',
      status TEXT DEFAULT 'Active',
      total_orders INTEGER DEFAULT 0,
      total_spent NUMERIC DEFAULT 0,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS vendors (
      id TEXT PRIMARY KEY,
      business_name TEXT NOT NULL,
      owner_name TEXT DEFAULT '',
      email TEXT DEFAULT '',
      phone TEXT DEFAULT '',
      category TEXT DEFAULT '',
      status TEXT DEFAULT 'Active',
      commission_rate NUMERIC DEFAULT 10,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS riders (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT DEFAULT '',
      vehicle_type TEXT DEFAULT 'Bike',
      kyc_status TEXT DEFAULT 'Pending',
      online BOOLEAN DEFAULT false,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      customer_id TEXT DEFAULT '',
      customer_name TEXT NOT NULL,
      vendor_name TEXT DEFAULT '',
      rider_name TEXT DEFAULT '',
      items JSONB DEFAULT '[]'::jsonb,
      total_amount NUMERIC NOT NULL DEFAULT 0,
      payment_method TEXT DEFAULT 'UPI',
      payment_status TEXT DEFAULT 'Paid',
      status TEXT DEFAULT 'New',
      delivery_address TEXT DEFAULT '',
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS banners (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      image TEXT DEFAULT '',
      redirect_link TEXT DEFAULT '/',
      display_order INTEGER DEFAULT 1,
      enabled BOOLEAN DEFAULT true,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS coupons (
      code TEXT PRIMARY KEY,
      discount_type TEXT DEFAULT 'Percent',
      discount_value NUMERIC DEFAULT 10,
      min_order NUMERIC DEFAULT 0,
      max_discount NUMERIC DEFAULT 0,
      usage_limit INTEGER DEFAULT 100,
      used_count INTEGER DEFAULT 0,
      validity TEXT DEFAULT '',
      active BOOLEAN DEFAULT true
    );

    CREATE TABLE IF NOT EXISTS offers (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      discount_label TEXT DEFAULT '',
      target_type TEXT DEFAULT 'Category',
      target_name TEXT DEFAULT '',
      validity TEXT DEFAULT '',
      active BOOLEAN DEFAULT true
    );

    CREATE TABLE IF NOT EXISTS partner_applications (
      id TEXT PRIMARY KEY,
      role TEXT NOT NULL,
      status TEXT DEFAULT 'Pending',
      payload JSONB NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);
}

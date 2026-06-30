const { Pool } = require("pg");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

// Determine if we need SSL (required for Railway, Render, Supabase, etc.)
const useSSL =
  process.env.DATABASE_URL && !process.env.DATABASE_URL.includes("localhost");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: useSSL
    ? {
        rejectUnauthorized: false,
      }
    : false,
});

async function seedDatabase() {
  console.log("Starting database initialization...");
  if (!process.env.DATABASE_URL) {
    console.error("ERROR: DATABASE_URL environment variable is missing.");
    process.exit(1);
  }

  try {
    const sqlPath = path.join(__dirname, "db", "migrations.sql");
    console.log(`Reading SQL from ${sqlPath}`);
    const sql = fs.readFileSync(sqlPath, "utf-8");

    console.log("Connecting to the database...");
    const client = await pool.connect();

    try {
      // Check if the 'users' table already exists to avoid re-running the schema
      const checkRes = await client.query(`
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_schema = 'public' AND table_name = 'users'
        );
      `);

      if (checkRes.rows[0].exists) {
        console.log("✅ Database schema already exists. Skipping migrations.");
      } else {
        console.log("Executing migrations (this may take a moment)...");
        await client.query(sql);
        console.log("✅ Database schema initialized successfully.");
      }
    } catch (queryErr) {
      console.error("❌ Error executing SQL:", queryErr);
    } finally {
      client.release();
    }
  } catch (err) {
    console.error("❌ Error connecting to database or reading file:", err);
  } finally {
    await pool.end();
    console.log("Database connection closed.");
    process.exit(0);
  }
}

seedDatabase();

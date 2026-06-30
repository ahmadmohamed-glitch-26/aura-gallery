const { Pool } = require("pg");
require("dotenv").config();

// التعديل هنا: لو الرابط مش localhost يبقى إحنا على ريندر ومحتاجين SSL فوراً
const useSSL =
  process.env.DATABASE_URL && !process.env.DATABASE_URL.includes("localhost");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: useSSL
    ? {
        rejectUnauthorized: false, // التخطّي الإجباري لشهادة سوبابيز على ريندر
      }
    : false,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on("connect", () => {
  console.log("PostgreSQL database pool connected successfully.");
});

pool.on("error", (err) => {
  console.error("Unexpected error on idle PostgreSQL client", err);
  process.exit(-1);
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
};

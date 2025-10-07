import { Sequelize } from "sequelize";
import dotenv from "dotenv";
dotenv.config();

export const sequelize = new Sequelize(process.env.PG_URI, {
  dialect: "postgres",
  logging: false,
});

export async function connectDB() {
  try {
    await sequelize.authenticate();
    console.log("✅ Sequelize connected to PostgreSQL");
  } catch (err) {
    console.error("❌ Database connection error:", err);
  }
}

import pkg from "pg";
const { Client } = pkg;

const client = new Client({
  connectionString: "postgresql://localhost:5432/leftover_recipe_finder"
});

client.connect()
  .then(() => {
    console.log("✅ Connected to PostgreSQL!");
    return client.end();
  })
  .catch(err => console.error("❌ Connection error:", err));

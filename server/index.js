import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fetch from "node-fetch";
import { connectDB, sequelize } from "./db.js";
import { User, Ingredient } from "./models/User.js";
import authRoutes from "./routes/authRoutes.js";
import { verifyToken } from "./middleware/authMiddleware.js"; // 👈 optional, for later use


dotenv.config();
connectDB();

sequelize.sync({ force: true }).then(() => {
  console.log("🧱 Tables dropped and recreated with new schema");
});


const app = express();

// 🧠 Enable CORS for frontend
app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "DELETE", "PUT", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

app.use(express.json());

app.use("/api", authRoutes);

const PORT = process.env.PORT || 3001;

// ✅ Root route
app.get("/", (req, res) => {
  res.send("✅ Recipe Finder Backend is running!");
});

// 🍲 Get recipes from Spoonacular
app.get("/api/recipes", async (req, res) => {
  try {
    const { ingredients: rawIngredients, user, maxMissing } = req.query;
    let ingredientsList = [];

    // 🧠 STEP 1 — Decide which ingredients to use
    if (rawIngredients) {
      ingredientsList = rawIngredients
        .split(",")
        .map((i) => i.trim().toLowerCase())
        .filter(Boolean);
    } else if (user) {
      const dbUser = await User.findOne({
        where: { username: user },
        include: Ingredient,
      });
      if (dbUser && dbUser.Ingredients.length > 0) {
        ingredientsList = dbUser.Ingredients.map((i) => i.name);
      }
    }

    if (ingredientsList.length === 0) {
      return res
        .status(400)
        .json({ error: "No ingredients provided or found in database" });
    }

    console.log("📦 Ingredients used:", ingredientsList);

    // 🧠 STEP 2 — Build Spoonacular URL
    const apiKey = process.env.SPOONACULAR_API_KEY;
    if (!apiKey) {
      console.error("❌ No Spoonacular API key found in .env!");
      return res.status(500).json({ error: "Missing Spoonacular API key" });
    }

    const url = `https://api.spoonacular.com/recipes/findByIngredients?ingredients=${encodeURIComponent(
      ingredientsList.join(",")
    )}&number=10&apiKey=${apiKey}`;

    console.log("🌍 Fetching:", url);

    // 🧠 STEP 3 — Fetch and parse results
    const response = await fetch(url);
    console.log("📡 Spoonacular status:", response.status);
    const data = await response.json();
    console.log(
      "📦 API returned:",
      Array.isArray(data) ? data.length + " recipes" : data
    );

    if (!Array.isArray(data)) {
      console.error("❌ Unexpected API response:", data);
      return res
        .status(500)
        .json({ error: "Invalid response from Spoonacular" });
    }

    // 🧠 STEP 4 — Filter recipes by missing ingredient count
    const allowedMissing = Number.isFinite(Number(maxMissing))
      ? Number(maxMissing)
      : 10; // default: allow up to 3 missing ingredients

    const filtered = data.filter(
      (recipe) => (recipe.missedIngredientCount ?? 0) <= allowedMissing
    );

    console.log(`🍝 Filtered recipes sent: ${filtered.length}`);
    res.json(filtered);
  } catch (error) {
    console.error("❌ Recipe fetch error:", error);
    res.status(500).json({ error: "Failed to fetch recipes" });
  }
});

// 🥦 Ingredients API
app.get("/api/ingredients/:username", async (req, res) => {
  const { username } = req.params;
  const user = await User.findOne({ where: { username }, include: Ingredient });
  if (!user) return res.json([]);
  res.json(user.Ingredients.map((i) => i.name));
});

app.post("/api/ingredients/:username", async (req, res) => {
  const { username } = req.params;
  const { ingredient } = req.body;
  if (!ingredient) return res.status(400).json({ error: "Missing ingredient" });

  let user = await User.findOne({ where: { username } });
  if (!user) user = await User.create({ username });

  await Ingredient.create({ name: ingredient.toLowerCase(), UserId: user.id });

  const ingredients = await Ingredient.findAll({ where: { UserId: user.id } });
  res.json(ingredients.map((i) => i.name));
});

app.delete("/api/ingredients/:username", async (req, res) => {
  const { username } = req.params;
  const { ingredient } = req.body;
  const user = await User.findOne({ where: { username } });
  if (!user) return res.status(404).json({ error: "User not found" });

  await Ingredient.destroy({
    where: { name: ingredient.toLowerCase(), UserId: user.id },
  });
  const ingredients = await Ingredient.findAll({ where: { UserId: user.id } });
  res.json(ingredients.map((i) => i.name));
});

app
  .listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
  })
  .on("error", (err) => {
    console.error("❌ Failed to start server:", err);
  });

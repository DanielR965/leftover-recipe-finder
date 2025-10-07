import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function App() {
    const [ingredients, setIngredients] = useState([])
    const [input, setInput] = useState("")
    const [recipes, setRecipes] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const [maxMissing, setMaxMissing] = useState(10)
    const navigate = useNavigate();

    // ✅ Get current logged-in user
    const USERNAME = localStorage.getItem("username");
  
    // Load ingredients from backend when app starts
    useEffect(() => {
      console.log("🧠 useEffect triggered — loading ingredients...");
    
      async function loadIngredients() {
        try {
          const url = `http://localhost:3001/api/ingredients/${USERNAME}`;
          console.log("🌍 About to fetch:", url);
          const res = await fetch(url);
          console.log("📡 Got response object:", res);
          const data = await res.json();
          console.log("🍳 Loaded ingredients from backend:", data);
          setIngredients(data);
        } catch (err) {
          console.error("❌ Failed to load ingredients:", err);
        }
      }
    
      loadIngredients();
    }, []);
  
    // Add ingredient
    const handleAddIngredient = async (e) => {
      if (e.key === "Enter" && input.trim()) {
        e.preventDefault();
        const newIngredient = input.trim();
        setInput("");
  
        try {
          const res = await fetch(`http://localhost:3001/api/ingredients/${USERNAME}`, {
            method: "POST",
              headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ingredient: newIngredient }),
          });
          const data = await res.json();
          setIngredients(data);
        } catch (err) {
          console.error("Failed to add ingredient:", err);
        }
      }
    };
  
    // Remove ingredient
    const handleRemoveIngredient = async (i) => {
      const ingredientToRemove = ingredients[i];
      try {
        const res = await fetch(`http://localhost:3001/api/ingredients/${USERNAME}`, {
          method: "DELETE",
        headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ingredient: ingredientToRemove }),
        });
        const data = await res.json();
        setIngredients(data);
      } catch (err) {
        console.error("Failed to remove ingredient:", err);
      }
    };
  
    const handleSearch = async () => {
      if (ingredients.length === 0) return;
    
      setLoading(true);
      setError("");
      setRecipes([]);
    
      try {
        const response = await fetch(
          `http://localhost:3001/api/recipes?user=${USERNAME}&maxMissing=${maxMissing}`
        );
      
        if (!response.ok) throw new Error(`Error: ${response.status}`);
    
        const data = await response.json();
        console.log("🍝 Recipes from backend:", data);
  
    
        if (Array.isArray(data)) {
          if (data.length === 0) {
            setError("No recipes found. Try different ingredients.");
          } else {
            setRecipes(data);
            setError("");
          }
        } else {
          throw new Error("Unexpected API response");
        }
      } catch (err) {
        setError("Failed to fetch recipes. Please try again.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
  
    return (
      <>
      {/* Header Bar */}
      <header className="w-full bg-white/80 backdrop-blur-md shadow-sm fixed top-0 left-0 z-10">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-6 py-4">
          <h1 className="text-2xl font-extrabold text-orange-600 flex items-center gap-2">
            🍲 <span className="tracking-tight">Leftover Recipe Finder</span>
          </h1>
          <nav className="flex items-center gap-4">
            {/* 🍱 Saved Recipes button → navigates to Saved Recipes page */}
            <button
                onClick={() => navigate("/saved")}
                className="text-orange-700 font-semibold hover:text-orange-900 bg-orange-100 hover:bg-orange-200 px-4 py-2 rounded-full transition"
            >
                Saved Recipes
            </button>
            <button
            onClick={() => navigate("/history")}
                className="text-orange-700 font-semibold hover:text-orange-900 bg-orange-100 hover:bg-orange-200 px-4 py-2 rounded-full transition"
            >
                History
            </button>

            {/* 🔴 Logout button */}
            <button
                onClick={() => {
                    localStorage.removeItem("username");
                    localStorage.removeItem("savedRecipes");
                    window.location.href = "/login";
                }}
                className="text-red-700 font-semibold hover:text-red-900 bg-red-100 hover:bg-red-200 px-4 py-2 rounded-full transition"
            >
                Logout
            </button>
          </nav>
        </div>
      </header>
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-yellow-50 to-amber-100 flex flex-col items-center py-10 px-4 pt-28">
        <h1 className="text-4xl md:text-5xl font-extrabold text-orange-600 mb-8 drop-shadow-sm">
          🍴 Leftover Recipe Finder
        </h1>
  
        {/* Search box area */}
        <div className="bg-white rounded-3xl shadow-lg p-6 w-full max-w-md">
          {/* Ingredient tags */}
          <div className="flex flex-wrap gap-2 mb-4">
            {ingredients.map((ing, i) => (
              <span
                key={i}
                className="bg-orange-200 text-orange-800 px-3 py-1 rounded-full text-sm flex items-center shadow-sm"
              >
                {ing}
                <button
                  onClick={() => handleRemoveIngredient(i)}
                  className="ml-2 text-orange-700 hover:text-red-500"
                >
                  ✕
                </button>
              </span>
            ))}
          </div>
  
          {/* Input */}
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleAddIngredient}
            placeholder="Add an ingredient and press Enter"
            className="w-full border border-orange-300 rounded-xl p-3 mb-4 focus:ring-2 focus:ring-orange-400 focus:outline-none"
          />
  
          {/* Missing Ingredients Slider */}
          <div className="mb-6 text-center">
           <label
              htmlFor="missingRange"
              className="block text-sm font-semibold text-orange-700 mb-2"
            >
              Allow up to{" "}
              <span className="text-orange-600 font-bold">{maxMissing}</span> missing ingredients
            </label>
  
            <input
              id="missingRange"
              type="range"
              min="0"
              max="15"
              step="1"
              value={maxMissing}
              onChange={(e) => setMaxMissing(Number(e.target.value))}
              className="w-full h-2 bg-gradient-to-r from-yellow-300 via-orange-400 to-orange-500 rounded-lg appearance-none cursor-pointer transition-all duration-200 hover:scale-[1.02]"
            />
          </div>
  
  
          {/* Search Button */}
          <button
            onClick={handleSearch}
            className="flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-3 rounded-xl shadow-md w-full transition disabled:bg-gray-400"
            disabled={loading}
          >
            {loading ? (
              <>
                {loading ? "Searching..." : "Search Recipes"}
              </>
            ) : (
              "Search Recipes"
            )}
          </button>
  
          {error && (
            <p className="text-red-600 mt-4 text-center">{error}</p>
          )}
        </div>
  
        {/* Recipes grid */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-6xl">
          {recipes.map((recipe) => (
            <div
              key={recipe.id}
              className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition-transform transform hover:-translate-y-1"
            >
              <img
                src={recipe.image}
                alt={recipe.title}
                className="w-full h-48 object-cover"
              />
              <div className="p-4">
                <h2 className="text-lg font-semibold text-gray-800 mb-2 truncate">
                  {recipe.title}
                </h2>
  
                {/* Ingredients summary */}
                <div className="text-sm mb-3">
                  <p className="text-green-700 font-semibold">You have:</p>
                  <ul className="list-disc list-inside text-green-600">
                    {recipe.usedIngredients.map((ing) => (
                      <li key={ing.id}>{ing.original}</li>
                    ))}
                  </ul>
  
                  <p className="text-red-700 font-semibold mt-2">Missing:</p>
                  <ul className="list-disc list-inside text-red-600">
                    {recipe.missedIngredients.map((ing) => (
                      <li key={ing.id}>{ing.original}</li>
                    ))}
                  </ul>
                </div>
  
                {/* Buttons */}
                <div className="flex gap-2 mt-2">
                  <a
                    href={`https://spoonacular.com/recipes/${recipe.title
                      .toLowerCase()
                      .replace(/ /g, "-")}-${recipe.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-orange-500 hover:bg-orange-600 text-white px-3 py-2 rounded-lg text-sm"
                  >
                    View Recipe
                  </a>
                  <button
                    onClick={() => {
                      const saved = JSON.parse(localStorage.getItem("savedRecipes")) || []
                      if (!saved.find((r) => r.id === recipe.id)) {
                        saved.push({ id: recipe.id, title: recipe.title, image: recipe.image })
                        localStorage.setItem("savedRecipes", JSON.stringify(saved))
                      }
                    }}
                    className="bg-green-500 hover:bg-green-600 text-white px-3 py-2 rounded-lg text-sm"
                  >
                    Save
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      </>
    )
  }
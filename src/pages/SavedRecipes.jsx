import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function SavedRecipes() {
  const [saved, setSaved] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("savedRecipes")) || [];
    setSaved(stored);
  }, []);

  const handleRemove = (id) => {
    const updated = saved.filter((r) => r.id !== id);
    setSaved(updated);
    localStorage.setItem("savedRecipes", JSON.stringify(updated));
  };

  const handleMadeIt = (recipe) => {
    // Save to history (will make History page later)
    const history = JSON.parse(localStorage.getItem("history")) || [];
    history.push({ ...recipe, madeAt: new Date().toISOString() });
    localStorage.setItem("history", JSON.stringify(history));

    // Optional: remove from saved list after marking as made
    handleRemove(recipe.id);
    alert(`✅ Added "${recipe.title}" to your history!`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-yellow-50 to-amber-100 p-6 pt-28">
      <header className="w-full bg-white/80 backdrop-blur-md shadow-sm fixed top-0 left-0 z-10">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-6 py-4">
          <h1
            onClick={() => navigate("/home")}
            className="text-2xl font-extrabold text-orange-600 cursor-pointer"
          >
            🍲 Saved Recipes
          </h1>
          <button
            onClick={() => navigate("/home")}
            className="text-orange-700 font-semibold hover:text-orange-900 bg-orange-100 hover:bg-orange-200 px-4 py-2 rounded-full transition"
          >
            Back to Home
          </button>
        </div>
      </header>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-6xl mx-auto">
        {saved.length === 0 ? (
          <p className="text-center text-gray-600 col-span-full text-lg">
            You haven’t saved any recipes yet!
          </p>
        ) : (
          saved.map((recipe) => (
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
                <h2 className="text-lg font-semibold text-gray-800 mb-3 truncate">
                  {recipe.title}
                </h2>

                <div className="flex flex-col gap-2">
                  <a
                    href={`https://spoonacular.com/recipes/${recipe.title
                      .toLowerCase()
                      .replace(/ /g, "-")}-${recipe.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-orange-500 hover:bg-orange-600 text-white px-3 py-2 rounded-lg text-sm text-center"
                  >
                    View Recipe
                  </a>

                  <button
                    onClick={() => handleMadeIt(recipe)}
                    className="bg-green-500 hover:bg-green-600 text-white px-3 py-2 rounded-lg text-sm"
                  >
                    I made this!
                  </button>

                  <button
                    onClick={() => handleRemove(recipe.id)}
                    className="bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded-lg text-sm"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

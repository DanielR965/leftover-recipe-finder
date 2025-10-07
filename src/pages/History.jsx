import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function History() {
  const [history, setHistory] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("history")) || [];
    // Sort newest → oldest
    stored.sort((a, b) => new Date(b.madeAt) - new Date(a.madeAt));
    setHistory(stored);
  }, []);

  const handleRemove = (id) => {
    const updated = history.filter((r) => r.id !== id);
    setHistory(updated);
    localStorage.setItem("history", JSON.stringify(updated));
  };

  // 🧮 Stats section logic
  const totalMeals = history.length;
  const mostRecent = history[0];
  const lastDate = mostRecent
    ? new Date(mostRecent.madeAt).toLocaleDateString()
    : "—";

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-yellow-50 to-amber-100 p-6 pt-28">
      {/* Header */}
      <header className="w-full bg-white/80 backdrop-blur-md shadow-sm fixed top-0 left-0 z-10">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-6 py-4">
          <h1
            onClick={() => navigate("/home")}
            className="text-2xl font-extrabold text-orange-600 cursor-pointer"
          >
            🍴 Recipe History
          </h1>
          <div className="flex gap-3">
            <button
              onClick={() => navigate("/home")}
              className="text-orange-700 font-semibold hover:text-orange-900 bg-orange-100 hover:bg-orange-200 px-4 py-2 rounded-full transition"
            >
              Home
            </button>
          </div>
        </div>
      </header>

      {/* Stats Section */}
      <div className="max-w-6xl mx-auto mt-8 mb-10">
        <div className="bg-white/90 shadow-md rounded-2xl p-6 flex flex-col sm:flex-row justify-between items-center gap-4 border border-orange-100">
          <div className="flex flex-col items-center sm:items-start">
            <h2 className="text-xl font-bold text-orange-700 mb-2">
              🍽️ Your Cooking Stats
            </h2>
            <p className="text-gray-700">
              You’ve made <span className="font-semibold">{totalMeals}</span>{" "}
              {totalMeals === 1 ? "meal" : "meals"} so far.
            </p>
            {mostRecent && (
              <p className="text-gray-700">
                Last recipe:{" "}
                <span className="font-semibold text-orange-700">
                  {mostRecent.title}
                </span>{" "}
                on <span className="font-medium">{lastDate}</span>
              </p>
            )}
          </div>

          {totalMeals > 0 && (
            <button
              onClick={() => {
                localStorage.removeItem("history");
                setHistory([]);
              }}
              className="bg-red-100 hover:bg-red-200 text-red-700 font-semibold px-4 py-2 rounded-full transition"
            >
              Clear History
            </button>
          )}
        </div>
      </div>

      {/* Recipe History Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-6xl mx-auto">
        {history.length === 0 ? (
          <p className="text-center text-gray-600 col-span-full text-lg">
            You haven’t marked any recipes as made yet!
          </p>
        ) : (
          history.map((recipe) => (
            <div
              key={recipe.id + recipe.madeAt}
              className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition-transform transform hover:-translate-y-1"
            >
              <img
                src={recipe.image}
                alt={recipe.title}
                className="w-full h-48 object-cover"
              />
              <div className="p-4">
                <h2 className="text-lg font-semibold text-gray-800 mb-1 truncate">
                  {recipe.title}
                </h2>
                <p className="text-sm text-gray-500 mb-3">
                  Made on {new Date(recipe.madeAt).toLocaleString()}
                </p>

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

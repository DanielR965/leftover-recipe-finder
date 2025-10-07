import { useState, useEffect } from "react"

export default function SavedRecipes() {
  const [saved, setSaved] = useState([])

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("savedRecipes")) || []
    setSaved(stored)
  }, [])

  return (
    <div className="flex flex-col items-center p-6">
      <h1 className="text-2xl font-bold mb-6">Saved Recipes</h1>
      {saved.length === 0 ? (
        <p>No saved recipes yet.</p>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {saved.map((recipe) => (
            <div key={recipe.id} className="p-4 border rounded bg-white shadow w-72">
              <h2 className="font-bold">{recipe.title}</h2>
              <img src={recipe.image} alt={recipe.title} className="mt-2 rounded" />
              <a
                href={`https://spoonacular.com/recipes/${recipe.title
                  .toLowerCase()
                  .replace(/ /g, "-")}-${recipe.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                View Full Recipe
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

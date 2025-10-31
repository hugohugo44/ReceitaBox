const recipeForm = document.getElementById('recipeForm');
const recipeList = document.getElementById('recipeList');

// 🔹 Carrega todas as receitas
async function loadRecipes() {
  const res = await fetch('/recipes');
  const recipes = await res.json();
  recipeList.innerHTML = '';

  recipes.forEach(r => {
    const li = document.createElement('li');
    li.innerHTML = `
      <h3>${r.title}</h3>
      <p><strong>Ingredientes:</strong> ${r.ingredients}</p>
      <p><strong>Modo de preparo:</strong> ${r.instructions}</p>
      <button onclick="deleteRecipe(${r.id})">Excluir</button>
    `;
    recipeList.appendChild(li);
  });
}

// 🔹 Adiciona uma nova receita
recipeForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const recipe = {
    title: document.getElementById('title').value,
    ingredients: document.getElementById('ingredients').value,
    instructions: document.getElementById('instructions').value
  };

  await fetch('/recipes', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(recipe)
  });

  recipeForm.reset();
  loadRecipes();
});

// 🔹 Exclui uma receita
async function deleteRecipe(id) {
  await fetch(`/recipes/${id}`, { method: 'DELETE' });
  loadRecipes();
}

// Carrega ao abrir
loadRecipes();

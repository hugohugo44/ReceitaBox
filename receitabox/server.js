// server.js
const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// --- Helpers de banco
function runAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
}
function allAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}
function getAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

// --- Endpoints REST

// GET /recipes?q=
app.get('/recipes', async (req, res) => {
  try {
    const q = req.query.q;
    let rows;
    if (q) {
      const like = `%${q}%`;
      rows = await allAsync(
        `SELECT * FROM recipes WHERE title LIKE ? OR ingredients LIKE ? ORDER BY created_at DESC`,
        [like, like]
      );
    } else {
      rows = await allAsync(`SELECT * FROM recipes ORDER BY created_at DESC`);
    }
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao listar receitas' });
  }
});

// GET /recipes/:id
app.get('/recipes/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const row = await getAsync(`SELECT * FROM recipes WHERE id = ?`, [id]);
    if (!row) return res.status(404).json({ error: 'Receita não encontrada' });
    res.json(row);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao buscar receita' });
  }
});

// POST /recipes
app.post('/recipes', async (req, res) => {
  try {
    const { title, ingredients, instructions, prep_time, servings, image_url } = req.body;
    if (!title || !ingredients || !instructions) {
      return res.status(400).json({ error: 'Campos obrigatórios ausentes' });
    }
    const result = await runAsync(
      `INSERT INTO recipes (title, ingredients, instructions, prep_time, servings, image_url)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [title, ingredients, instructions, prep_time || null, servings || null, image_url || null]
    );
    const inserted = await getAsync(`SELECT * FROM recipes WHERE id = ?`, [result.lastID]);
    res.status(201).json(inserted);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao criar receita' });
  }
});

// PUT /recipes/:id
app.put('/recipes/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const existing = await getAsync(`SELECT * FROM recipes WHERE id = ?`, [id]);
    if (!existing) return res.status(404).json({ error: 'Receita não encontrada' });

    const { title, ingredients, instructions, prep_time, servings, image_url } = req.body;
    const sql = `
      UPDATE recipes
      SET title=?, ingredients=?, instructions=?, prep_time=?, servings=?, image_url=?, updated_at=CURRENT_TIMESTAMP
      WHERE id=?`;
    await runAsync(sql, [
      title ?? existing.title,
      ingredients ?? existing.ingredients,
      instructions ?? existing.instructions,
      prep_time ?? existing.prep_time,
      servings ?? existing.servings,
      image_url ?? existing.image_url,
      id,
    ]);

    const updated = await getAsync(`SELECT * FROM recipes WHERE id = ?`, [id]);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao atualizar receita' });
  }
});

// DELETE /recipes/:id
app.delete('/recipes/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const existing = await getAsync(`SELECT * FROM recipes WHERE id = ?`, [id]);
    if (!existing) return res.status(404).json({ error: 'Receita não encontrada' });
    await runAsync(`DELETE FROM recipes WHERE id = ?`, [id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao deletar receita' });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', now: new Date().toISOString() });
});

// --- Servir front-end (para deploy)
app.use(express.static(path.join(__dirname, 'public')));
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🌐 ReceitaBox rodando em http://localhost:${PORT}`);
});

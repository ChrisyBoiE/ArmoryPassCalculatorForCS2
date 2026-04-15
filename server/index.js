import express from 'express';
import cors from 'cors';
import db from './db.js';

const app = express();
app.use(cors());
app.use(express.json());

// API: Get entire combined inventory, item details and market prices
app.get('/api/db/items', (req, res) => {
  const statement = db.prepare(`
    SELECT 
      i.id,
      w.name as weapon_name,
      w.rarity_color as colorHex,
      c.short_name as condition,
      i.market_hash_name as marketHashName,
      COALESCE(inv.qty, 0) as qty,
      mp.price as cached_price,
      mp.last_updated_at
    FROM Items i
    JOIN Weapons w ON i.weapon_id = w.id
    JOIN Conditions c ON i.condition_id = c.id
    LEFT JOIN Inventory inv ON i.id = inv.item_id
    LEFT JOIN MarketPrices mp ON i.id = mp.item_id
    ORDER BY i.rowid ASC
  `);
  const results = statement.all();

  // Re-format to match frontend expectations implicitly
  const frontendData = results.map(row => ({
    id: row.id,
    name: row.id, // the ID looks like 'AK-47 | B the Monster FN'
    condition: row.condition,
    colorHex: row.colorHex,
    marketHashName: row.marketHashName,
    qty: row.qty,
    cached_price: row.cached_price,
    last_updated_at: row.last_updated_at
  }));

  res.json(frontendData);
});

// API: Update inventory quantity
app.post('/api/db/inventory', (req, res) => {
  const { items } = req.body;
  if (!items) return res.status(400).json({ error: 'Missing items array' });

  const statement = db.prepare(`
    INSERT INTO Inventory (item_id, qty) 
    VALUES (@id, @qty)
    ON CONFLICT(item_id) DO UPDATE SET qty = @qty
  `);

  db.transaction(() => {
    for (const item of items) {
       statement.run({ id: item.id, qty: item.qty });
    }
  })();

  res.json({ success: true });
});

app.post('/api/db/inventory/:id', (req, res) => {
  const { id } = req.params;
  const { qty } = req.body;
  
  const statement = db.prepare(`
    INSERT INTO Inventory (item_id, qty) 
    VALUES (?, ?)
    ON CONFLICT(item_id) DO UPDATE SET qty = ?
  `);
  statement.run(id, qty, qty);
  
  res.json({ success: true });
});

// API: Update market price
app.post('/api/db/prices', (req, res) => {
  const { id, price } = req.body;
  
  const statement = db.prepare(`
    INSERT INTO MarketPrices (item_id, price, last_updated_at)
    VALUES (?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(item_id) DO UPDATE SET 
      price = excluded.price,
      last_updated_at = excluded.last_updated_at
  `);
  statement.run(id, price);
  
  res.json({ success: true });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`SQLite Backend Server running on port ${PORT}`);
});

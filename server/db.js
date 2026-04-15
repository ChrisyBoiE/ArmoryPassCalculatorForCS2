import Database from 'better-sqlite3';

const db = new Database('database.db', { verbose: console.log });
db.pragma('journal_mode = WAL');

// 1. Weapons (id, name, rarity_color)
db.exec(`
  CREATE TABLE IF NOT EXISTS Weapons (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,
    rarity_color TEXT NOT NULL
  )
`);

// 2. Conditions (id, short_name, long_name) 
db.exec(`
  CREATE TABLE IF NOT EXISTS Conditions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    short_name TEXT UNIQUE NOT NULL,
    long_name TEXT NOT NULL
  )
`);

// 3. Items - Junction Table (id, weapon_id, condition_id, market_hash_name)
db.exec(`
  CREATE TABLE IF NOT EXISTS Items (
    id TEXT PRIMARY KEY,
    weapon_id INTEGER,
    condition_id INTEGER,
    market_hash_name TEXT NOT NULL,
    FOREIGN KEY(weapon_id) REFERENCES Weapons(id),
    FOREIGN KEY(condition_id) REFERENCES Conditions(id)
  )
`);

// 4. Inventory (item_id, qty)
db.exec(`
  CREATE TABLE IF NOT EXISTS Inventory (
    item_id TEXT PRIMARY KEY,
    qty INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY(item_id) REFERENCES Items(id)
  )
`);

// 5. MarketPrices (item_id, price, last_updated_at)
db.exec(`
  CREATE TABLE IF NOT EXISTS MarketPrices (
    item_id TEXT PRIMARY KEY,
    price REAL NOT NULL,
    last_updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(item_id) REFERENCES Items(id)
  )
`);

// Seed data if empty
const verifyData = db.prepare('SELECT COUNT(*) as count FROM Items').get();

if (verifyData.count === 0) {
  console.log('Seeding initial CS2 Armory Pass database schema...');
  
  const insertWeapon = db.prepare('INSERT INTO Weapons (name, rarity_color) VALUES (?, ?)');
  const insertCondition = db.prepare('INSERT INTO Conditions (short_name, long_name) VALUES (?, ?)');
  const insertItem = db.prepare('INSERT INTO Items (id, weapon_id, condition_id, market_hash_name) VALUES (?, ?, ?, ?)');

  // Conditions
  const conditionMap = {
    'FN': 'Factory New',
    'MW': 'Minimal Wear',
    'FT': 'Field-Tested',
    'WW': 'Well-Worn',
    'BS': 'Battle-Scarred'
  };
  
  const condIds = {};
  for (const [short, long] of Object.entries(conditionMap)) {
    const info = insertCondition.run(short, long);
    condIds[short] = info.lastInsertRowid;
  }

  // Groups and weapons
  const skinGroups = [
    {
      color: '#8cb1d7',
      names: [
        'Five-SeveN | Midnight Paintover', 'Negev | Wall Bang', 'Desert Eagle | Tilted',
        'MP5-SD | Neon Squeezer', 'M4A1-S | Wash me plz', 'P90 | Wash me'
      ]
    },
    {
      color: '#21568c',
      names: ['Glock-18 | Teal Graf', 'Galil AR | Metallic Squeezer', 'Nova | Wurst Hölle', 'MAC-10 | Pipsqueak']
    },
    {
      color: '#652d83',
      names: ['XM1014 | Monster Melt', 'Dual Berettas | Sweet Little Angels', 'AUG | Eye of Zapems']
    },
    {
      color: '#db61c3',
      names: ['Zeus x27 | Dragon Snore', 'AWP | Crakow!']
    },
    {
      color: '#ce1507',
      names: ['AK-47 | B the Monster']
    }
  ];

  db.transaction(() => {
    for (const group of skinGroups) {
      for (const wName of group.names) {
        const weaponInfo = insertWeapon.run(wName, group.color);
        const weaponId = weaponInfo.lastInsertRowid;

        for (const [short] of Object.entries(conditionMap)) {
            const itemId = `${wName} ${short}`;
            const marketHash = `${wName} (${conditionMap[short]})`;
            insertItem.run(itemId, weaponId, condIds[short], marketHash);
        }
      }
    }
  })();

  console.log('Database seeding complete.');
}

export default db;

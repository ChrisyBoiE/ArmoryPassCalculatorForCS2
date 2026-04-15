import { useState, useEffect } from 'react';

// Returns the full joined inventory directly from the SQLite DB.
export function useInventory() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Initial load
  useEffect(() => {
    fetch('/api/db/items')
      .then(res => res.json())
      .then(data => {
        setItems(data);
        setLoading(false);
      });
  }, []);

  const updateQuantity = async (id: string, qty: number) => {
    // Optimistic update locally
    setItems(prevItems => prevItems.map(item => 
      item.id === id ? { ...item, qty } : item
    ));

    // Persist to DB
    try {
      await fetch(`/api/db/inventory/${encodeURIComponent(id)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ qty })
      });
    } catch (e) {
      console.error('Failed to save to DB', e);
    }
  };

  return { items, updateQuantity, loading };
}

import { useState, useEffect, useRef, useCallback } from 'react';

export function useMarketPrices(items: any[]) {
  // prices dict driven directly by the items returned from DB (cached_price)
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [queueLength, setQueueLength] = useState(0);
  const [isRateLimited, setIsRateLimited] = useState(false);
  
  const queueRef = useRef<string[]>([]);
  const isFetchingRef = useRef(false);

  // Sync initial prices from the database
  useEffect(() => {
    if (items && items.length > 0 && Object.keys(prices).length === 0) {
      const dbPrices: Record<string, number> = {};
      items.forEach(item => {
        if (item.cached_price !== null && item.cached_price !== undefined) {
          dbPrices[item.id] = item.cached_price;
        }
      });
      setPrices(dbPrices);
    }
  }, [items]);

  const processQueue = useCallback(async () => {
    if (isFetchingRef.current || queueRef.current.length === 0) return;
    isFetchingRef.current = true;

    while (queueRef.current.length > 0) {
      setQueueLength(queueRef.current.length);
      const id = queueRef.current[0];
      const skin = items.find((s: any) => s.id === id);
      
      if (!skin) {
        queueRef.current.shift();
        continue;
      }

      try {
        const encodedName = encodeURIComponent(skin.marketHashName);
        const res = await fetch(`/api/steam/market/priceoverview/?appid=730&currency=3&market_hash_name=${encodedName}`);
        
        if (res.status === 429) {
           setIsRateLimited(true);
           await new Promise(r => setTimeout(r, 15000));
           setIsRateLimited(false);
           continue; // Retry
        }
        
        if (res.ok) {
          const data = await res.json();
          let price = 0;
          if (data && data.success && data.lowest_price) {
             const cleanedStr = data.lowest_price.replace(/[^0-9,.]/g, '').replace(',', '.');
             const numericalValue = parseFloat(cleanedStr);
             if (!isNaN(numericalValue)) price = numericalValue;
          }
          
          setPrices(prev => ({ ...prev, [id]: price }));
          
          // Persist the fetched price to our local DB
          fetch('/api/db/prices', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, price })
          }).catch(e => console.error("Could not save price to DB", e));
        }
        
        queueRef.current.shift();
        
        if (queueRef.current.length > 0) {
            await new Promise(r => setTimeout(r, 3000));
        }

      } catch (err) {
        console.error("Failed to fetch price", err);
        queueRef.current.shift();
      }
    }
    
    setQueueLength(0);
    isFetchingRef.current = false;
  }, [items]);

  useEffect(() => {
    let addedToQueue = false;
    for (const item of items) {
      const qty = item.qty || 0;
      // Fetch if qty > 0 OR if prices state doesn't have it (and we don't have db persistence yet)
      if (qty > 0 && prices[item.id] === undefined && !queueRef.current.includes(item.id)) {
        queueRef.current.push(item.id);
        addedToQueue = true;
      }
    }
    if (addedToQueue) {
      setQueueLength(queueRef.current.length);
      processQueue();
    }
  }, [items, prices, processQueue]);

  const forceFetch = (id: string) => {
    if (!queueRef.current.includes(id)) {
      queueRef.current.unshift(id);
      setQueueLength(queueRef.current.length);
      processQueue();
    }
  };

  return { prices, queueLength, isRateLimited, forceFetch };
}

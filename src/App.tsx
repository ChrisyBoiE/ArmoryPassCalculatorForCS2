import { useState } from 'react';
import './App.css';
import { useInventory } from './hooks/useInventory';
import { useMarketPrices } from './hooks/useMarketPrices';

const ARMORY_PASS_COST = 69.95;

function App() {
  const { items, updateQuantity, loading } = useInventory();
  const { prices, queueLength, isRateLimited, forceFetch } = useMarketPrices(items);
  const [searchTerm, setSearchTerm] = useState('');

  let totalPCWithSteamFee = 0;

  if (loading) {
     return <div className="app-container"><p style={{textAlign:'center', marginTop:'3rem'}}>Kezdeti adatok betöltése az adatbázisból...</p></div>;
  }

  return (
    <div className="app-container">
      <header className="header">
        <h1>Armory Pass Profit Tracker</h1>
        <p>Track your pulls, calculate market value and determine profitability.</p>
      </header>

      <div className="status-bar">
        <div>
           <span style={{ color: 'var(--text-muted)' }}>Cost of 5 Armory Passes: </span>
           <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>€{ARMORY_PASS_COST.toFixed(2)}</span>
         </div>
        
        <input 
          type="text" 
          className="search-input" 
          placeholder="🔍 Search items..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        
        {queueLength > 0 && (
          <div className="queue-status">
            <div className="spinner"></div>
            Fetching prices... ({queueLength} in queue)
            {isRateLimited && <span className="rate-limit-warning"> (Rate Limit cooldown 15s)</span>}
          </div>
        )}
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th className="th-right">Qty</th>
              <th className="th-right">Market PC</th>
              <th className="th-right">PC Total</th>
              <th className="th-right">PC With Steam Fee</th>
            </tr>
          </thead>
          <tbody>
            {items.filter((item: any) => item.name.toLowerCase().includes(searchTerm.toLowerCase())).map((item: any) => {
              const qty = item.qty || 0;
              const price = prices[item.id];
              const isFetching = (qty > 0 && price === undefined);
              
              const pcTotal = qty * (price || 0);
              const pcWithFee = pcTotal * 0.85;
              
              totalPCWithSteamFee += pcWithFee;

              return (
                <tr key={item.id}>
                  <td className="item-cell">
                    <div className="color-bar" style={{ backgroundColor: item.colorHex }}></div>
                    <span className="item-name">{item.name}</span>
                  </td>
                  <td className="td-right">
                    <input
                      type="number"
                      min="0"
                      className="qty-input"
                      value={qty || ''}
                      placeholder="0"
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        updateQuantity(item.id, isNaN(val) ? 0 : Math.max(0, val));
                      }}
                    />
                  </td>
                  <td className="td-right">
                    {price !== undefined ? (
                      <>
                        €{price.toFixed(2)}
                        <button className="fetch-btn" onClick={() => forceFetch(item.id)} title="Refetch Price">↻</button>
                      </>
                    ) : isFetching ? (
                      <span className="price-fetching">Queued...</span>
                    ) : (
                      '€0.00'
                    )}
                  </td>
                  <td className="td-right">€{pcTotal.toFixed(2)}</td>
                  <td className="td-right">€{pcWithFee.toFixed(2)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="total-summary">
        <div className="summary-row">
          <span className="summary-label">Total Post-Fee Value:</span>
          <span className="summary-value">€{totalPCWithSteamFee.toFixed(2)}</span>
        </div>
        
        <div className={`summary-row ${totalPCWithSteamFee - ARMORY_PASS_COST >= 0 ? 'profit-row' : 'loss-row'}`}>
          <span className="summary-label">Net Profit (Total - €69.95):</span>
          <span className={`summary-value ${totalPCWithSteamFee - ARMORY_PASS_COST >= 0 ? 'text-profit' : 'text-loss'}`}>
            {totalPCWithSteamFee - ARMORY_PASS_COST >= 0 ? '+' : ''}
            €{(totalPCWithSteamFee - ARMORY_PASS_COST).toFixed(2)}
          </span>
          <span className={`badge ${totalPCWithSteamFee - ARMORY_PASS_COST >= 0 ? 'badge-profit' : 'badge-loss'}`}>
            {totalPCWithSteamFee - ARMORY_PASS_COST >= 0 ? 'Profitable' : 'Not Profitable'}
          </span>
        </div>
      </div>
    </div>
  );
}

export default App;

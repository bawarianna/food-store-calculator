import React, { useEffect, useState } from 'react';
import ProductList from './ProductList';

export default function App() {
  const [products, setProducts] = useState([]);
  const [items, setItems] = useState({});
  const [memberCard, setMemberCard] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('http://localhost:4000/api/products')
      .then(r => r.json())
      .then(setProducts)
      .catch(err => console.error(err));
  }, []);

  function updateQty(id, qty) {
    setItems(prev => ({ ...prev, [id]: Math.max(0, qty) }));
  }

  function calculate() {
    setError(null);
    fetch('http://localhost:4000/api/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items, memberCard })
    })
      .then(async r => {
        if (!r.ok) {
          const err = await r.json();
          throw new Error(err.error || 'Calculation failed');
        }
        return r.json();
      })
      .then(setResult)
      .catch(e => setError(e.message));
  }

  return (
    <div className="app-container">
      <h1 className="title">🍱 Food Store Calculator</h1>

      <ProductList products={products} items={items} onChange={updateQty} />

      <div className="member-card">
        <label>
          Member card
          <input
            type="text"
            placeholder="Enter member card number"
            value={memberCard}
            onChange={e => setMemberCard(e.target.value)}
          />
        </label>
      </div>

      <button className="calculate-btn" onClick={calculate}>Calculate</button>

      {error && <div className="alert error">❌ {error}</div>}

      {result && (
        <div className="result-box">
          <h3>Result Summary</h3>
          <div className="summary-row">
            <span>Total (before discount)</span>
            <span>{result.totalBefore} THB</span>
          </div>
          <div className="summary-row">
            <span>Member discount</span>
            <span>- {result.memberDiscount} THB</span>
          </div>
          <div className="summary-row">
            <span>Item discounts</span>
            <span>- {result.totalItemDiscount} THB</span>
          </div>
          <ul className="discount-list">
            {result.itemDiscounts.length === 0 && <li>No item discounts</li>}
            {result.itemDiscounts.map(d => (
              <li key={d.id}>{d.description}: -{d.discountAmount} THB</li>
            ))}
          </ul>
          <div className="final-row">
            <span>Final total</span>
            <span className="final-amount">{result.finalTotal} THB</span>
          </div>
        </div>
      )}
    </div>
  );
}

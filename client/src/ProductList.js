import React from 'react';

export default function ProductList({ products, items, onChange }) {
  return (
    <div className="card">
      <h2 className="card-title">Products</h2>
      <table className="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Price (THB)</th>
            <th>Qty</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {products.map(p => (
            <tr key={p.id}>
              <td>{p.name}</td>
              <td>{p.price}</td>
              <td className="qty">{items[p.id] || 0}</td>
              <td className="actions">
                <button className="btn" onClick={() => onChange(p.id, (items[p.id] || 0) - 1)}>-</button>
                <button className="btn primary" onClick={() => onChange(p.id, (items[p.id] || 0) + 1)}>+</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

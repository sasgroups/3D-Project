import React, { useState } from 'react';

export default function AdminPanel({ racks, onAddRack, onDeleteRack }) {
  const [name, setName] = useState('');
  const [rowCount, setRowCount] = useState(4);
  const [colCount, setColCount] = useState(5);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return alert('Rack name required');
    onAddRack({ name, row_count: parseInt(rowCount), col_count: parseInt(colCount) });
    setName('');
  };

  return (
    <div style={{ marginBottom: '24px', padding: '16px', background: '#0f172a', borderRadius: '16px' }}>
      <h3 style={{ marginBottom: '12px', color: '#94a3b8' }}>➕ Create New Rack</h3>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Rack name"
          value={name}
          onChange={e => setName(e.target.value)}
          required
          style={{ width: '95%', padding: '8px', marginBottom: '10px', background: '#334155', border: 'none', borderRadius: '6px', color: 'white' }}
        />
        <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
          <input
            type="number"
            min="1"
            placeholder="Rows"
            value={rowCount}
            onChange={e => setRowCount(e.target.value)}
            style={{width:'45%', padding: '8px', background: '#334155', border: 'none', borderRadius: '6px', color: 'white' }}
          />
          <input
            type="number"
            min="1"
            placeholder="Cols"
            value={colCount}
            onChange={e => setColCount(e.target.value)}
            style={{width:'45%', padding: '8px', background: '#334155', border: 'none', borderRadius: '6px', color: 'white' }}
          />
        </div>
        <button type="submit" style={{ width: '100%', padding: '10px', background: '#3b82f6', border: 'none', borderRadius: '6px', color: 'white', fontWeight: 'bold', cursor: 'pointer' }}>
          Create Rack
        </button>
      </form>
    </div>
  );
}
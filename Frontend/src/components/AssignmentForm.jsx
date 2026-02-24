import React, { useState, useEffect } from 'react';

export default function AssignmentForm({ racks, onAssign, selectedRackId, onSelectRack }) {
  const [bagId, setBagId] = useState('');
  const [flight, setFlight] = useState('');
  const [rackId, setRackId] = useState(null);
  const [row, setRow] = useState(0);
  const [col, setCol] = useState(0);

  // Sync with selectedRackId from parent
  useEffect(() => {
    if (selectedRackId && racks.some(r => r.id === selectedRackId)) {
      setRackId(selectedRackId);
    } else if (racks.length > 0) {
      setRackId(racks[0].id);
    }
  }, [selectedRackId, racks]);

  const selectedRack = racks.find(r => r.id === rackId);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!rackId) return alert('No rack selected');
    if (!bagId.trim() || !flight.trim()) return alert('Bag ID and Flight required');
    if (row < 0 || row >= selectedRack.row_count || col < 0 || col >= selectedRack.col_count) {
      alert(`Row 0-${selectedRack.row_count-1}, Col 0-${selectedRack.col_count-1}`);
      return;
    }
    onAssign({ bag_id: bagId, flight, rack_id: rackId, row_pos: row, col_pos: col });
    setBagId('');
    setFlight('');
    // Keep rack selection
  };

  if (racks.length === 0) {
    return <p style={{ color: '#fbbf24' }}>No racks yet. Create one above.</p>;
  }

  return (
    <div style={{ marginBottom: '24px', padding: '16px', background: '#0f172a', borderRadius: '16px' }}>
      <h3 style={{ marginBottom: '12px', color: '#94a3b8' }}>📦 Assign Bag</h3>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Bag ID"
          value={bagId}
          onChange={e => setBagId(e.target.value)}
          required
          style={{ width: '100%', padding: '8px', marginBottom: '10px', background: '#334155', border: 'none', borderRadius: '6px', color: 'white' }}
        />
        <input
          type="text"
          placeholder="Flight Number"
          value={flight}
          onChange={e => setFlight(e.target.value)}
          required
          style={{ width: '100%', padding: '8px', marginBottom: '10px', background: '#334155', border: 'none', borderRadius: '6px', color: 'white' }}
        />
        <select
          value={rackId !== null ? rackId : ''}
          onChange={e => { setRackId(Number(e.target.value)); onSelectRack(Number(e.target.value)); }}
          style={{ width: '100%', padding: '8px', marginBottom: '10px', background: '#334155', border: 'none', borderRadius: '6px', color: 'white' }}
        >
          {racks.map(rack => (
            <option key={rack.id} value={rack.id}>{rack.name} ({rack.row_count}x{rack.col_count})</option>
          ))}
        </select>
        {selectedRack && (
          <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
            <input
              type="number"
              min="0"
              max={selectedRack.row_count - 1}
              placeholder="Row"
              value={row}
              onChange={e => setRow(parseInt(e.target.value) || 0)}
              style={{ flex: 1, padding: '8px', background: '#334155', border: 'none', borderRadius: '6px', color: 'white' }}
              required
            />
            <input
              type="number"
              min="0"
              max={selectedRack.col_count - 1}
              placeholder="Col"
              value={col}
              onChange={e => setCol(parseInt(e.target.value) || 0)}
              style={{ flex: 1, padding: '8px', background: '#334155', border: 'none', borderRadius: '6px', color: 'white' }}
              required
            />
          </div>
        )}
        <button type="submit" style={{ width: '100%', padding: '10px', background: '#10b981', border: 'none', borderRadius: '6px', color: 'white', fontWeight: 'bold', cursor: 'pointer' }}>
          Save Bag
        </button>
      </form>
    </div>
  );
}
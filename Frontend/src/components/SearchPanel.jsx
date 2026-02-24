import React, { useState } from 'react';

export default function SearchPanel({ onSearch, racks, onDeleteBag, onSearchResult }) {
  const [searchType, setSearchType] = useState('flight');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);

  const handleSearch = async () => {
    if (!query) return;
    const data = await onSearch(query, searchType);
    setResults(data);
    onSearchResult(data.map(b => b.id));
  };

  const getRackName = (rackId) => {
    const rack = racks.find(r => r.id === rackId);
    return rack ? rack.name : 'Unknown';
  };

  return (
    <div style={{ padding: '16px', background: '#0f172a', borderRadius: '16px' }}>
      <h3 style={{ marginBottom: '12px', color: '#94a3b8' }}>🔍 Search</h3>
      <div style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <input type="radio" value="flight" checked={searchType === 'flight'} onChange={() => setSearchType('flight')} /> Flight
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <input type="radio" value="bag" checked={searchType === 'bag'} onChange={() => setSearchType('bag')} /> Bag ID
        </label>
      </div>
      <div style={{ display: 'flex', gap: '8px' }}>
        <input
          type="text"
          placeholder={`Enter ${searchType}`}
          value={query}
          onChange={e => setQuery(e.target.value)}
          style={{ flex: 1, padding: '8px', background: '#334155', border: 'none', borderRadius: '6px', color: 'white' }}
        />
        <button onClick={handleSearch} style={{ padding: '8px 16px', background: '#3b82f6', border: 'none', borderRadius: '6px', color: 'white', cursor: 'pointer' }}>
          Search
        </button>
      </div>
      {results.length > 0 && (
        <div style={{ marginTop: '16px', maxHeight: '200px', overflowY: 'auto' }}>
          <h4 style={{ marginBottom: '8px', color: '#94a3b8' }}>Results ({results.length})</h4>
          {results.map(bag => (
            <div key={bag.id} style={{ background: '#334155', padding: '10px', marginBottom: '6px', borderRadius: '8px', position: 'relative' }}>
              <button
                onClick={() => onDeleteBag(bag.id)}
                style={{ position: 'absolute', right: '8px', top: '8px', background: '#ef4444', border: 'none', borderRadius: '4px', color: 'white', padding: '2px 8px', cursor: 'pointer' }}
              >
                ✕
              </button>
              <div><strong>Bag:</strong> {bag.bag_id}</div>
              <div><strong>Flight:</strong> {bag.flight}</div>
              <div><strong>Location:</strong> {getRackName(bag.rack_id)} (Row {bag.row_pos}, Col {bag.col_pos})</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
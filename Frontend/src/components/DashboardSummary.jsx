import React from 'react';

export default function DashboardSummary({ racks, bags }) {
  const totalRacks = racks.length;
  const totalBags = bags.length;
  const totalSlots = racks.reduce((acc, rack) => acc + (rack.row_count * rack.col_count), 0);
  const occupancy = totalSlots > 0 ? Math.round((totalBags / totalSlots) * 100) : 0;

  const cards = [
    { label: 'Total Racks', value: totalRacks, color: '#3b82f6', icon: '🏗️' },
    { label: 'Total Bags', value: totalBags, color: '#10b981', icon: '🛄' },
    { label: 'Occupancy', value: `${occupancy}%`, color: '#f59e0b', icon: '📊' },
  ];

  return (
    <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
      {cards.map((card, idx) => (
        <div
          key={idx}
          style={{
            flex: 1,
            background: '#0f172a',
            padding: '16px 12px',
            borderRadius: '12px',
            textAlign: 'center',
            borderLeft: `4px solid ${card.color}`
          }}
        >
          <div style={{ fontSize: '24px', marginBottom: '4px' }}>{card.icon}</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: 'white' }}>{card.value}</div>
          <div style={{ fontSize: '12px', color: '#94a3b8' }}>{card.label}</div>
        </div>
      ))}
    </div>
  );
}
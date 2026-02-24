import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Warehouse3D from './components/Warehouse3D';
import AdminPanel from './components/AdminPanel';
import AssignmentForm from './components/AssignmentForm';
import SearchPanel from './components/SearchPanel';
import DashboardSummary from './components/DashboardSummary';

const API_URL = 'http://localhost:5000/api';

function App() {
  const [racks, setRacks] = useState([]);
  const [bags, setBags] = useState([]);
  const [hoveredBag, setHoveredBag] = useState(null);
  const [loading, setLoading] = useState(true);
  const [highlightedBagIds, setHighlightedBagIds] = useState([]);
  const [selectedRackId, setSelectedRackId] = useState(null);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview', 'assign', 'search'

  // Fetch racks and bags on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [racksRes, bagsRes] = await Promise.all([
          axios.get(`${API_URL}/racks`),
          axios.get(`${API_URL}/bags`)
        ]);
        setRacks(racksRes.data);
        setBags(bagsRes.data);
      } catch (err) {
        console.error('Error fetching data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const addRack = async (rackData) => {
    try {
      const res = await axios.post(`${API_URL}/racks`, rackData);
      setRacks([...racks, res.data]);
    } catch (err) {
      alert('Failed to create rack: ' + (err.response?.data?.error || err.message));
    }
  };

  const deleteRack = async (rackId) => {
    if (!window.confirm('Delete rack? All bags inside will be lost.')) return;
    try {
      await axios.delete(`${API_URL}/racks/${rackId}`);
      setRacks(racks.filter(r => r.id !== rackId));
      setBags(bags.filter(b => b.rack_id !== rackId));
      if (selectedRackId === rackId) setSelectedRackId(null);
    } catch (err) {
      alert('Failed to delete rack: ' + (err.response?.data?.error || err.message));
    }
  };

  const assignBag = async (bagData) => {
    try {
      const res = await axios.post(`${API_URL}/bags`, bagData);
      setBags([...bags, res.data]);
    } catch (err) {
      alert('Assignment failed: ' + (err.response?.data?.error || err.message));
    }
  };

  const deleteBag = async (bagId) => {
    if (!window.confirm('Delete this bag?')) return;
    try {
      await axios.delete(`${API_URL}/bags/${bagId}`);
      setBags(bags.filter(b => b.id !== bagId));
    } catch (err) {
      alert('Failed to delete bag: ' + (err.response?.data?.error || err.message));
    }
  };

  const searchBags = async (query, type) => {
    if (!query) return [];
    try {
      if (type === 'flight') {
        const res = await axios.get(`${API_URL}/bags`, { params: { flight: query } });
        return res.data;
      } else {
        const res = await axios.get(`${API_URL}/bags`);
        return res.data.filter(bag =>
          bag.bag_id.toLowerCase().includes(query.toLowerCase())
        );
      }
    } catch (err) {
      alert('Search failed');
      return [];
    }
  };

  if (loading) return <div style={{ color: 'white', textAlign: 'center', marginTop: '50px' }}>Loading...</div>;

  return (
    <div style={{ display: 'flex', width: '100vw', height: '100vh', background: '#0f172a', color: '#e2e8f0' }}>
      {/* Left Sidebar Dashboard */}
      <div style={{
        width: '420px',
        background: '#1e293b',
        display: 'flex',
        flexDirection: 'column',
        borderRight: '1px solid #334155',
        boxShadow: '4px 0 10px rgba(0,0,0,0.3)'
      }}>
        {/* Header */}
        <div style={{ padding: '20px 20px 0 20px' }}>
          <h1 style={{ fontSize: '24px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            📦 BagTracker
          </h1>
        </div>

        {/* Tab Navigation */}
        <div style={{ display: 'flex', padding: '0 20px', gap: '8px', borderBottom: '1px solid #334155' }}>
          {[
            { id: 'overview', label: '📊 Overview' },
            { id: 'assign', label: '📦 Assign' },
            { id: 'search', label: '🔍 Search' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                flex: 1,
                padding: '10px 0',
                background: 'none',
                border: 'none',
                color: activeTab === tab.id ? '#3b82f6' : '#94a3b8',
                borderBottom: activeTab === tab.id ? '2px solid #3b82f6' : '2px solid transparent',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: activeTab === tab.id ? 'bold' : 'normal',
                transition: 'all 0.2s'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Scrollable Content Area */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <>
              <DashboardSummary racks={racks} bags={bags} />
              <AdminPanel racks={racks} onAddRack={addRack} onDeleteRack={deleteRack} />
              <div style={{ marginTop: '20px' }}>
                <h3 style={{ marginBottom: '10px', color: '#94a3b8' }}>Racks Overview</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {racks.map(rack => {
                    const filled = bags.filter(b => b.rack_id === rack.id).length;
                    const percent = Math.round((filled / (rack.row_count * rack.col_count)) * 100);
                    const isSelected = selectedRackId === rack.id;
                    return (
                      <div
                        key={rack.id}
                        onClick={() => setSelectedRackId(rack.id)}
                        style={{
                          background: isSelected ? '#2d3b4f' : '#334155',
                          padding: '12px',
                          borderRadius: '12px',
                          cursor: 'pointer',
                          border: isSelected ? '2px solid #3b82f6' : '2px solid transparent',
                          transition: 'all 0.2s'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                          <strong>{rack.name}</strong>
                          <span>{filled}/{rack.row_count * rack.col_count}</span>
                        </div>
                        <div style={{ height: '8px', background: '#1e293b', borderRadius: '4px', overflow: 'hidden' }}>
                          <div style={{ width: `${percent}%`, height: '100%', background: '#3b82f6', borderRadius: '4px' }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* Assign Tab */}
          {activeTab === 'assign' && (
            <AssignmentForm
              racks={racks}
              onAssign={assignBag}
              selectedRackId={selectedRackId}
              onSelectRack={setSelectedRackId}
            />
          )}

          {/* Search Tab */}
          {activeTab === 'search' && (
            <SearchPanel
              onSearch={searchBags}
              racks={racks}
              onDeleteBag={deleteBag}
              onSearchResult={setHighlightedBagIds}
            />
          )}
        </div>

        {/* Hovered Bag Info (always visible at bottom) */}
        {hoveredBag && (
          <div style={{
            margin: '0 20px 20px 20px',
            padding: '12px',
            background: '#2b6cb0',
            borderRadius: '8px',
            borderLeft: '4px solid #fbbf24'
          }}>
            <strong>🖱️ Hovered Bag</strong><br />
            {hoveredBag.bag_id} (Flight {hoveredBag.flight})
          </div>
        )}
      </div>

      {/* 3D View */}
      <div style={{ flex: 1 }}>
        <Warehouse3D
          racks={racks}
          bags={bags}
          onHoverBox={setHoveredBag}
          highlightedBagIds={highlightedBagIds}
        />
      </div>
    </div>
  );
}

export default App;
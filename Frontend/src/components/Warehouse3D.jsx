// src/components/Warehouse3D.jsx
import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Html, Grid } from '@react-three/drei';
import { animated, useSpring } from '@react-spring/three';

// ---------- Box Component ----------
const Box = ({ position, occupied, bagInfo, onHover, isHighlighted }) => {
  const [hovered, setHovered] = useState(false);

  const { scale, rotation } = useSpring({
    scale: occupied ? 1 : 0.95,
    rotation: hovered ? [0, Math.PI / 4, 0] : [0, 0, 0],
    config: { mass: 1, tension: 200, friction: 15 }
  });

  let boxColor = '#ffffff'; // default empty
  if (isHighlighted) {
    boxColor = '#ffb700'; // bright yellow
  } else if (occupied) {
    boxColor = '#2bff00'; // emerald green
  }

  return (
    <animated.mesh
      position={position}
      scale={scale}
      rotation={rotation}
      castShadow
      receiveShadow
      onPointerOver={() => {
        setHovered(true);
        onHover?.(bagInfo);
      }}
      onPointerOut={() => {
        setHovered(false);
        onHover?.(null);
      }}
    >
      <boxGeometry args={[0.9, 0.9, 0.9]} />
      <meshStandardMaterial
        color={boxColor}
        transparent={!occupied && !isHighlighted}
        opacity={occupied || isHighlighted ? 1 : 0.4}
        emissive={isHighlighted ? '#fbbf24' : '#000000'}
        emissiveIntensity={isHighlighted ? 0.2 : 0}
      />
      {hovered && bagInfo && (
        <Html distanceFactor={8}>
          <div style={{
            background: '#1e293b',
            color: 'white',
            padding: '6px 10px',
            borderRadius: '6px',
            fontSize: '12px',
            whiteSpace: 'nowrap',
            border: '1px solid #fbbf24',
            boxShadow: '0 4px 6px rgba(0,0,0,0.3)',
            pointerEvents: 'none'
          }}>
            <strong>Bag:</strong> {bagInfo.bag_id}<br />
            <strong>Flight:</strong> {bagInfo.flight}
          </div>
        </Html>
      )}
    </animated.mesh>
  );
};

// ---------- Rack Component with Shelving (no back panel) ----------
const Rack = ({ rack, bags, onHoverBox, highlightedBagIds }) => {
  const { id, name, row_count, col_count } = rack;

  // Dimensions for rack structure
  const shelfWidth = col_count * 1.2;   // total depth (Z)
  const shelfDepth = 1.2;               // depth of each shelf (X)
  const rowHeight = 1.2;
  const postRadius = 0.1;
  const postHeight = row_count * rowHeight + 0.2;
  const metalColor = '#fa9256'; // light slate
  const shelfColor = '#a199e9'; // very light gray

  // Box positions
  const startY = 0.5;
  const startZ = -(col_count - 1) * 0.6;
  const stepY = 1.2;
  const stepZ = 1.2;

  // Build occupancy map
  const occupancyMap = new Map();
  bags.forEach(bag => {
    if (bag.rack_id === id) {
      occupancyMap.set(`${bag.row_pos},${bag.col_pos}`, bag);
    }
  });

  // Generate boxes
  const boxes = [];
  for (let row = 0; row < row_count; row++) {
    for (let col = 0; col < col_count; col++) {
      const bag = occupancyMap.get(`${row},${col}`);
      const occupied = !!bag;
      boxes.push(
        <Box
          key={`${id}-${row}-${col}`}
          position={[0, startY + row * stepY, startZ + col * stepZ]}
          occupied={occupied}
          bagInfo={bag}
          onHover={onHoverBox}
          isHighlighted={bag ? highlightedBagIds.includes(bag.id) : false}
        />
      );
    }
  }

  return (
    <group>
      {/* Four vertical posts */}
      {[
        [-shelfDepth / 2, postHeight / 2, -shelfWidth / 2],
        [ shelfDepth / 2, postHeight / 2, -shelfWidth / 2],
        [-shelfDepth / 2, postHeight / 2,  shelfWidth / 2],
        [ shelfDepth / 2, postHeight / 2,  shelfWidth / 2]
      ].map((pos, idx) => (
        <mesh key={`post-${idx}`} position={pos} castShadow receiveShadow>
          <cylinderGeometry args={[postRadius, postRadius, postHeight, 8]} />
          <meshStandardMaterial color={metalColor} metalness={0.4} roughness={0.5} />
        </mesh>
      ))}

      {/* Horizontal shelves at each row level */}
      {Array.from({ length: row_count + 1 }).map((_, level) => {
        const y = level * rowHeight;
        return (
          <mesh key={`shelf-${level}`} position={[0, y, 0]} castShadow receiveShadow>
            <boxGeometry args={[shelfDepth + 0.2, 0.05, shelfWidth + 0.2]} />
            <meshStandardMaterial color={shelfColor} metalness={0.2} roughness={0.6} />
          </mesh>
        );
      })}

      {/* Back panel REMOVED – no more middle wall */}

      {/* All boxes */}
      {boxes}
    </group>
  );
};
// ---------- Main Warehouse3D Component ----------
export default function Warehouse3D({ racks, bags, onHoverBox, highlightedBagIds = [] }) {
  const spacing = 5; // distance between racks along X axis

  return (
    <Canvas
      shadows
      camera={{ position: [15, 12, 25], fov: 50 }}
      style={{ background: '#1a1717' }}
    >
      {/* Enhanced Lighting */}
      <ambientLight intensity={0.7} />
      <directionalLight
        position={[10, 20, 10]}
        intensity={1.8}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight position={[-10, 10, -10]} intensity={1.0} />
      <hemisphereLight groundColor="#553533" intensity={0.8} />

      {/* Fill light from front to reduce shadows inside racks */}
      <pointLight position={[0, 8, 15]} intensity={0.5} />

      {/* Grid floor */}
      <Grid
        args={[30, 30]}
        cellSize={1}
        cellThickness={0.6}
        cellColor="#0953d3"
        sectionSize={5}
        sectionThickness={1.2}
        sectionColor="#f1540b"
        fadeDistance={40}
        fadeStrength={1}
        followCamera={false}
      />

      <OrbitControls enablePan enableZoom enableRotate />

      {/* Racks */}
      {racks.map((rack, index) => (
        <group key={rack.id} position={[(index - (racks.length - 1) / 2) * spacing, 0, 0]}>
          <Rack
            rack={rack}
            bags={bags}
            onHoverBox={onHoverBox}
            highlightedBagIds={highlightedBagIds}
          />
        </group>
      ))}
    </Canvas>
  );
}
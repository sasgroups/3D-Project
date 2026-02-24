import React, { useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import { motion } from "framer-motion";

/*
  Rack Data
*/
const initialRacks = [
  { id: 1, capacity: 20, filled: 10 },
  { id: 2, capacity: 20, filled: 15 },
  { id: 3, capacity: 20, filled: 20 },
  { id: 4, capacity: 20, filled: 8 },
  { id: 5, capacity: 20, filled: 12 },
];

const maxColumns = 5;

const Box = ({
  position,
  filled,
  rackId,
  boxIndex,
  onClick,
  isRackFull,
}) => {
  const [hovered, setHovered] = useState(false);

  return (
    <mesh
      position={position}
      castShadow
      receiveShadow
      scale={filled ? 1 : 0.95}
      onClick={() => onClick(rackId, boxIndex + 1, filled)}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <boxGeometry args={[0.9, 0.9, 0.9]} />
      <meshStandardMaterial
        color={
          isRackFull
            ? "#e74c3c"
            : filled
            ? "#27ae60"
            : "#bdc3c7"
        }
        transparent={!filled}
        opacity={filled ? 1 : 0.3}
      />

      {hovered && (
        <Html distanceFactor={10}>
          <div
            style={{
              background: "black",
              color: "white",
              padding: "4px 8px",
              fontSize: "12px",
              borderRadius: "4px",
            }}
          >
            Rack {rackId} - Box {boxIndex + 1}
          </div>
        </Html>
      )}
    </mesh>
  );
};

const Rack = ({
  rackIndex,
  rack,
  onBoxClick,
}) => {
  const { id, capacity, filled } = rack;
  const isRackFull = filled === capacity;

  return (
    <>
      {Array.from({ length: capacity }).map((_, index) => {
        const row = Math.floor(index / maxColumns);
        const col = index % maxColumns;
        const isFilled = index < filled;

        return (
          <Box
            key={index}
            rackId={id}
            boxIndex={index}
            filled={isFilled}
            isRackFull={isRackFull}
            onClick={onBoxClick}
            position={[
              rackIndex * 8,
              row * 1.2,
              col * 1.2 - 2.5,
            ]}
          />
        );
      })}
    </>
  );
};

const Warehouse3D = () => {
  const [racks, setRacks] = useState(initialRacks);
  const [selectedBox, setSelectedBox] = useState(null);

  const handleBoxClick = (rackId, boxNumber, filled) => {
    setSelectedBox({
      rackId,
      boxNumber,
      status: filled ? "Filled" : "Empty",
    });
  };

  const increaseFill = (rackId) => {
    setRacks((prev) =>
      prev.map((rack) =>
        rack.id === rackId && rack.filled < rack.capacity
          ? { ...rack, filled: rack.filled + 1 }
          : rack
      )
    );
  };

  return (
    <div style={{ display: "flex", width: "100vw", height: "100vh" }}>
      
      {/* LEFT DASHBOARD */}
      <div
        style={{
          width: "300px",
          background: "#111827",
          color: "white",
          padding: "20px",
          overflowY: "auto",
        }}
      >
        <h2>Warehouse Dashboard</h2>

        {racks.map((rack) => {
          const percent = Math.round(
            (rack.filled / rack.capacity) * 100
          );
          const isFull = rack.filled === rack.capacity;

          return (
            <motion.div
              key={rack.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{
                marginBottom: "20px",
                padding: "10px",
                background: "#1f2937",
                borderRadius: "8px",
              }}
            >
              <h4>Rack {rack.id}</h4>
              <p>
                {rack.filled}/{rack.capacity} ({percent}%)
              </p>

              <div
                style={{
                  height: "8px",
                  background: "#374151",
                  borderRadius: "4px",
                  overflow: "hidden",
                  marginBottom: "10px",
                }}
              >
                <div
                  style={{
                    width: `${percent}%`,
                    height: "100%",
                    background: isFull
                      ? "#e74c3c"
                      : "#27ae60",
                    transition: "0.5s",
                  }}
                />
              </div>

              <button
                onClick={() => increaseFill(rack.id)}
                style={{
                  padding: "6px 10px",
                  background: "#2563eb",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                }}
              >
                Add Box
              </button>
            </motion.div>
          );
        })}

        {selectedBox && (
          <div
            style={{
              marginTop: "20px",
              padding: "10px",
              background: "#374151",
              borderRadius: "8px",
            }}
          >
            <h4>Selected Box</h4>
            <p>Rack: {selectedBox.rackId}</p>
            <p>Box: {selectedBox.boxNumber}</p>
            <p>Status: {selectedBox.status}</p>
          </div>
        )}
      </div>

      {/* RIGHT 3D VIEW */}
      <div style={{ flex: 1 }}>
        <Canvas shadows camera={{ position: [20, 15, 30], fov: 50 }}>
          <ambientLight intensity={0.5} />
          <directionalLight
            position={[10, 20, 10]}
            intensity={1}
            castShadow
          />

          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            receiveShadow
          >
            <planeGeometry args={[200, 200]} />
            <meshStandardMaterial color="#1f2937" />
          </mesh>

          <OrbitControls enableZoom enablePan enableRotate />

          {racks.map((rack, index) => (
            <Rack
              key={rack.id}
              rackIndex={index}
              rack={rack}
              onBoxClick={handleBoxClick}
            />
          ))}
        </Canvas>
      </div>
    </div>
  );
};

export default Warehouse3D;
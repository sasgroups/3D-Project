import { motion } from 'framer-motion-3d';

export function Box({ position, occupied, bagInfo, onHover, isHighlighted }) {
  const [hovered, setHovered] = useState(false);

  const boxColor = isHighlighted 
    ? '#f1c40f' 
    : (occupied ? '#27ae60' : '#bdc3c7');

  return (
    <motion.mesh
      position={position}
      castShadow
      receiveShadow
      initial={{ scale: 0 }}
      animate={{ scale: occupied ? 1 : 0.95 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      whileHover={{ scale: 1.1 }}
      onPointerOver={() => { setHovered(true); onHover?.(bagInfo); }}
      onPointerOut={() => { setHovered(false); onHover?.(null); }}
    >
      <boxGeometry args={[0.9, 0.9, 0.9]} />
      <meshStandardMaterial color={boxColor} transparent={!occupied} opacity={occupied ? 1 : 0.3} />
      {hovered && bagInfo && (
        <Html distanceFactor={8}>
          <div style={{ 
            background: '#1e1e2f', 
            color: 'white', 
            padding: '4px 8px', 
            borderRadius: '4px',
            fontSize: '12px',
            whiteSpace: 'nowrap',
            border: '1px solid #aaa',
            pointerEvents: 'none'
          }}>
            Bag: {bagInfo.bag_id}<br />Flight: {bagInfo.flight}
          </div>
        </Html>
      )}
    </motion.mesh>
  );
}
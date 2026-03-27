import { Color, PieceSymbol } from 'chess.js';
import { useMemo, useRef } from 'react';
import { MeshStandardMaterial, Vector3, Group, Vector2 } from 'three';
import { useFrame } from '@react-three/fiber';

interface PieceProps {
  type: PieceSymbol;
  color: Color;
  position: [number, number, number];
  onClick?: () => void;
  isSelected?: boolean;
}

export function Piece({ type, color, position, onClick, isSelected }: PieceProps) {
  const groupRef = useRef<Group>(null);
  const targetPos = useMemo(() => new Vector3(...position), [position]);

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.position.lerp(targetPos, 0.1);
      const dist = groupRef.current.position.distanceTo(targetPos);
      if (dist > 0.01) {
        groupRef.current.position.y = Math.sin((1 - dist / 4) * Math.PI) * 0.5;
      } else {
        groupRef.current.position.y = 0;
      }
    }
  });

  const material = useMemo(() => {
    const baseColor = color === 'w' ? '#f5f5dc' : '#2c1e14';
    const emissive = isSelected ? '#444400' : '#000000';
    return new MeshStandardMaterial({ 
      color: baseColor, 
      emissive, 
      roughness: 0.1, 
      metalness: 0.4,
      envMapIntensity: 1.5
    });
  }, [color, isSelected]);

  const feltMaterial = useMemo(() => {
    return new MeshStandardMaterial({
      color: color === 'w' ? '#1a4a1a' : '#4a1a1a',
      roughness: 0.9,
      metalness: 0,
    });
  }, [color]);

  const renderPiece = () => {
    const basePoints = [
      new Vector2(0.4, 0),
      new Vector2(0.4, 0.05),
      new Vector2(0.35, 0.1),
      new Vector2(0.2, 0.4),
      new Vector2(0.25, 0.45),
      new Vector2(0.2, 0.5),
    ];

    const feltBase = (
      <mesh position={[0, -0.02, 0]}>
        <cylinderGeometry args={[0.4, 0.4, 0.04, 32]} />
        <primitive object={feltMaterial} attach="material" />
      </mesh>
    );

    switch (type) {
      case 'p': // Pawn
        return (
          <group>
            {feltBase}
            <mesh material={material}>
              <latheGeometry args={[basePoints, 32]} />
            </mesh>
            <mesh position={[0, 0.6, 0]} material={material}>
              <sphereGeometry args={[0.22, 32, 32]} />
            </mesh>
          </group>
        );
      case 'r': // Rook
        return (
          <group>
            {feltBase}
            <mesh material={material}>
              <latheGeometry args={[basePoints, 32]} />
            </mesh>
            <mesh position={[0, 0.65, 0]} material={material}>
              <cylinderGeometry args={[0.3, 0.3, 0.4, 32]} />
            </mesh>
            {/* Battlements */}
            <group position={[0, 0.85, 0]}>
              {[0, 1, 2, 3].map(i => (
                <mesh key={i} rotation={[0, (i * Math.PI) / 2, 0]} position={[0.25, 0, 0]} material={material}>
                  <boxGeometry args={[0.15, 0.2, 0.15]} />
                </mesh>
              ))}
            </group>
          </group>
        );
      case 'n': // Knight
        return (
          <group>
            {feltBase}
            <mesh material={material}>
              <latheGeometry args={[basePoints, 32]} />
            </mesh>
            <group position={[0, 0.5, 0]}>
              <mesh material={material} rotation={[0.4, 0, 0]}>
                <boxGeometry args={[0.3, 0.6, 0.4]} />
              </mesh>
              <mesh position={[0, 0.3, 0.15]} rotation={[-0.4, 0, 0]} material={material}>
                <boxGeometry args={[0.25, 0.4, 0.3]} />
              </mesh>
              {/* Ears */}
              <mesh position={[0.1, 0.5, -0.1]} material={material}>
                <coneGeometry args={[0.05, 0.15, 4]} />
              </mesh>
              <mesh position={[-0.1, 0.5, -0.1]} material={material}>
                <coneGeometry args={[0.05, 0.15, 4]} />
              </mesh>
            </group>
          </group>
        );
      case 'b': // Bishop
        return (
          <group>
            {feltBase}
            <mesh material={material}>
              <latheGeometry args={[basePoints, 32]} />
            </mesh>
            <mesh position={[0, 0.7, 0]} material={material}>
              <sphereGeometry args={[0.25, 32, 32]} />
            </mesh>
            <mesh position={[0, 0.95, 0]} material={material}>
              <sphereGeometry args={[0.08, 16, 16]} />
            </mesh>
            <mesh position={[0, 0.7, 0]} rotation={[0, 0, 0.5]} material={material}>
              <boxGeometry args={[0.05, 0.4, 0.3]} />
            </mesh>
          </group>
        );
      case 'q': // Queen
        return (
          <group>
            {feltBase}
            <mesh material={material}>
              <latheGeometry args={[[...basePoints, new Vector2(0.15, 0.8), new Vector2(0.3, 0.9)], 32]} />
            </mesh>
            <mesh position={[0, 1.0, 0]} material={material}>
              <sphereGeometry args={[0.12, 16, 16]} />
            </mesh>
            <mesh position={[0, 0.85, 0]} rotation={[Math.PI / 2, 0, 0]} material={material}>
              <torusGeometry args={[0.25, 0.05, 16, 32]} />
            </mesh>
          </group>
        );
      case 'k': // King
        return (
          <group>
            {feltBase}
            <mesh material={material}>
              <latheGeometry args={[[...basePoints, new Vector2(0.15, 0.9), new Vector2(0.35, 1.0)], 32]} />
            </mesh>
            <group position={[0, 1.15, 0]}>
              <mesh material={material}>
                <boxGeometry args={[0.1, 0.4, 0.1]} />
              </mesh>
              <mesh material={material}>
                <boxGeometry args={[0.3, 0.1, 0.1]} />
              </mesh>
            </group>
          </group>
        );
      default:
        return null;
    }
  };

  return (
    <group ref={groupRef} onClick={(e) => { e.stopPropagation(); onClick?.(); }}>
      {renderPiece()}
    </group>
  );
}

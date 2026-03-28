import { Float, Text } from '@react-three/drei';
import { useMemo } from 'react';
import * as THREE from 'three';

export function Decorations() {
  return (
    <group>
      {/* Side Table with Coffee Pot */}
      <group position={[8, -0.5, -2]}>
        {/* Small Table */}
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[1.5, 1.2, 0.1, 32]} />
          <meshStandardMaterial color="#3d2b1f" roughness={0.8} />
        </mesh>
        <mesh position={[0, -0.5, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.1, 1, 8]} />
          <meshStandardMaterial color="#3d2b1f" />
        </mesh>

        {/* Coffee Pot */}
        <group position={[0, 0.5, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.4, 0.5, 1, 16]} />
            <meshStandardMaterial color="#444" metalness={0.8} roughness={0.2} />
          </mesh>
          {/* Spout */}
          <mesh position={[0.4, 0.2, 0]} rotation={[0, 0, -Math.PI / 4]}>
            <cylinderGeometry args={[0.05, 0.1, 0.4, 8]} />
            <meshStandardMaterial color="#444" metalness={0.8} roughness={0.2} />
          </mesh>
          {/* Handle */}
          <mesh position={[-0.45, 0.1, 0]}>
            <boxGeometry args={[0.1, 0.6, 0.1]} />
            <meshStandardMaterial color="#222" />
          </mesh>
          {/* Lid */}
          <mesh position={[0, 0.55, 0]}>
            <cylinderGeometry args={[0.35, 0.4, 0.1, 16]} />
            <meshStandardMaterial color="#444" metalness={0.8} roughness={0.2} />
          </mesh>
          
          {/* Steam Effect */}
          <Float speed={2} rotationIntensity={0.2} floatIntensity={1}>
            <group position={[0.45, 0.6, 0]}>
              {[0, 1, 2].map((i) => (
                <mesh key={i} position={[0, i * 0.3, 0]} scale={0.1 - i * 0.02}>
                  <sphereGeometry args={[1, 8, 8]} />
                  <meshStandardMaterial color="#ffffff" transparent opacity={0.2 - i * 0.05} />
                </mesh>
              ))}
            </group>
          </Float>
        </group>
      </group>

      {/* Scattered Books */}
      <group position={[-6, -0.5, 6]}>
        <Book position={[0, 0.1, 0]} rotation={[0, 0.2, 0]} color="#4a1a1a" title="CHESS" />
        <Book position={[0.2, 0.3, 0.1]} rotation={[0, -0.1, 0]} color="#1a3a4a" title="STRATEGY" />
        <Book position={[-1.5, 0.1, -0.5]} rotation={[0, 1.2, 0]} color="#1a4a1a" title="OPENINGS" />
      </group>

      {/* Potted Plant */}
      <group position={[-8, -0.5, -6]}>
        {/* Pot */}
        <mesh castShadow>
          <cylinderGeometry args={[0.8, 0.6, 1, 16]} />
          <meshStandardMaterial color="#8b4513" roughness={1} />
        </mesh>
        {/* Soil */}
        <mesh position={[0, 0.45, 0]}>
          <cylinderGeometry args={[0.75, 0.75, 0.1, 16]} />
          <meshStandardMaterial color="#3d2b1f" />
        </mesh>
        {/* Leaves (Simple spheres/cones) */}
        <group position={[0, 0.8, 0]}>
          <Float speed={1} rotationIntensity={0.2} floatIntensity={0.2}>
            <mesh position={[0, 0.5, 0]} castShadow>
              <sphereGeometry args={[0.6, 8, 8]} scale={[1, 1.5, 1]} />
              <meshStandardMaterial color="#2d5a27" roughness={0.8} />
            </mesh>
            <mesh position={[0.4, 0.2, 0.4]} rotation={[0.5, 0, 0.5]} castShadow>
              <sphereGeometry args={[0.4, 8, 8]} scale={[1, 1.2, 1]} />
              <meshStandardMaterial color="#3a6b35" roughness={0.8} />
            </mesh>
            <mesh position={[-0.4, 0.1, -0.3]} rotation={[-0.3, 0, -0.4]} castShadow>
              <sphereGeometry args={[0.45, 8, 8]} scale={[1, 1.3, 1]} />
              <meshStandardMaterial color="#2d5a27" roughness={0.8} />
            </mesh>
          </Float>
        </group>
      </group>

      {/* Another Coffee Cup */}
      <group position={[5, -0.5, 7]}>
        <mesh position={[0, 0.5, 0]} castShadow>
          <cylinderGeometry args={[0.5, 0.35, 0.7, 32]} />
          <meshStandardMaterial color="#f5f5f5" />
        </mesh>
        <mesh position={[0, 0.8, 0]}>
          <cylinderGeometry args={[0.45, 0.45, 0.05, 32]} />
          <meshStandardMaterial color="#4b3621" />
        </mesh>
      </group>

      {/* Table Lamp */}
      <group position={[7, -0.5, 5]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.8, 1, 0.1, 32]} />
          <meshStandardMaterial color="#333" />
        </mesh>
        <mesh position={[0, 1, 0]} castShadow>
          <cylinderGeometry args={[0.05, 0.05, 2, 8]} />
          <meshStandardMaterial color="#333" />
        </mesh>
        <group position={[0, 2, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.8, 1.2, 1, 32, 1, true]} />
            <meshStandardMaterial color="#e8d5b5" side={THREE.DoubleSide} transparent opacity={0.9} />
          </mesh>
          <pointLight intensity={1.5} distance={10} color="#ffcc88" />
        </group>
      </group>

      {/* Plate with Croissant */}
      <group position={[-5, -0.5, -7]}>
        {/* Plate */}
        <mesh receiveShadow>
          <cylinderGeometry args={[1.2, 1, 0.1, 32]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        {/* Croissant (Simple torus/sphere combo) */}
        <group position={[0, 0.2, 0]} rotation={[0, 0.5, 0]}>
          <mesh castShadow>
            <torusGeometry args={[0.4, 0.2, 8, 16, Math.PI]} />
            <meshStandardMaterial color="#d2691e" roughness={0.6} />
          </mesh>
          <mesh position={[0.4, 0, 0]} castShadow>
            <sphereGeometry args={[0.2, 8, 8]} />
            <meshStandardMaterial color="#d2691e" roughness={0.6} />
          </mesh>
          <mesh position={[-0.4, 0, 0]} castShadow>
            <sphereGeometry args={[0.2, 8, 8]} />
            <meshStandardMaterial color="#d2691e" roughness={0.6} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

function Book({ position, rotation, color, title }: any) {
  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow>
        <boxGeometry args={[1.2, 0.2, 1.8]} />
        <meshStandardMaterial color={color} />
      </mesh>
      {/* Pages */}
      <mesh position={[0, 0, 0.01]}>
        <boxGeometry args={[1.15, 0.18, 1.75]} />
        <meshStandardMaterial color="#fffbe6" />
      </mesh>
      {/* Title */}
      <Text
        position={[0, 0.11, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.15}
        color="white"
      >
        {title}
      </Text>
    </group>
  );
}

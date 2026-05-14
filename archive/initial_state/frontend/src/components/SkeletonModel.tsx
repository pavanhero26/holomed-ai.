import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh, Vector3 } from 'three';
import { useStore } from '../store/useStore';

const Bone = ({ position, size, name, color = "#94a3b8" }: { position: [number, number, number], size: [number, number, number], name: string, color?: string }) => {
  const meshRef = useRef<Mesh>(null);
  const [hovered, setHover] = useState(false);
  const { setSelectedBone, selectedBone } = useStore();
  
  const isSelected = selectedBone === name.toLowerCase();

  return (
    <mesh
      ref={meshRef}
      position={new Vector3(...position)}
      onPointerOver={() => setHover(true)}
      onPointerOut={() => setHover(false)}
      onClick={() => setSelectedBone(name.toLowerCase())}
    >
      <boxGeometry args={size} />
      <meshStandardMaterial 
        color={isSelected ? "#06b6d4" : (hovered ? "#2dd4bf" : color)} 
        emissive={isSelected ? "#06b6d4" : "#000"}
        emissiveIntensity={isSelected ? 0.5 : 0}
        metalness={0.8}
        roughness={0.2}
      />
    </mesh>
  );
};

const SkeletonModel = () => {
  const groupRef = useRef<any>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.005;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Skull */}
      <Bone name="Skull" position={[0, 2.2, 0]} size={[0.5, 0.6, 0.5]} />
      
      {/* Spine */}
      <Bone name="Spine" position={[0, 1, 0]} size={[0.1, 1.8, 0.1]} />
      
      {/* Ribs (Torso) */}
      <Bone name="Torso" position={[0, 1.4, 0]} size={[0.7, 0.8, 0.3]} />
      
      {/* Humerus (Arms) */}
      <Bone name="Humerus" position={[-0.5, 1.5, 0]} size={[0.1, 0.6, 0.1]} />
      <Bone name="Humerus" position={[0.5, 1.5, 0]} size={[0.1, 0.6, 0.1]} />
      
      {/* Femur (Legs) */}
      <Bone name="Femur" position={[-0.25, 0.2, 0]} size={[0.15, 0.8, 0.15]} />
      <Bone name="Femur" position={[0.25, 0.2, 0]} size={[0.15, 0.8, 0.15]} />
      
      {/* Pelvis */}
      <Bone name="Pelvis" position={[0, 0.7, 0]} size={[0.6, 0.2, 0.3]} />

      {/* Grid Helper for futuristic feel */}
      <gridHelper args={[10, 10, "#06b6d4", "#1e293b"]} position={[0, -0.5, 0]} />
    </group>
  );
};

export default SkeletonModel;

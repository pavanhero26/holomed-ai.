import React, { Suspense, useState, useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Html, Environment, ContactShadows, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { useAppStore } from '../store';

// Normalization mapping for inconsistent mesh names
const BONE_MAP: Record<string, string> = {
  'skull': 'Skull',
  'mandible': 'Mandible',
  'clavicle': 'Clavicle',
  'scapula': 'Scapula',
  'sternum': 'Sternum',
  'rib': 'Ribs',
  'vertebra': 'Vertebrae',
  'sacrum': 'Sacrum',
  'pelvis': 'Pelvis',
  'humerus': 'Humerus',
  'radius': 'Radius',
  'ulna': 'Ulna',
  'carpal': 'Carpals',
  'metacarpal': 'Metacarpals',
  'phalanx': 'Phalanges',
  'femur': 'Femur',
  'patella': 'Patella',
  'tibia': 'Tibia',
  'fibula': 'Fibula',
  'tarsal': 'Tarsals',
  'metatarsal': 'Metatarsals'
};

const CLINICAL_BONES = ['Femur', 'Radius', 'Skull', 'Pelvis', 'Tibia', 'Vertebrae'];

const normalizeBoneName = (meshName: string): string | null => {
  const name = meshName.toLowerCase();
  for (const [key, value] of Object.entries(BONE_MAP)) {
    if (name.includes(key)) return value;
  }
  return null;
};

const RealSkeleton = ({ controlsRef }: { controlsRef: any }) => {
  const { scene } = useGLTF('/models/Free Pack - Human Skeleton.glb');
  const { 
    selectedBone, 
    setSelectedBone, 
    focusMode, 
    isolateMode, 
    explodeMode, 
    clinicalMode,
    showLabels 
  } = useAppStore();
  const [hovered, setHovered] = useState<string | null>(null);
  
  const { camera } = useThree();
  const targetBox = useRef(new THREE.Box3());
  const targetCenter = useRef(new THREE.Vector3());
  const targetSize = useRef(new THREE.Vector3());

  // Clone scene to avoid shared state
  const skeleton = useMemo(() => {
    const clone = scene.clone();
    // Store original positions for explode mode
    clone.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.userData.originalPosition = child.position.clone();
        // Calculate a rough "outward" vector based on bounding box
        child.geometry.computeBoundingBox();
        const center = new THREE.Vector3();
        child.geometry.boundingBox?.getCenter(center);
        child.userData.outwardVector = center.clone().normalize();
      }
    });
    return clone;
  }, [scene]);

  useEffect(() => {
    skeleton.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        const boneName = normalizeBoneName(child.name);
        const isSelected = selectedBone && boneName === selectedBone;
        const isHovered = hovered && boneName === hovered;
        
        let color = '#ffffff';
        let emissive = '#000000';
        let emissiveIntensity = 0;
        let opacity = 1;
        let transparent = true;

        if (isolateMode && selectedBone && !isSelected) {
          opacity = 0.1;
        }

        if (clinicalMode && boneName && CLINICAL_BONES.includes(boneName)) {
          color = '#ffaa00';
          if (!isSelected && !isHovered) {
             emissive = '#ffaa00';
             emissiveIntensity = 0.2;
          }
        }

        if (isSelected) {
          color = '#00f3ff';
          emissive = '#00f3ff';
          emissiveIntensity = 1;
          opacity = 1;
        } else if (isHovered && !isolateMode) {
          color = '#55fbff';
          emissive = '#55fbff';
          emissiveIntensity = 0.5;
          opacity = 1;
        }

        child.material = new THREE.MeshStandardMaterial({
          color,
          emissive,
          emissiveIntensity,
          metalness: 0.2,
          roughness: 0.3,
          transparent,
          opacity
        });
        
        // Handle explode mode
        if (explodeMode && child.userData.originalPosition && child.userData.outwardVector) {
           child.position.lerp(child.userData.originalPosition.clone().add(child.userData.outwardVector.clone().multiplyScalar(5)), 0.1);
        } else if (child.userData.originalPosition) {
           child.position.lerp(child.userData.originalPosition, 0.1);
        }
      }
    });
  }, [skeleton, selectedBone, hovered, isolateMode, clinicalMode, explodeMode]);

  // Focus Camera Animation
  useFrame(() => {
    if (focusMode && selectedBone && controlsRef.current) {
      // Find the selected mesh to focus on
      let selectedMesh: THREE.Mesh | null = null;
      skeleton.traverse((child) => {
        if (child instanceof THREE.Mesh && normalizeBoneName(child.name) === selectedBone) {
          selectedMesh = child;
        }
      });

      if (selectedMesh) {
        targetBox.current.setFromObject(selectedMesh);
        targetBox.current.getCenter(targetCenter.current);
        targetBox.current.getSize(targetSize.current);

        const maxDim = Math.max(targetSize.current.x, targetSize.current.y, targetSize.current.z);
        const fov = (camera as THREE.PerspectiveCamera).fov * (Math.PI / 180);
        let cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2));
        cameraZ *= 2.0; // zoom out a little
        
        const targetCameraPos = new THREE.Vector3(targetCenter.current.x, targetCenter.current.y, targetCenter.current.z + cameraZ);
        
        camera.position.lerp(targetCameraPos, 0.05);
        controlsRef.current.target.lerp(targetCenter.current, 0.05);
        controlsRef.current.update();
      }
    }
  });

  return (
    <primitive 
      object={skeleton} 
      scale={0.08} 
      position={[0, -10, 0]}
      onClick={(e: any) => {
        e.stopPropagation();
        const boneName = normalizeBoneName(e.object.name);
        if (boneName) setSelectedBone(boneName);
      }}
      onPointerOver={(e: any) => {
        e.stopPropagation();
        const boneName = normalizeBoneName(e.object.name);
        if (boneName) setHovered(boneName);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={(e: any) => {
        e.stopPropagation();
        setHovered(null);
        document.body.style.cursor = 'auto';
      }}
    >
      {showLabels && selectedBone && (
        <Html position={[0, 150, 0]} center className="pointer-events-none">
          <div className="bg-black/80 text-primary border border-primary px-3 py-1 rounded text-xs font-bold uppercase tracking-widest backdrop-blur-sm whitespace-nowrap">
            {selectedBone}
          </div>
        </Html>
      )}
    </primitive>
  );
};

useGLTF.preload('/models/Free Pack - Human Skeleton.glb');

export const SkeletonViewer = () => {
  const { setSelectedBone, isImmersiveMode, setIsolateMode, setFocusMode, setExplodeMode, setClinicalMode } = useAppStore();
  const controlsRef = useRef<any>();

  const resetCamera = () => {
    if (controlsRef.current) {
      controlsRef.current.reset();
    }
    setSelectedBone(null);
    setIsolateMode(false);
    setFocusMode(false);
    setExplodeMode(false);
    setClinicalMode(false);
  };

  return (
    <div className={`w-full ${isImmersiveMode ? 'h-[800px]' : 'h-[600px]'} glass rounded-3xl border border-white/5 relative overflow-hidden group shadow-2xl transition-all duration-500`}>
      {/* HUD Info */}
      <div className="absolute top-8 left-8 z-10 pointer-events-none">
        <div className="flex items-center gap-3 mb-1">
           <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
           <h3 className="text-2xl font-black tracking-tighter uppercase text-white">Anatomical <span className="text-primary">System</span> Explorer</h3>
        </div>
        <p className="text-[10px] text-muted font-bold tracking-[0.4em] uppercase ml-5">HoloMed Advanced Diagnostic UI</p>
      </div>
      
      {/* HUD Controls */}
      <div className="absolute bottom-8 right-8 z-10 flex flex-col gap-3">
         <div className="px-4 py-2 bg-primary/10 rounded-xl border border-primary/20 text-[10px] font-black text-primary uppercase tracking-widest backdrop-blur-md">
            Neural Mapping Active
         </div>
         <button 
           onClick={resetCamera}
           className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 text-[10px] font-black text-muted hover:text-white uppercase tracking-widest transition-all flex items-center gap-2"
         >
           Reset Workspace
         </button>
      </div>

      <Canvas shadows dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[0, 5, 25]} fov={45} />
        <OrbitControls 
          ref={controlsRef}
          enablePan={true} 
          enableZoom={true}
          maxDistance={40} 
          minDistance={5}
          makeDefault
        />
        
        <ambientLight intensity={0.4} />
        <hemisphereLight intensity={0.5} groundColor="#000000" color="#ffffff" />
        <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#00f3ff" />
        <spotLight position={[0, 25, 0]} angle={0.4} penumbra={1} intensity={2} castShadow />

        <Suspense fallback={<Html center className="text-primary font-black uppercase tracking-[0.5em] animate-pulse">Loading Skeleton...</Html>}>
          <RealSkeleton controlsRef={controlsRef} />
          <ContactShadows position={[0, -10, 0]} opacity={0.4} scale={20} blur={2.5} far={4.5} />
          <Environment preset="city" />
        </Suspense>

        <fog attach="fog" args={['#020617', 15, 50]} />
      </Canvas>
      
      {/* Overlays */}
      <div className="absolute inset-0 pointer-events-none border-[1px] border-white/5" />
    </div>
  );
};

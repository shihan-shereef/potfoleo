import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF, Stage, useTexture } from '@react-three/drei';
import * as THREE from 'three';

export const HeroSpaceship = ({ rotationRef }: { rotationRef: React.MutableRefObject<number> }) => {
  const { scene } = useGLTF('/models/spaceship/Spaceship.glb');
  const meshRef = useRef<THREE.Group>(null);
  
  const tp = '/models/spaceship/Textures/';
  const texConfig = {
    axelMap: tp + 'Axels Diffuse.png',
    axelNormal: tp + 'Axels Normal.png',
    axelRough: tp + 'Axels Roughness.png',
    
    cableNormal: tp + 'Cables Normal.png',
    
    mainMap: tp + 'Main Body Diffuse.png',
    mainEmissive: tp + 'Main Body Emission.png',
    mainNormal: tp + 'Main Body Normal.png',
    mainRough: tp + 'Main Body Roughness.png',
    
    mainEngMap: tp + 'Main Engine Diffuse.png',
    mainEngEmissive: tp + 'Main Engine Emiision.png',
    mainEngNormal: tp + 'Main Engine Normal.png',
    mainEngRough: tp + 'Main Engine Roughness.png',
    
    smallEngMap: tp + 'Small Engine Diffuse.png',
    smallEngEmissive: tp + 'Small Engine Emiision.png',
    smallEngNormal: tp + 'Small Engine Normal.png',
    smallEngRough: tp + 'Small Engine Roughness.png',
  };

  const textures = useTexture(texConfig);

  useEffect(() => {
    Object.values(textures).forEach((tex) => {
      tex.flipY = false;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
    });

    // Color space configuration for proper PBR rendering
    textures.axelMap.colorSpace = THREE.SRGBColorSpace;
    textures.mainMap.colorSpace = THREE.SRGBColorSpace;
    textures.mainEmissive.colorSpace = THREE.SRGBColorSpace;
    textures.mainEngMap.colorSpace = THREE.SRGBColorSpace;
    textures.mainEngEmissive.colorSpace = THREE.SRGBColorSpace;
    textures.smallEngMap.colorSpace = THREE.SRGBColorSpace;
    textures.smallEngEmissive.colorSpace = THREE.SRGBColorSpace;

    scene.traverse((node: any) => {
      if (node.isMesh && node.material) {
        const m = node.material;
        const name = m.name.toLowerCase();
        
        // We create a new MeshStandardMaterial to isolate changes
        const newMat = new THREE.MeshStandardMaterial({ name: m.name });
        
        if (name.includes('axel')) {
          newMat.map = textures.axelMap;
          newMat.normalMap = textures.axelNormal;
          newMat.roughnessMap = textures.axelRough;
        } else if (name.includes('cable')) {
          newMat.normalMap = textures.cableNormal;
          newMat.color.setHex(0x111111);
          newMat.roughness = 0.5;
        } else if (name.includes('main body')) {
          newMat.map = textures.mainMap;
          newMat.normalMap = textures.mainNormal;
          newMat.roughnessMap = textures.mainRough;
          newMat.emissiveMap = textures.mainEmissive;
          newMat.emissive = new THREE.Color(0xffffff);
          newMat.emissiveIntensity = 2; // boost emission for spaceship engines
        } else if (name.includes('main engine')) {
          newMat.map = textures.mainEngMap;
          newMat.normalMap = textures.mainEngNormal;
          newMat.roughnessMap = textures.mainEngRough;
          newMat.emissiveMap = textures.mainEngEmissive;
          newMat.emissive = new THREE.Color(0xffffff);
          newMat.emissiveIntensity = 2;
        } else if (name.includes('small engine')) {
          newMat.map = textures.smallEngMap;
          newMat.normalMap = textures.smallEngNormal;
          newMat.roughnessMap = textures.smallEngRough;
          newMat.emissiveMap = textures.smallEngEmissive;
          newMat.emissive = new THREE.Color(0xffffff);
          newMat.emissiveIntensity = 2;
        } else {
           newMat.copy(m);
        }
        
        // Apply new material safely
        node.material = newMat;
        node.material.needsUpdate = true;
      }
    });
  }, [scene, textures]);

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y = THREE.MathUtils.lerp(
        meshRef.current.rotation.y,
        rotationRef.current,
        0.05
      );
    }
  });

  return (
    <Stage 
      environment="city" 
      intensity={0.6} 
      // Changed to frames: 1 because continuous shadows on a 150MB mesh will completely crash WebGL!
      shadows={{ type: 'contact', opacity: 0.65, blur: 2, frames: 1 }}
    >
      <group ref={meshRef}>
        <primitive object={scene} />
      </group>
    </Stage>
  );
};

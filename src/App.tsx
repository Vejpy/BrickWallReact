import { Physics, useBox } from '@react-three/cannon';
import { useState, useRef, useEffect } from 'react'
// import React from 'react'
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'

// Floor component outside App
function Floor({ position }: { position: [number, number, number] }) {
  const [ref] = useBox(() => ({
    position,
    args: [10, 0.2, 4], // width, height, depth
    type: 'Static',
  }));
  return (
    <mesh ref={ref} receiveShadow>
      <boxGeometry args={[10, 0.2, 4]} />
      <meshStandardMaterial color="#888" />
    </mesh>
  );
}

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <div>
        <a href="https://vite.dev" target="_blank">
          <img src={viteLogo} className="logo" alt="Vite logo" />
        </a>
        <a href="https://react.dev" target="_blank">
          <img src={reactLogo} className="logo react" alt="React logo" />
        </a>
      </div>
      <h1>Brick Wall</h1>
      <div className="card">
        <button onClick={() => setCount((count) => count + 1)}>
          count is {count}
        </button>
        <p>
          Edit <code>src/App.tsx</code> and save to test HMR
        </p>
      </div>
      <p className="read-the-docs">
        Click on the Vite and React logos to learn more
      </p>
      <div style={{ width: '100vw', height: '100vh' }}>
        <Canvas camera={{ position: [0, 5, 30], fov: 40 }}>
          <ambientLight intensity={0.5} />
          <directionalLight position={[10, 10, 5]} intensity={1} />
          <OrbitControls />
          <Physics gravity={[0, -20, 0]}>
            {/* Floor */}
            <Floor position={[0, -0.5, 0]} />
            {/* Brick Wall */}
            {/* Centered brick wall */}
            {Array.from({ length: 5 }).map((_, row) => (
              Array.from({ length: 10 }).map((_, col) => (
                <Brick
                  key={`brick-${row}-${col}`}
                  position={[col * 0.95 - 4.5, row * 0.42 + 0.5, 0]}
                  color={row % 2 === 0 ? '#b22222' : '#a0522d'}
                />
              ))
            ))}
            {/* Ball that launches on click */}
            <Ball position={[0, 2, 8]} direction={[0, 0, -1]} />
          </Physics>
        </Canvas>
      </div>
    </>
  )
}

export default App

// Brick component outside App
type BrickProps = {
  position: [number, number, number];
  color: string;
};

function Brick({ position, color }: BrickProps) {
  const [ref, api] = useBox(() => ({
    position,
    args: [0.9, 0.4, 0.4],
    mass: 1,
    type: 'Dynamic',
    restitution: 0.3,
    friction: 0.8,
  }));

  useEffect(() => {
    api.sleep(); // Freeze brick until impact
    // There is no 'collide' method on api, so we cannot subscribe to collision events here.
    // If you want to wake up the brick on collision, you need to handle it differently.
    // For now, just sleep the brick on mount.
  }, [api]);

  return (
    <mesh ref={ref} castShadow receiveShadow>
      <boxGeometry args={[0.9, 0.4, 0.4]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}

// Ball component outside App
type BallProps = {
  position: [number, number, number];
  direction: [number, number, number];
};

function Ball({ position, direction }: BallProps) {
  const [isDynamic, setIsDynamic] = useState(false);
  const [ref, api] = useBox(() => ({
    position,
    args: [0.5, 0.5, 0.5],
    mass: isDynamic ? 1 : 0,
    type: isDynamic ? 'Dynamic' : 'Static',
    restitution: 0.9,
    friction: 0.2,
  }), undefined, [isDynamic]);
  const launched = useRef(false);

  const handleClick = () => {
    if (!launched.current) {
      setIsDynamic(true);
      setTimeout(() => {
        api.velocity.set(direction[0] * 30, direction[1] * 30, direction[2] * 30);
      }, 50); // Give physics a frame to update
      launched.current = true;
    }
  };

  return (
    <mesh ref={ref} castShadow receiveShadow onClick={handleClick}>
      <sphereGeometry args={[0.25, 32, 32]} />
      <meshStandardMaterial color="#4682b4" />
    </mesh>
  );
}
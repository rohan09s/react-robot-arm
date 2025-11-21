import React, { useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Stats } from "@react-three/drei";
import RobotArm from "./RobotArm";
import ControlsPanel from "./ControlsPanel";

export default function App() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [jointTargets, setJointTargets] = useState({
    base: 0,
    shoulder: 0.4,
    elbow: -0.6,
    wrist: 0.3
  });

  return (
    <div style={{ height: "100vh", width: "100vw", display: "flex" }}>
      <div style={{ width: 320, background: "#0f1724", color: "#fff", padding: 12 }}>
        <h3 style={{marginTop:0}}>Robot Arm Controls</h3>
        <button onClick={() => setPlaying(p => !p)} style={{padding:8}}>
          {playing ? "Pause" : "Play"}
        </button>

        <div style={{marginTop:12}}>
          <label>Speed: {speed.toFixed(2)}</label>
          <input type="range" min="0" max="3" step="0.01" value={speed}
            onChange={e => setSpeed(Number(e.target.value))} style={{width:"100%"}} />
        </div>

        <div style={{marginTop:12}}>
          <h4 style={{marginBottom:6}}>Joint Targets (radians)</h4>
          <ControlsPanel jointTargets={jointTargets} setJointTargets={setJointTargets} />
        </div>

        {/* <p style={{fontSize:12, marginTop:16, color:"#cbd5e1"}}>
          This demo constructs a robot arm from primitives and animates joints procedurally in React.
        </p> */}
      </div>

      <div style={{ flex: 1 }}>
        <Canvas camera={{ position: [4, 3, 6], fov: 45 }}>
          <ambientLight intensity={0.6} />
          <directionalLight position={[5, 8, 5]} intensity={1.2} />
          <RobotArm playing={playing} speed={speed} jointTargets={jointTargets} />
          <OrbitControls />
          <Stats />
        </Canvas>
      </div>
    </div>
  );
}
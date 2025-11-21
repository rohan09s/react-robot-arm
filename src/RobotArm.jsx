import React, { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Robot arm hierarchy:
 * group (root)
 *  └ base (rotates around Y)
 *     └ shoulder (rotates around X)
 *        └ upperArm (mesh)
 *        └ elbow (rotates around X)
 *           └ foreArm (mesh)
 *           └ wrist (rotates around X)
 *              └ hand / gripper (mesh)
 *
 * We'll animate toward target angles (jointTargets) with damping.
 */

function Box({ args = [1, 1, 1], position = [0,0,0], color = "#999" }) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={args} />
      <meshStandardMaterial metalness={0.6} roughness={0.4} color={color} />
    </mesh>
  );
}

export default function RobotArm({ playing = true, speed = 1, jointTargets = {} }) {
  // Refs for joints/groups
  const rootRef = useRef();
  const baseRef = useRef();
  const shoulderRef = useRef();
  const elbowRef = useRef();
  const wristRef = useRef();

  // default target angles if not provided
  const targets = {
    base: jointTargets.base ?? 0,
    shoulder: jointTargets.shoulder ?? 0.4,
    elbow: jointTargets.elbow ?? -0.6,
    wrist: jointTargets.wrist ?? 0.3
  };

  // Smoothly approach target angles (simple damping)
  useFrame((state, delta) => {
    const dt = delta * speed;
    if (!baseRef.current) return;

    // function to damp a value towards target
    const damp = (current, target, lambda = 8) => current + (target - current) * Math.min(1, lambda * dt);

    // base yaw (around Y)
    baseRef.current.rotation.y = damp(baseRef.current.rotation.y, targets.base);

    // shoulder (rotate around X) - note negative to align axis
    shoulderRef.current.rotation.x = damp(shoulderRef.current.rotation.x, targets.shoulder);

    // elbow
    elbowRef.current.rotation.x = damp(elbowRef.current.rotation.x, targets.elbow);

    // wrist
    wristRef.current.rotation.x = damp(wristRef.current.rotation.x, targets.wrist);

    // optional small oscillation on end-effector when playing to make it look "alive"
    if (playing) {
      const t = state.clock.elapsedTime;
      const small = Math.sin(t * 3) * 0.02;
      wristRef.current.rotation.z = small;
    }
  });

  // Build geometry: sizes are arbitrary but look good visually
  // base
  const baseHeight = 0.4;
  // upper arm
  const upperLen = 1.6;
  const foreLen = 1.4;

  useEffect(() => {
    // place root a bit on plane
    if (rootRef.current) rootRef.current.position.set(0, baseHeight/2, 0);
  }, []);

  return (
    <group ref={rootRef}>
      {/* ground plane */}
      <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.001,0]} receiveShadow>
        <planeGeometry args={[20,20]} />
        <shadowMaterial opacity={0.25} />
      </mesh>

      {/* Base */}
      <group ref={baseRef}>
        <mesh position={[0, baseHeight/2, 0]}>
          <cylinderGeometry args={[0.4, 0.4, baseHeight, 32]} />
          <meshStandardMaterial color="#333" metalness={0.7} roughness={0.3} />
        </mesh>

        {/* Shoulder pivot (translate up to top of base) */}
        <group position={[0, baseHeight, 0]} ref={shoulderRef}>
          {/* shoulder block */}
          <mesh position={[0, 0.15, 0]}>
            <boxGeometry args={[0.5, 0.3, 0.7]} />
            <meshStandardMaterial color="#6066d0" metalness={0.5} roughness={0.3} />
          </mesh>

          {/* Upper arm */}
          <group position={[0, 0.15, 0]}>
            <mesh position={[0, upperLen/2, 0]} rotation={[0,0,0]}>
              <boxGeometry args={[0.24, upperLen, 0.24]} />
              <meshStandardMaterial color="#9aa7ff" metalness={0.4} roughness={0.35} />
            </mesh>

            {/* elbow pivot at end of upper arm */}
            <group position={[0, upperLen, 0]} ref={elbowRef}>
              <mesh position={[0, 0.1, 0]}>
                <sphereGeometry args={[0.18, 24, 24]} />
                <meshStandardMaterial color="#444" metalness={0.6} roughness={0.2} />
              </mesh>

              {/* Forearm */}
              <group position={[0, 0.1, 0]}>
                <mesh position={[0, foreLen/2 + 0.1, 0]}>
                  <boxGeometry args={[0.22, foreLen, 0.22]} />
                  <meshStandardMaterial color="#9aa7ff" metalness={0.4} roughness={0.35} />
                </mesh>

                {/* wrist pivot */}
                <group position={[0, foreLen + 0.2, 0]} ref={wristRef}>
                  <mesh position={[0, 0.06, 0]}>
                    <cylinderGeometry args={[0.12, 0.12, 0.12, 20]} />
                    <meshStandardMaterial color="#444" metalness={0.6} roughness={0.2} />
                  </mesh>

                  {/* gripper / hand */}
                  <group position={[0, 0.18, 0]}>
                    <mesh position={[-0.12, 0.18, 0]}>
                      <boxGeometry args={[0.08, 0.36, 0.08]} />
                      <meshStandardMaterial color="#2b6fdd" metalness={0.4} roughness={0.3} />
                    </mesh>
                    <mesh position={[0.12, 0.18, 0]}>
                      <boxGeometry args={[0.08, 0.36, 0.08]} />
                      <meshStandardMaterial color="#2b6fdd" metalness={0.4} roughness={0.3} />
                    </mesh>
                  </group>
                </group>
              </group>
            </group>
          </group>
        </group>
      </group>

      {/* simple base marker / grid */}
      <gridHelper args={[10, 10, "#222", "#333"]} position={[0,0,0]} />
    </group>
  );
}
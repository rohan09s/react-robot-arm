import React from "react";

export default function ControlsPanel({ jointTargets, setJointTargets }) {
  const update = (k, v) => setJointTargets(prev => ({ ...prev, [k]: Number(v) }));

  return (
    <div>
      <label>Base: {jointTargets.base.toFixed(2)}</label>
      <input type="range" min="-3.14" max="3.14" step="0.01" value={jointTargets.base}
        onChange={e => update("base", e.target.value)} style={{width:"100%"}} />
      <label>Shoulder: {jointTargets.shoulder.toFixed(2)}</label>
      <input type="range" min="-1.57" max="1.57" step="0.01" value={jointTargets.shoulder}
        onChange={e => update("shoulder", e.target.value)} style={{width:"100%"}} />
      <label>Elbow: {jointTargets.elbow.toFixed(2)}</label>
      <input type="range" min="-2.5" max="0.5" step="0.01" value={jointTargets.elbow}
        onChange={e => update("elbow", e.target.value)} style={{width:"100%"}} />
      <label>Wrist: {jointTargets.wrist.toFixed(2)}</label>
      <input type="range" min="-1.57" max="1.57" step="0.01" value={jointTargets.wrist}
        onChange={e => update("wrist", e.target.value)} style={{width:"100%"}} />
    </div>
  );
}
import { useEffect, useRef } from 'react';
import { initExplorer } from './explorer3d';
import './explorer.css';

// Interactive 3D apartment tower: drag to rotate, click a floor, choose an apartment, step inside.
export default function ApartmentExplorer() {
  const root = useRef(null);
  useEffect(() => {
    let off;
    try { off = initExplorer(root.current); } catch (e) { console.error('3D explorer failed to start', e); }
    return () => off && off();
  }, []);
  return (
    <section id="explorer" className="tx" ref={root} aria-label="Interactive 3D apartment explorer">
      <canvas id="c3" aria-label="Interactive 3D tower. Drag to rotate, click a floor to open it." />
      <div id="intro"><i /><i /><i /><b>TAPASWI</b></div>
      <div className="hud tx-top">
        <p className="eyebrow">Tapaswi Infra Projects India Pvt. Ltd.</p>
        <h1 id="hTitle">Pick a home.<br /><em>Open it.</em></h1>
        <p id="hSub">Drag to rotate the tower. Click any floor to open it, choose an apartment and step inside.</p>
      </div>
      <button id="todpill" className="tx-pill" type="button" />
      <aside id="floors" aria-label="Floors" />
      <div id="tip" hidden />
      <div id="fp" hidden>
        <button id="back" className="pill">← Back</button>
        <div><small id="fpK" /><h3 id="fpT" /></div>
        <div id="chips" />
      </div>
      <div className="hud ctr">
        <button id="hzin" className="ico" aria-label="Zoom in">+</button>
        <button id="hzout" className="ico" aria-label="Zoom out">−</button>
        <button id="hspin" className="ico on" aria-label="Auto rotate">⟳</button>
        <input id="bri" type="range" min="30" max="130" defaultValue="85" aria-label="Brightness" title="Brightness" />
        <button id="htod" className="ico" aria-label="Switch to morning view" title="Switch to morning view">☀</button>
        <button id="hreset" className="ico" aria-label="Reset view">⌂</button>
      </div>
    </section>
  );
}

import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export function initExplorer(root){
const offs=[];let dead=false,raf=0;const addEventListener=(t,f,o)=>{window.addEventListener(t,f,o);offs.push(()=>window.removeEventListener(t,f,o))};
const $=s=>root.querySelector(s),cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ez=t=>t*t*(3-2*t),rnd=Math.random;
const W=30,D=18,H=3.4,NF=8,Y0=4,LIFT=26,UN=[[-1,1],[1,1],[-1,-1],[1,-1]];
const cvs=$('#c3'),hero=root;
const ren=new THREE.WebGLRenderer({canvas:cvs,antialias:false,powerPreference:'high-performance'});
ren.setPixelRatio(Math.min(devicePixelRatio,1.75));ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.08;
const scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0x2e2236,.0036);
scene.environment=new THREE.PMREMGenerator(ren).fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.3;
const cam=new THREE.PerspectiveCamera(40,1,.1,1800);
const comp=new EffectComposer(ren,new THREE.WebGLRenderTarget(2,2,{type:THREE.HalfFloatType,samples:4}));
const bloom=new UnrealBloomPass(new THREE.Vector2(2,2),.5,.6,.92);comp.addPass(new RenderPass(scene,cam));comp.addPass(bloom);comp.addPass(new OutputPass());
/* ---------- dusk sky, clouds, lights ---------- */
const sky=new THREE.Mesh(new THREE.SphereGeometry(900,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
 uniforms:{top:{value:new THREE.Color(0x15142c)},mid:{value:new THREE.Color(0x7a3c5c)},hor:{value:new THREE.Color(0xb8683f)},sunD:{value:new THREE.Vector3(-1,.06,-.5).normalize()},sunC:{value:new THREE.Color(.8,.4,.18)}},
 vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 v;uniform vec3 top,mid,hor,sunC,sunD;void main(){float h=clamp(v.y,0.,1.);vec3 c=mix(hor,top,pow(h,.5));c=mix(c,mid,smoothstep(.0,.28,h)*(1.-smoothstep(.28,.7,h))*.75);c+=sunC*pow(max(dot(v,sunD),0.),9.)*.9;gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));scene.add(sky);
const cloudT=(()=>{const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');for(let i=0;i<26;i++){const x=40+rnd()*176,y=40+rnd()*50,r=22+rnd()*36,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(255,255,255,.5)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,256,128)}return new THREE.CanvasTexture(c)})();
const clouds=new THREE.Group();for(let i=0;i<22;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(520,200),new THREE.MeshBasicMaterial({map:cloudT,transparent:true,depthWrite:false,fog:false,opacity:.5+rnd()*.3,color:new THREE.Color().setHSL(.92-rnd()*.12,.45,.2+rnd()*.14)}));const a=rnd()*6.28,r=700;m.position.set(Math.cos(a)*r,60+rnd()*220,Math.sin(a)*r);m.lookAt(0,0,0);clouds.add(m)}scene.add(clouds);clouds.children.forEach(c=>{c.userData.b=c.material.color.clone();c.userData.o=c.material.opacity});
const hemi=new THREE.HemisphereLight(0x8a6aa8,0x3a2220,.45),sun=new THREE.DirectionalLight(0xff9a58,1.0),fill=new THREE.DirectionalLight(0xffcf9a,0);
sun.position.set(-80,30,-30);fill.position.set(10,60,30);scene.add(hemi,sun,fill);const rl=new THREE.PointLight(0xffc88a,0,45,1.5);scene.add(rl);
/* ---------- helpers ---------- */
const std=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.6,...o});
const amber=new THREE.MeshBasicMaterial({color:new THREE.Color(1.9,1.1,.4),toneMapped:false});
const glassM=new THREE.MeshPhysicalMaterial({color:0x1b2540,metalness:.85,roughness:.06,transparent:true,opacity:.4,envMapIntensity:2,depthWrite:false});
const bronze=std(0x4b3628,{metalness:.5,roughness:.4}),slabM=std(0xcdbfab),fCream=std(0xd6cbb9,{roughness:.95}),fWood=std(0x6a4631,{roughness:.5}),fDark=std(0x1b1a20,{roughness:.4}),fLin=std(0xf0eadf,{roughness:.95}),fMar=std(0xe8e3da,{roughness:.15}),fFloor=std(0x8c6a4a,{roughness:.4}),fRose=std(0x8a4a58,{roughness:.95}),fTeal=std(0x35595a,{roughness:.95}),fBrass=std(0xb98a4a,{metalness:.8,roughness:.3}),fPart=std(0xe9dfcd,{roughness:.8}),fLeaf=std(0x3f7a3a,{roughness:1});
const bag=()=>({g:[]}),bx=(b,w,h,d,x,y,z)=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(x,y,z);b.g.push(g)};
const mesh=(b,m,par)=>{if(!b.g.length)return null;const o=new THREE.Mesh(mergeGeometries(b.g),m);par.add(o);return o};
const uw=(i,u,lx,y,lz)=>new THREE.Vector3(UN[u][0]*(2.5+lx),Y0+i*H+y,UN[u][1]*(1.2+lz));
let gnd,farT,cityP,podLawn,ia=0,tod=0,todT=0,BR=.85;
/* ---------- environment: ground, trees, city lights ---------- */
{const g=new THREE.Mesh(new THREE.PlaneGeometry(1600,1600),std(0x1c1724,{roughness:1}));g.rotation.x=-Math.PI/2;g.position.y=-.05;scene.add(g);gnd=g;
 const tm=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),std(0x14201a,{roughness:1}),260),m4=new THREE.Matrix4();for(let i=0;i<260;i++){const a=rnd()*6.28,r=60+rnd()*220,s=5+rnd()*9;m4.compose(new THREE.Vector3(Math.cos(a)*r,s*.6,Math.sin(a)*r),new THREE.Quaternion(),new THREE.Vector3(s,s*1.2,s));tm.setMatrixAt(i,m4)}scene.add(tm);farT=tm;
 const n=700,a=new Float32Array(n*3);for(let i=0;i<n;i++){const t=rnd()*6.28,r=90+rnd()*420;a[i*3]=Math.cos(t)*r;a[i*3+1]=.6+rnd()*6;a[i*3+2]=Math.sin(t)*r}const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(a,3));cityP=new THREE.Points(pg,new THREE.PointsMaterial({color:new THREE.Color(2.4,1.6,.8),size:2.2,sizeAttenuation:false,toneMapped:false,fog:false,transparent:true}));scene.add(cityP)}
/* podium with landscaped terrace */
{const p=bag(),a=bag(),pl=bag(),tr=bag(),tc=bag();bx(p,54,Y0,38,0,Y0/2,0);bx(a,54.2,.12,38.2,0,Y0-.4,0);bx(a,54.2,.12,38.2,0,.4,0);
 const pod=mesh(p,std(0xb09c88,{roughness:.7}),scene);mesh(a,amber,scene);
 const lawn=new THREE.Mesh(new THREE.PlaneGeometry(52,36),std(0x23402a,{roughness:1}));lawn.rotation.x=-Math.PI/2;lawn.position.y=Y0+.02;scene.add(lawn);podLawn=lawn;
 const pool=new THREE.Mesh(new THREE.PlaneGeometry(12,5),new THREE.MeshBasicMaterial({color:new THREE.Color(.08,.5,1),toneMapped:false}));pool.rotation.x=-Math.PI/2;pool.position.set(18.5,Y0+.06,13);scene.add(pool);
 const tk=std(0x5a3f2a),g1=std(0x2f5a35,{roughness:1}),g2=std(0x3d6e3a,{roughness:1});
 [[-22,-12],[-22,0],[-22,12],[22,-12],[22,0],[-12,15],[-4,15],[4,15],[-12,-15],[0,-15],[12,-15],[24,-15],[-24,16],[22,16],[-24,-16]].forEach(([x,z],i)=>{const h=2.4+rnd()*1.6;bx(tr,.35,h,.35,x,Y0+h/2,z);const s=new THREE.Mesh(new THREE.IcosahedronGeometry(1.6+rnd(),1),i%2?g1:g2);s.position.set(x,Y0+h+1,z);scene.add(s);bx(tc,.3,.3,.3,x,Y0+.2,z);const l=bag();bx(l,.2,1,.2,x+1.4,Y0+.5,z+1.4);mesh(l,tk,scene);const lg=new THREE.Mesh(new THREE.SphereGeometry(.22,8,6),amber);lg.position.set(x+1.4,Y0+1.1,z+1.4);scene.add(lg)});mesh(tr,tk,scene)}
/* ---------- the tower: per-floor groups ---------- */
const F=[],hits=[],pads=[],pierMats=[];
function mkFloor(i){
 const g=new THREE.Group(),sh=new THREE.Group(),it=new THREE.Group();g.add(sh,it);g.position.y=Y0+i*H;
 const pm=std(0xd9ccb8,{roughness:.5});pierMats.push(pm);
 const pier=bag(),span=bag(),gl=bag(),bal=bag(),am=bag(),part=bag(),sl=bag();
 bx(sl,W+.4,.3,D+.4,0,-.15,0);
 for(const s of[-1,1]){const z=s*D/2;bx(span,W,.45,.32,0,.225,z);bx(span,W,.5,.32,0,H-.25,z);bx(gl,W,H-.95,.04,0,.45+(H-.95)/2,z);for(let x=-W/2;x<=W/2+.1;x+=3)bx(pier,.5,H-.95,.42,x,.45+(H-.95)/2,z);
  bx(bal,W-4,.22,2,0,-.11,s*(D/2+1));bx(am,W-4,.06,.08,0,1.05,s*(D/2+1.95));bx(gl,W-4,.95,.03,0,.55,s*(D/2+1.95));[-1,1].forEach(q=>bx(span,.3,H*.97,2.2,q*(W/2-2),H*.47,s*(D/2+1)));bx(am,W-1.2,.05,.12,0,H-.62,s*(D/2-.5));
  const x=s*W/2;bx(span,.32,.45,D,x,.225,0);bx(span,.32,.5,D,x,H-.25,0);bx(gl,.04,H-.95,D,x,.45+(H-.95)/2,0);for(let z2=-D/2;z2<=D/2+.1;z2+=3)bx(pier,.42,H-.95,.5,x,.45+(H-.95)/2,z2);bx(am,.12,.05,D-1.2,s*(W/2-.5),H-.62,0)}
 const fl=bag(),fm=bag(),fc=bag(),fw=bag(),fd=bag(),fn=bag(),fp=bag(),fr=bag(),ft=bag(),fb=bag(),la=bag(),pn=bag();
 UN.forEach(([sx,sz],u)=>{const U=(b,a,h,c,lx,y,lz)=>bx(b,a,h,c,sx*(2.5+lx),y,sz*(1.2+lz)),PH=H-.3,py=PH/2;
  U(part,4.4,PH,.14,2.2,py,0);U(part,6.7,PH,.14,9.15,py,0);U(part,.14,PH,7.8,0,py,3.9);U(part,3,PH,.14,1.5,py,3.6);U(part,7.5,PH,.14,8.75,py,3.6);U(part,.14,PH,3.6,4.4,py,1.8);U(part,.14,PH,1.2,6,py,.6);U(part,.14,PH,1.2,6,py,3);
  U(fl,12.5,.03,7.8,6.25,.015,3.9);U(fm,4.4,.04,3.6,2.2,.02,1.8);U(fc,4,.02,3,8.7,.03,5.3);
  U(fc,3,.8,1,8.7,.4,6.6);U(fc,3,.5,.2,8.7,.9,7.1);U(fw,1.2,.4,.7,8.7,.2,5.4);U(fd,2.4,.5,.4,8.7,.25,3.9);U(fd,1.6,.9,.06,8.7,1.25,3.78);U(fw,1.8,.75,.9,5.8,.38,6.6);
  U(fw,4,.9,.6,2.2,.45,7.4);U(fm,4,.05,.65,2.2,.92,7.4);U(fw,2.2,.9,.9,2.2,.45,5.3);U(fm,2.2,.05,1,2.2,.92,5.3);U(fc,.8,1.8,.7,.5,.9,4.2);
  U(fn,2.1,.55,2,11.2,.28,1.9);U(fn,.9,.12,.6,11.4,.6,1.2);U(fn,.9,.12,.6,11.4,.6,2.6);U(fw,.1,1.1,2.4,12.35,.65,1.9);U(fw,.5,.45,.5,12,.22,.5);U(fw,.5,.45,.5,12,.22,3.2);U(fw,.6,2.3,1.6,6.4,1.15,3.0);
  U(fm,1.4,.85,.55,1.2,.42,.4);U(fm,.8,.55,1.7,3.7,.28,1.8);U(fm,.4,.4,.6,.5,.2,3);
  U(am,6,.04,.1,8.7,H-.55,7.3);U(am,5,.04,.1,9,H-.55,.4);U(am,3.6,.04,.1,2.2,H-.55,7.4);
  /* extra furniture */
  [[5.2,5.95],[6.4,5.95],[5.2,7.25],[6.4,7.25]].forEach(([x,z],q)=>{U(fw,.45,.5,.45,x,.25,z);U(fw,.45,.5,.06,x,.75,z+(q<2?-.2:.2))});
  [1.5,2.2,2.9].forEach(x=>U(fd,.36,.7,.36,x,.35,4.55));
  U(fw,.5,.5,.5,6.9,.25,6.7);U(fw,.5,.5,.5,10.5,.25,6.7);U(fc,.9,.8,.9,11.4,.4,5.0);U(fc,.15,.7,.9,11.85,.9,5.0);
  U(fr,.5,.5,.14,7.6,.62,6.4);U(ft,.5,.5,.14,9.8,.62,6.4);U(fr,.14,.45,.45,6.6,.5,6.3);
  U(fb,.06,1.6,.06,10.7,.8,7.2);U(fb,.3,.04,.3,10.7,.02,7.2);U(la,.42,.36,.42,10.7,1.75,7.2);
  U(fw,1.6,2,.3,11.4,1,3.85);U(fd,1.0,.7,.04,5.6,1.7,3.7);U(la,.8,.03,.05,5.6,2.12,3.7);
  U(fw,1.2,.8,.35,5.1,.4,.4);U(fb,.4,.02,.3,5.1,.82,.4);
  U(fc,.5,.4,1.6,9.9,.2,1.9);U(fr,3.2,.02,2.6,10.2,.03,1.9);U(la,.22,.26,.22,12,.7,.5);U(la,.22,.26,.22,12,.7,3.2);
  U(fw,1.4,.04,.6,8.0,.75,.4);U(fw,.06,.75,.5,7.4,.37,.4);U(fw,.06,.75,.5,8.6,.37,.4);U(fw,.45,.5,.45,8.0,.25,1.1);U(fd,.5,.3,.04,8.0,1.0,.3);U(la,.12,.2,.12,8.5,.87,.5);
  U(fc,.08,2.9,1.2,12.3,1.45,4.2);U(fc,.08,2.9,1.2,12.3,1.45,7.2);
  U(fd,.8,.3,.5,2.2,2.3,7.4);[1.5,2.9].forEach(x=>{U(fb,.02,.7,.02,x,2.8,5.3);U(la,.26,.22,.26,x,2.35,5.3)});U(fb,.02,.7,.02,5.8,2.85,6.6);U(la,.55,.12,.55,5.8,2.45,6.6);
  U(fm,.9,.9,.05,1.2,1.55,.1);U(fb,.7,.03,.05,3.9,1.3,.1);U(fm,.5,.35,.5,3.5,.18,2.9);
  /* more interior: curtains, plants, shelves, art, dresser */
  U(fn,.9,2.6,.08,6.5,1.3,7.65);U(fn,.9,2.6,.08,11.2,1.3,7.65);U(fn,.08,2.6,.9,12.3,1.3,.7);U(fn,.08,2.6,.9,12.3,1.3,3.1);
  U(fw,.4,.4,.4,6.2,.2,4.2);U(pn,.8,.9,.8,6.2,.85,4.2);U(fw,.4,.4,.4,12,.2,7.4);U(pn,.9,1.2,.9,12,.95,7.4);U(fw,.35,.35,.35,9.0,.18,.3);U(pn,.7,.8,.7,9.0,.7,.3);U(pn,.4,.3,.3,.8,1.07,7.4);
  U(fw,.4,2.1,2,4.75,1.05,6.4);U(ft,.3,.25,.8,4.85,1.2,6.2);U(fr,.3,.25,.6,4.85,1.2,6.9);U(fb,.3,.25,.5,4.85,.7,6.4);U(fr,.3,.25,.7,4.85,1.7,6.6);
  U(fr,1.2,.8,.04,8.8,1.8,7.72);U(ft,.5,.7,.04,7.6,1.8,7.72);U(fb,.5,.7,.04,10,1.8,7.72);U(fw,1.4,.8,.45,11.3,.4,.3);U(fm,.9,1.1,.05,11.3,1.5,.08);
  U(fw,1.1,.7,.38,.7,2.1,7.55);U(fw,1.1,.7,.38,3.7,2.1,7.55);U(fb,.4,.1,.4,2.2,.98,5.3);U(fn,1.2,.02,.7,2.2,.03,1.5);U(fb,.8,.03,.04,4.2,1.2,.9);
  /* patio set on the balcony */
  if(sz>0){U(fw,.7,.04,.7,6.3,.7,-.9*0+8.9);U(fb,.06,.7,.06,6.3,.35,8.9);U(fd,.5,.45,.5,5.5,.25,8.9);U(fd,.5,.45,.5,7.1,.25,8.9)}
  const c=uw(i,u,6.25,.1,3.9);const pad=new THREE.Mesh(new THREE.PlaneGeometry(12.3,7.6),new THREE.MeshBasicMaterial({color:new THREE.Color(1.6,1,.4),transparent:true,opacity:.0,depthWrite:false,toneMapped:false}));pad.rotation.x=-Math.PI/2;pad.position.copy(c).setY(Y0+i*H+.25);pad.userData={f:i,u};pad.visible=false;scene.add(pad);pads.push(pad)});
 const mp=mesh(pier,pm,sh),mg=mesh(gl,glassM,sh);mesh(span,bronze,sh);mesh(bal,slabM,sh);mesh(am,amber,sh);mesh(part,fPart,sh);mesh(sl,slabM,g);
 mesh(fl,fFloor,it);mesh(fm,fMar,it);mesh(fc,fCream,it);mesh(fw,fWood,it);mesh(fd,fDark,it);mesh(fn,fLin,it);mesh(fr,fRose,it);mesh(ft,fTeal,it);mesh(fb,fBrass,it);mesh(la,amber,it);mesh(pn,fLeaf,it);
 mp.userData.f=i;mg.userData.f=i;hits.push(mp,mg);scene.add(g);F.push({g,sh,it,off:0,toff:0,sc:1,tsc:1,base:Y0+i*H});
}
for(let i=0;i<NF;i++)mkFloor(i);
{const r=bag(),a=bag();bx(r,W+3,.7,D+3,0,0,0);bx(a,W+3.1,.1,D+3.1,0,-.45,0);const roof=new THREE.Group();roof.position.y=Y0+NF*H+.35;scene.add(roof);mesh(r,slabM,roof);mesh(a,amber,roof);F.roof=roof;
 const pg=bag();bx(pg,10,.25,6,0,2.6,0);[[-4.6,-2.6],[4.6,-2.6],[-4.6,2.6],[4.6,2.6]].forEach(([x,z])=>bx(pg,.25,2.6,.25,x,1.3,z));mesh(pg,bronze,roof);roof.position.x=0;F.roofOff=0}
/* ---------- more exterior: road, cars, street lights, wall, gate, cabin, clubhouse, loungers, roof ---------- */
{const rd=bag(),cb=[bag(),bag(),bag()],wh=bag(),hl=bag(),wl=bag(),pl=bag(),dr=bag(),cl=bag(),lg=bag(),wd=bag(),rf=bag(),rg=bag();
 bx(rd,700,.06,14,0,.02,36);for(let x=-340;x<340;x+=10)bx(hl,4,.02,.25,x,.07,36);bx(dr,8,.05,10,0,.03,24);
 [[-46,33.5,1,0],[-30,33.5,1,1],[-12,33.5,1,2],[20,33.5,1,1],[40,33.5,1,0],[-38,38.5,-1,2],[-20,38.5,-1,0],[8,38.5,-1,1],[30,38.5,-1,2]].forEach(([x,z,d,c])=>{const b=cb[c];bx(b,4.4,.7,1.8,x,.6,z);bx(b,2.4,.62,1.6,x-.3*d,1.25,z);[-1.4,1.4].forEach(a=>[-.8,.8].forEach(w=>bx(wh,.7,.7,.25,x+a,.35,z+w)));bx(hl,.1,.22,1.3,x+2.2*d,.7,z);bx(rg,.1,.22,1.3,x-2.2*d,.7,z)});
 for(let x=-50;x<=50;x+=16){bx(pl,.2,7,.2,x,3.5,29.5);bx(pl,2,.15,.15,x+.8,7,29.5);bx(hl,1.2,.12,.5,x+1.5,6.9,29.5)}
 bx(wl,46,1.9,.5,-29,.95,26);bx(wl,46,1.9,.5,29,.95,26);[-5.5,5.5].forEach(x=>{bx(wl,1.2,3.2,1.2,x,1.6,26);bx(cl,1.3,.12,1.3,x,3.25,26)});for(let x=-4.5;x<=4.5;x+=.7)bx(pl,.1,2.2,.1,x,1.1,26);
 bx(wl,4,3,4,-10,1.5,30.5);bx(wd,4.6,.2,4.6,-10,3.1,30.5);bx(cl,3,1,.06,-10,1.8,28.45);
 bx(lg,10,.1,5,16,Y0+.05,-8.5);bx(cl,9.6,3.1,.1,16,Y0+1.6,-11);bx(cl,.1,3.1,4.6,11.3,Y0+1.6,-8.5);bx(cl,.1,3.1,4.6,20.7,Y0+1.6,-8.5);bx(wd,11.4,.3,6.4,16,Y0+3.3,-8.5);bx(hl,9,.08,.12,16,Y0+3.1,-5.9);
 [[15,16.4],[17,16.4],[19,16.4],[21,16.4],[23,16.4]].forEach(([x,z])=>{bx(wd,1.1,.25,2.1,x-.2+(x-15)*.0,Y0+.35,z+.2);bx(wd,1.1,.5,.2,x,Y0+.6,z+1.2)});
 for(let k=0;k<14;k++){const a=k/14*6.283,x=Math.cos(a)*25.2,z=Math.sin(a)*17.2;bx(pl,.2,.9,.2,x,Y0+.45,z);bx(hl,.3,.12,.3,x,Y0+.95,z)}
 bx(rf,3.4,.1,1.8,-9,.9,-4.5);bx(rf,3.4,.1,1.8,-9,.9,-2.2);bx(rf,3.4,.1,1.8,-9,.9,0);bx(rf,3.4,.1,1.8,-9,.9,2.2);bx(rf,3.4,.1,1.8,-9,.9,4.5);bx(wl,2.4,1.8,2.4,11,1.2,-5);
 const M2=[0x2b2f36,0xb9b3a8,0x6b2a2a];cb.forEach((b,i)=>mesh(b,std(M2[i],{metalness:.5,roughness:.35}),scene));
 mesh(rd,std(0x25222b,{roughness:.95}),scene);mesh(dr,std(0x8d8174,{roughness:.9}),scene);mesh(wh,std(0x111114),scene);mesh(hl,amber,scene);mesh(rg,std(0xff3a2a,{emissive:0xff2210,emissiveIntensity:2}),scene);mesh(wl,std(0xcfc5b6,{roughness:.9}),scene);mesh(pl,bronze,scene);mesh(cl,amber,scene);mesh(wd,fWood,scene);mesh(lg,std(0xd9ccb8),scene);
 mesh(rf,std(0x16203a,{metalness:.6,roughness:.3}),F.roof)}
const dl=new THREE.Group();dl.visible=false;scene.add(dl);{const dg=new THREE.CircleGeometry(.14,12);for(let k=0;k<13;k++){const d=new THREE.Mesh(dg,amber);d.rotation.x=Math.PI/2;dl.add(d)}}
const DLP=[[6,4.6],[8.7,4.6],[11.2,4.6],[6,6.6],[8.7,6.6],[11.2,6.6],[1.2,5],[3.2,5],[1.4,7],[3.2,7],[8,1],[11,1],[2.2,1.8]];
function setDL(i,u,on){dl.visible=on;if(on)dl.children.forEach((d,k)=>d.position.copy(uw(i,u,DLP[k][0],H-.1,DLP[k][1])))}
const ceil=new THREE.Mesh(new THREE.PlaneGeometry(W,D),std(0x2a2028,{roughness:.9,side:THREE.DoubleSide}));ceil.rotation.x=Math.PI/2;ceil.visible=false;scene.add(ceil);
/* ---------- controls, camera tween ---------- */
const ctl=new OrbitControls(cam,cvs);cvs.style.touchAction='pan-y';Object.assign(ctl,{enableDamping:true,enableZoom:false,enablePan:false,maxPolarAngle:1.5,minDistance:28,maxDistance:150,autoRotate:true,autoRotateSpeed:.45});
const TG=new THREE.Vector3(0,17,0);cam.position.set(130,55,150);ctl.target.copy(TG);
let tw=null;const fly=(p,t,d=2.4)=>{tw={p0:cam.position.clone(),t0:ctl.target.clone(),p1:new THREE.Vector3(...p),t1:new THREE.Vector3(...t),k:0,d}};ctl.addEventListener('start',()=>{if(st==='building')tw=null});
const K=()=>cam.aspect<1?1.75:1;const sc=(p,t)=>{const k=K();return[t[0]+(p[0]-t[0])*k,t[1]+(p[1]-t[1])*k,t[2]+(p[2]-t[2])*k]};
const HOME=()=>[sc([58,24,68],[0,17,0]),[0,17,0]];
/* ---------- state machine ---------- */
let st='building',selF=-1,selU=-1,spinOn=true;const el={fp:$('#fp'),fpK:$('#fpK'),fpT:$('#fpT'),chips:$('#chips'),top:$('.hud.tx-top'),floors:$('#floors')};
const num=(f,u)=>(f+1)*100+u+1;
const RC={Living:[8.5,4.8],Kitchen:[2.2,5.4],Bedroom:[9.3,1.9],Bathroom:[2.2,1.8]};
function lightsFor(f,u,r){ia=st==='building'?0:1;
 if(f>=0){const y=Y0+f*H+2.8;if(u>=0){const c=RC[r]||[6.25,3.9];rl.position.copy(uw(f,u,c[0],2.8,c[1]));rl.intensity=r&&RC[r]?20:24}else{rl.position.set(0,y,0);rl.intensity=22}}else rl.intensity=0}
function toBuilding(){st='building';setDL(0,0,false);selF=selU=-1;F.forEach(f=>{f.toff=0;f.tsc=1});ceil.visible=false;pads.forEach(p=>p.visible=false);ctl.autoRotate=spinOn;ctl.rotateSpeed=1;ctl.minDistance=28;ctl.maxDistance=150;
 fly(...HOME(),2.2);lightsFor(-1,-1);ui()}
function toFloor(i){st='floor';setDL(0,0,false);selF=i;selU=-1;F.forEach((f,j)=>{f.toff=j>i?LIFT:0;f.tsc=j===i?.3:1});ceil.visible=false;pads.forEach(p=>p.visible=p.userData.f===i);ctl.autoRotate=false;ctl.rotateSpeed=1;ctl.minDistance=20;ctl.maxDistance=110;
 const y=Y0+i*H;fly(...[sc([0,y+21,36],[0,y,0]),[0,y,0]],2.2);lightsFor(i,-1);ui()}
function toUnit(i,u){st='unit';setDL(0,0,false);selF=i;selU=u;F.forEach((f,j)=>{f.toff=j>i?LIFT:0;f.tsc=j===i?.3:1});ceil.visible=false;pads.forEach(p=>p.visible=p.userData.f===i);ctl.autoRotate=false;ctl.rotateSpeed=1;ctl.minDistance=8;ctl.maxDistance=60;
 const c=uw(i,u,6.25,0,3.9),k=K();fly([c.x,c.y+11*k,c.z+15*k],[c.x,c.y,c.z],2);lightsFor(i,u);ui()}
const ROOMS={Living:[[5.2,1.5,7.2],[10.5,1.1,4.2]],Kitchen:[[4.3,1.55,6.9],[1.0,1.0,4.6]],Bedroom:[[6.4,1.55,.7],[11.4,.9,2.4]],Bathroom:[[3.9,1.55,3.3],[1.0,.9,.7]]};
function toRoom(r){st='room';const i=selF,u=selU;F[i].tsc=1;ctl.autoRotate=false;ctl.rotateSpeed=-.45;ctl.minDistance=.02;ctl.maxDistance=.6;
 ceil.visible=true;ceil.position.y=Y0+i*H+H-.05;setDL(i,u,true);let p,l;
 if(r==='Plan'){const c=uw(i,u,6.25,0,3.9);F[i].tsc=.3;ceil.visible=false;setDL(i,u,false);ctl.rotateSpeed=1;ctl.minDistance=8;ctl.maxDistance=60;fly([c.x,c.y+24,c.z+.5],[c.x,c.y,c.z],2);lightsFor(i,u);ui(r);return}
 p=uw(i,u,...[ROOMS[r][0][0],ROOMS[r][0][1],ROOMS[r][0][2]]);l=uw(i,u,...[ROOMS[r][1][0],ROOMS[r][1][1],ROOMS[r][1][2]]);
 const d=l.clone().sub(p).normalize().multiplyScalar(.1);fly([p.x,p.y,p.z],[p.x+d.x,p.y+d.y,p.z+d.z],2.2);lightsFor(i,u,r);ui(r)}
function ui(room){const b=st==='building';el.top.classList.toggle('off',!b);el.fp.hidden=b;
 [...el.floors.children].forEach(x=>x.classList.toggle('on',+x.dataset.f===selF));
 if(st==='floor'){el.fpK.textContent='Floor '+(selF+1);el.fpT.textContent='Choose an apartment';el.chips.innerHTML='';[0,1,2,3].forEach(u=>{const c=document.createElement('button');c.textContent='Apartment '+num(selF,u);c.onclick=()=>toUnit(selF,u);el.chips.append(c)})}
 else if(st!=='building'){el.fpK.textContent='Sample layout · Floor '+(selF+1);el.fpT.textContent='Apartment '+num(selF,selU);el.chips.innerHTML='';['Plan','Living','Kitchen','Bedroom','Bathroom'].forEach(r=>{const c=document.createElement('button');c.textContent=r==='Plan'?'Floor plan':r;c.classList.toggle('on',r===room);c.onclick=()=>{[...el.chips.children].forEach(x=>x.classList.remove('on'));c.classList.add('on');toRoom(r)};el.chips.append(c)})}}
for(let i=NF-1;i>=0;i--){const b=document.createElement('button');b.textContent=i+1;b.dataset.f=i;b.title='Open floor '+(i+1);b.onclick=()=>toFloor(i);el.floors.append(b)}
$('#back').onclick=()=>{if(st==='room')toUnit(selF,selU);else if(st==='unit')toFloor(selF);else toBuilding()};
$('#hreset').onclick=toBuilding;$('#hzin').onclick=()=>zoom(.8);$('#hzout').onclick=()=>zoom(1.25);
$('#hspin').onclick=e=>{spinOn=!spinOn;e.currentTarget.classList.toggle('on',spinOn);if(st==='building')ctl.autoRotate=spinOn};
function zoom(f){if(st==='room')return;tw=null;const v=cam.position.clone().sub(ctl.target).multiplyScalar(f),l=v.length();if(l>ctl.minDistance&&l<ctl.maxDistance)cam.position.copy(ctl.target).add(v)}
/* ---------- picking ---------- */
const ray=new THREE.Raycaster(),mp=new THREE.Vector2(9,9),tip=$('#tip');let hov=-1,hovPad=null,dn=null;
cvs.addEventListener('pointermove',e=>{const r=cvs.getBoundingClientRect();mp.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);tip.style.left=e.clientX-r.left+'px';tip.style.top=e.clientY-r.top+'px'});
cvs.addEventListener('pointerleave',()=>mp.set(9,9));cvs.addEventListener('pointerdown',e=>dn=[e.clientX,e.clientY]);
cvs.addEventListener('pointerup',e=>{if(!dn||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>6)return;dn=null;
 if(st==='building'&&hov>=0)toFloor(hov);else if((st==='floor'||st==='unit')&&hovPad)toUnit(hovPad.userData.f,hovPad.userData.u)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.body.classList.contains('dopen')&&st!=='building'&&hero.getBoundingClientRect().bottom>0)$('#back').click()});
/* ---------- loop ---------- */
const size=()=>{const w=hero.clientWidth,h=hero.clientHeight;ren.setSize(w,h,false);comp.setSize(w,h);bloom.setSize(w,h);cam.aspect=w/h;cam.fov=w/h<1?58:40;cam.updateProjectionMatrix()};addEventListener('resize',size);size();
let live=true;const io=new IntersectionObserver(e=>live=e[0].isIntersecting,{threshold:.02});io.observe(hero);offs.push(()=>io.disconnect());
const P={top:[0x15142c,0x4a86c8],mid:[0x7a3c5c,0xa9cdee],hor:[0xb8683f,0xf3dcb8],fog:[0x2e2236,0xcfc4bb],hs:[0x8a6aa8,0xbcd6f5],hg:[0x3a2220,0x6a5a48],gnd:[0x30283a,0x56664a],far:[0x2a3a30,0x2d4b30],lawn:[0x2f5636,0x3f7a3a],sun:[0xff9a58,0xffe2b8]};
for(const k in P)P[k]=P[k].map(h=>new THREE.Color(h));
const mix=(o,k)=>o.copy(P[k][0]).lerp(P[k][1],tod),WH=new THREE.Color(0xf2efec),SU=sky.material.uniforms,Lr=(a,b)=>a+(b-a)*tod;
const tb=$('#htod'),tp=$('#todpill');const setT=v=>{todT=v;tb.textContent=v?'\u263E':'\u2600';const l=v?'Switch to night view':'Switch to morning view';tb.title=l;tb.setAttribute('aria-label',l);tb.classList.toggle('on',!!v);tp.textContent=v?'\u263E Night view':'\u2600 Morning view';tp.setAttribute('aria-label',l)};tb.onclick=tp.onclick=()=>setT(1-todT);addEventListener('keydown',e=>{if((e.key==='n'||e.key==='N')&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))setT(1-todT)});setT(todT);$('#bri').oninput=e=>{BR=e.target.value/100};
const clock=new THREE.Clock();let t0=0;
setTimeout(()=>{if(dead)return;$('#intro').classList.add('gone');fly(...HOME(),5.5)},1800);
(function loop(){if(dead)return;raf=requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime;if(!live)return;
 if(tw){tw.k+=dt/tw.d;const e=ez(cl(tw.k));cam.position.lerpVectors(tw.p0,tw.p1,e);ctl.target.lerpVectors(tw.t0,tw.t1,e);if(tw.k>=1)tw=null}
 tod+=(todT-tod)*Math.min(1,dt*2.2);
 mix(SU.top.value,'top');mix(SU.mid.value,'mid');mix(SU.hor.value,'hor');SU.sunD.value.set(-1,Lr(.06,.35),Lr(-.5,-.4)).normalize();SU.sunC.value.setRGB(Lr(.8,1),Lr(.4,.8),Lr(.18,.5));
 mix(scene.fog.color,'fog');scene.fog.density=Lr(.0036,.0024);mix(hemi.color,'hs');mix(hemi.groundColor,'hg');mix(sun.color,'sun');sun.intensity=Lr(1,1.6)*(1-.8*ia);sun.position.set(-80+10*tod,Lr(30,60),-30-10*tod);
 hemi.intensity=Lr(.8,.85)*(1-.4*ia)+ia*.08;fill.intensity=ia*Lr(.5,.25);scene.environmentIntensity=Lr(.15,.45)+ia*.05;ren.toneMappingExposure=Lr(1,.85)*(1-.4*ia)*BR;bloom.strength=Lr(.5,.22);bloom.threshold=Lr(.92,1)+ia*.05;
 amber.color.setRGB(Lr(1.9,.8),Lr(1.1,.5),Lr(.4,.2));cityP.material.opacity=1-tod;mix(gnd.material.color,'gnd');mix(farT.material.color,'far');mix(podLawn.material.color,'lawn');glassM.opacity=Lr(.4,.5);
 clouds.children.forEach(c=>{c.material.color.copy(c.userData.b).lerp(WH,tod);c.material.opacity=c.userData.o*Lr(1,.8)});
 ctl.update();sky.position.copy(cam.position);clouds.position.copy(cam.position);clouds.rotation.y=t*.004;
 const a=Math.min(1,dt*3);F.forEach(f=>{f.off+=(f.toff-f.off)*a;f.sc+=(f.tsc-f.sc)*a;f.g.position.y=f.base+f.off;f.sh.scale.y=f.sc});F.roof.position.y=Y0+NF*H+.35+F[NF-1].off;
 /* hover */
 ray.setFromCamera(mp,cam);let nh=-1,np=null;
 if(st==='building'&&!tw){const h=ray.intersectObjects(hits,false)[0];if(h)nh=h.object.userData.f}
 else if((st==='floor'||st==='unit')&&!tw){const h=ray.intersectObjects(pads.filter(p=>p.visible),false)[0];if(h)np=h.object}
 hov=nh;hovPad=np;cvs.style.cursor=(nh>=0||np)?'pointer':'';
 pierMats.forEach((m,i)=>m.emissive.setRGB(...(i===nh?[.5,.3,.1]:[0,0,0])));
 pads.forEach(p=>{if(p.visible){const on=p===np||(st==='unit'&&p.userData.f===selF&&p.userData.u===selU);p.material.opacity+=((on?.28:.06+.03*Math.sin(t*2+p.userData.u))-p.material.opacity)*.15}});
 tip.hidden=!(nh>=0||np);if(nh>=0)tip.textContent='Floor '+(nh+1)+' · click to open';if(np)tip.textContent='Apartment '+num(np.userData.f,np.userData.u);
 comp.render()})();
return()=>{dead=true;cancelAnimationFrame(raf);offs.forEach(f=>f());ctl.dispose();comp.dispose&&comp.dispose();ren.dispose();ren.forceContextLoss&&ren.forceContextLoss()};
}

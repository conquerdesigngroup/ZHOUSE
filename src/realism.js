/* ---------- realism: sharper sun shadows, shadow-casting ceiling lights, kitchen props ----------
   Spliced after kitchen.js, so it shares app.js's scope. Same rules as tools.js: no __HEAD__ /
   __DEFAULT__ strings and no literal closing script tag. */

var REAL_TOUCH=('ontouchstart' in window)||navigator.maxTouchPoints>0;
var REAL={expWalk:0.84,expOrbit:0.95,ptDist:11,ptK:0.85,envK:0.3,spotK:1.3,fillK:0.25,hemiK:0.72,walkHemiK:0.5,dir:new THREE.Vector3(0.4,0.8,0.4),full:null,fullTarget:new THREE.Vector3(),spots:[],t:0,walkBox:24};

// Sun: a bigger shadow map everywhere, and in walk mode a tight shadow box that follows you, so
// shadows of cabinets, door frames and furniture stay crisp instead of a few blurry texels.
(function(){var ms=REAL_TOUCH?2048:4096;if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}sun.shadow.mapSize.set(ms,ms);
  sun.shadow.bias=-0.00025;sun.shadow.normalBias=0.02;})();
var _realApplyLighting=applyLighting;
applyLighting=function(){_realApplyLighting();if(!house)return;
  REAL.dir.copy(sun.position).sub(sun.target.position).normalize();REAL.fullTarget.copy(sun.target.position);
  var sc=sun.shadow.camera;REAL.full={l:sc.left,r:sc.right,t:sc.top,b:sc.bottom};
  // Less flat fill so light and shadow read: softer sky/ambient, and the walk "headlamp" turned down.
  var wk=view.mode==='walk';hemi.intensity*=wk?REAL.walkHemiK:REAL.hemiK;amb.intensity*=0.5;if(wk)interior.intensity*=0.55;
  // Image-based light ignores walls and shadows, so it flattens interiors. Keep it mostly for
  // reflections: scale every material's env intensity down (originals remembered on the material).
  renderer.toneMappingExposure=wk?REAL.expWalk:REAL.expOrbit;
  var ek=REAL.envK;house.traverse(function(o){if(!o.isMesh)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(function(m){if(!m||!m.envMap)return;
    if(m.userData.e0==null)m.userData.e0=m.envMapIntensity;m.envMapIntensity=m.userData.e0*ek;});});
  REAL.t=0;realSpots(true);};

function realSunFrame(){if(!REAL.full)return;var sc=sun.shadow.camera,walk=view.mode==='walk';
  if(walk){var s=REAL.walkBox,step=2*s/sun.shadow.mapSize.x,x=Math.round(player.x/step)*step,z=Math.round(player.z/step)*step;
    sun.target.position.set(x,activeElev(),z);sun.position.copy(sun.target.position).addScaledVector(REAL.dir,110);
    if(sc.right!==s){sc.left=-s;sc.right=s;sc.top=s;sc.bottom=-s;sc.updateProjectionMatrix();}}
  else if(sc.right!==REAL.full.r){sc.left=REAL.full.l;sc.right=REAL.full.r;sc.top=REAL.full.t;sc.bottom=REAL.full.b;sc.updateProjectionMatrix();
    sun.target.position.copy(REAL.fullTarget);sun.position.copy(REAL.fullTarget).addScaledVector(REAL.dir,110);}}

// Ceiling lights: four spotlights with real shadows ride along with the four light fixtures
// nearest the camera, so pendants, recessed cans and lamps cast proper shadows when lights are on.
var REAL_NSPOT=REAL_TOUCH?2:4;
(function(){for(var i=0;i<REAL_NSPOT;i++){var L=new THREE.SpotLight(0xffe2b8,0,26,1.05,0.85,2);L.castShadow=true;var m=REAL_TOUCH?512:1024;L.shadow.mapSize.set(m,m);
  L.shadow.bias=-0.0005;L.shadow.normalBias=0.02;L.shadow.camera.near=0.25;L.shadow.camera.far=26;L.visible=false;scene.add(L);scene.add(L.target);REAL.spots.push(L);}})();
function realSources(){var out=[],E=activeElev();
  fixtureObjs.forEach(function(o){var f=o.f;if(['recessed','pendant','light','fan'].indexOf(f.kind)<0)return;var C=fixCeil(f);
    out.push({x:f.x,y:E+(f.kind==='pendant'?C-2.62:C-0.12),z:f.y,i:f.kind==='pendant'?0.75:f.kind==='recessed'?0.7:0.6,a:f.kind==='pendant'?0.95:1.05});});
  model.items.forEach(function(it){if(it.kind!=='lamp')return;out.push({x:it.cx,y:E+(it.elev||0)+it.h-0.4,z:it.cy,i:0.5,a:1.35});});
  return out;}
function realSpots(force){var on=!!view.lightsOn&&!!house;if(!on){REAL.spots.forEach(function(L){L.visible=false;});return;}
  var cp=camera.position,src=realSources().map(function(s){var dx=s.x-cp.x,dz=s.z-cp.z;s.k=dx*dx+dz*dz;return s;}).sort(function(a,b){return a.k-b.k;});
  var used=[];REAL.spots.forEach(function(L,i){var s=src[i];if(!s){L.visible=false;return;}L.visible=true;L.position.set(s.x,s.y,s.z);L.target.position.set(s.x,s.y-6,s.z);L.target.updateMatrixWorld();
    L.intensity=s.i*REAL.spotK;L.angle=s.a;used.push(s);});
  // The plain (shadowless) point light at each of those fixtures steps back to a little fill, so the
  // shadowed spotlight does most of the lighting there and its shadows actually read.
  if(lightsG)lightsG.children.forEach(function(P){if(!P.isPointLight)return;if(P.userData.i0==null)P.userData.i0=P.intensity;var near=used.some(function(s){var dx=s.x-P.position.x,dz=s.z-P.position.z;return dx*dx+dz*dz<0.8;});
    P.intensity=P.userData.i0*REAL.ptK*(near?REAL.fillK:1);P.distance=REAL.ptDist;});}
function realFrame(dt){realSunFrame();REAL.t-=dt;if(REAL.t<=0){REAL.t=0.35;realSpots();}}

// ---------- kitchen details ----------
function realMatC(key,col,o){o=o||{};var k='rm|'+key;if(KCACHE[k])return KCACHE[k];var m=new THREE.MeshStandardMaterial({color:new THREE.Color(col).convertSRGBToLinear(),roughness:o.r==null?0.5:o.r,metalness:o.m||0});
  if(o.map)m.map=o.map;if(ENV&&o.env){m.envMap=ENV;m.envMapIntensity=o.env;}return (KCACHE[k]=m);}
function realWood(){if(KCACHE.rwood)return KCACHE.rwood;var m=realMatC('woodb','#b3814f',{r:0.55});m.map=kitGrain(true).V[0].clone();m.map.needsUpdate=true;m.map.repeat.set(0.5,0.5);m.color.set('#e8c49c').convertSRGBToLinear();return (KCACHE.rwood=m);}
function realBlobMat(){if(KCACHE.blob)return KCACHE.blob;var c=kitCanvas(128,function(g,N){var gr=g.createRadialGradient(N/2,N/2,0,N/2,N/2,N/2);gr.addColorStop(0,'rgba(0,0,0,0.55)');gr.addColorStop(0.45,'rgba(0,0,0,0.3)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,N,N);});
  return (KCACHE.blob=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));}
// Soft contact shadow under a prop, so small things sit on the counter instead of floating.
function realBlob(g,x,y,z,rx,rz,op){var m=new THREE.Mesh(new THREE.PlaneGeometry(rx*2,(rz||rx)*2),realBlobMat());m.rotation.x=-Math.PI/2;m.position.set(x,y+0.004,z);m.renderOrder=2;if(op!=null){m.material=m.material.clone();m.material.opacity=op;}g.add(m);return m;}
function realMesh(g,geo,m,x,y,z){var o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;}
function realBoard(g,x,y,z){realBlob(g,x+0.3,y,z+0.12,0.95,0.3);var W=realWood(),b=realMesh(g,new THREE.BoxGeometry(1.05,1.45,0.06),W,x,y+0.72,z);b.rotation.x=-0.16;
  var r=realMesh(g,new THREE.CylinderGeometry(0.52,0.52,0.06,40),W,x+0.62,y+0.62,z+0.12);r.rotation.x=Math.PI/2-0.2;}
function realCrock(g,x,y,z){realBlob(g,x,y,z,0.36);var cer=realMatC('cer','#f1eee8',{r:0.25,env:0.5});realMesh(g,new THREE.CylinderGeometry(0.21,0.19,0.52,28),cer,x,y+0.26,z);
  var hw=kitHW(),wd=realWood();[[-0.07,0.05,-0.15,hw],[0.06,-0.04,0.12,wd],[0.0,0.08,0.05,hw],[0.08,0.06,-0.08,wd],[-0.06,-0.06,0.18,hw]].forEach(function(p,i){
    var s=realMesh(g,new THREE.CylinderGeometry(0.022,0.03,0.9+i*0.05,10),p[3],x+p[0],y+0.68,z+p[1]);s.rotation.set(p[2],0,p[2]*0.8);
    if(i%2===0){var head=realMesh(g,new THREE.SphereGeometry(0.075,14,8),p[3],x+p[0]+Math.sin(p[2])*0.04,y+1.14+i*0.02,z+p[1]);head.scale.set(1,0.35,1.4);}});}
function realFruit(g,x,y,z){realBlob(g,x,y,z,0.72);var bowl=realMatC('bowl','#2b2b2e',{r:0.35,env:0.4});var b=realMesh(g,new THREE.SphereGeometry(0.55,36,12,0,Math.PI*2,Math.PI*0.6,Math.PI*0.4),bowl,x,y+0.48,z);b.material.side=THREE.DoubleSide;
  var lem=realMatC('lemon','#e9c443',{r:0.45}),grn=realMatC('lime','#79a83c',{r:0.45}),R=rng(Math.round(x*97+z*31));
  for(var i=0;i<8;i++){var a=i/8*Math.PI*2+R()*0.4,rr=i<6?0.26:0.08,f=realMesh(g,new THREE.SphereGeometry(0.13,18,12),i%3===2?grn:lem,x+Math.cos(a)*rr,y+(i<6?0.12:0.25),z+Math.sin(a)*rr);f.scale.set(1,0.85,1.25);f.rotation.y=a;}}
function realVase(g,x,y,z){realBlob(g,x,y,z,0.28);var cer=realMatC('vase','#d9d3c8',{r:0.6});realMesh(g,new THREE.CylinderGeometry(0.12,0.16,0.62,24),cer,x,y+0.31,z);
  var st=realMatC('stem','#5f7d43',{r:0.7}),lf=realMatC('leaf','#6e9150',{r:0.65}),R=rng(Math.round(x*13+z*7));
  for(var i=0;i<6;i++){var a=i/6*Math.PI*2,tilt=0.25+R()*0.25,len=0.9+R()*0.5,s=realMesh(g,new THREE.CylinderGeometry(0.012,0.016,len,6),st,x+Math.cos(a)*Math.sin(tilt)*len/2,y+0.6+Math.cos(tilt)*len/2,z+Math.sin(a)*Math.sin(tilt)*len/2);
    s.rotation.set(Math.sin(a)*tilt,0,-Math.cos(a)*tilt);for(var k=0;k<3;k++){var t=0.45+k*0.22,l=realMesh(g,new THREE.SphereGeometry(0.09,10,6),lf,x+Math.cos(a)*Math.sin(tilt)*len*t,y+0.6+Math.cos(tilt)*len*t,z+Math.sin(a)*Math.sin(tilt)*len*t);l.scale.set(1.3,0.2,0.6);l.rotation.set(R(),a,R());}}}
function realSoap(g,x,y,z){realBlob(g,x,y,z,0.15);var gl=realMatC('soapg','#e9e2d6',{r:0.2,env:0.5});realMesh(g,new THREE.CylinderGeometry(0.075,0.075,0.42,20),gl,x,y+0.21,z);var hw=kitHW();
  realMesh(g,new THREE.CylinderGeometry(0.02,0.02,0.12,10),hw,x,y+0.48,z);var sp=realMesh(g,new THREE.BoxGeometry(0.03,0.025,0.14),hw,x,y+0.54,z+0.05);}
function realBooks(g,x,y,z){realBlob(g,x+0.15,y,z,0.4,0.45);var cols=['#33473f','#b8a98e','#7a3b2e'],R=rng(5);cols.forEach(function(c,i){var h=0.75+R()*0.15;var b=realMesh(g,new THREE.BoxGeometry(0.14,h,0.62),realMatC('book'+i,c,{r:0.8}),x+i*0.15,y+h/2,z);});}

// Free stretches of worktop along a run (x in local item space), skipping the range/fridge gaps and the sink.
function realFree(it,w,d){var R=kitInRun(it,w,d),cut=R.gaps.filter(function(p){return !p.top;}).map(function(p){return [p.x0-0.15,p.x1+0.15];});
  R.sinks.forEach(function(k){cut.push([k.x-k.w/2-0.9,k.x+k.w/2+0.9]);});var segs=[[-w/2+0.2,w/2-0.2]];
  cut.forEach(function(p){var out=[];segs.forEach(function(s){if(p[1]<=s[0]||p[0]>=s[1]){out.push(s);return;}if(p[0]>s[0])out.push([s[0],p[0]]);if(p[1]<s[1])out.push([p[1],s[1]]);});segs=out;});
  return {segs:segs.filter(function(s){return s[1]-s[0]>0.7;}).sort(function(a,b){return (b[1]-b[0])-(a[1]-a[0]);}),sinks:R.sinks};}
function realProps(it,g,w,d,h){if(it.props==='none'||!it.front)return;var top=h,F=realFree(it,w,d),S=F.segs;
  if(it.kind==='counter'&&h<=3.6){var zb=-d/2+0.34;
    if(S[0]){var s=S[0],L=s[1]-s[0];realBoard(g,s[0]+Math.min(0.75,L/2),top,zb);if(L>2.2)realCrock(g,s[1]-0.45,top,zb+0.05);}
    if(S[1]){var s1=S[1];if(s1[1]-s1[0]>1.2)realBooks(g,s1[0]+0.25,top,zb+0.05);else realVase(g,(s1[0]+s1[1])/2,top,zb+0.05);}
    F.sinks.forEach(function(k){if(Math.abs(k.z)<d/2)realSoap(g,k.x+k.w/2+0.35,top,zb+0.05);});}
  if(it.kind==='island'){var sk=F.sinks[0];var fx=sk?(sk.x>0?sk.x-sk.w/2-1.6:sk.x+sk.w/2+1.6):-w/4;fx=clamp(fx,-w/2+0.7,w/2-0.7);
    realFruit(g,fx,top,0.15);realVase(g,clamp(fx+(fx<0?-0.95:0.95),-w/2+0.4,w/2-0.4),top,-0.35);
    if(sk)realSoap(g,sk.x+(sk.x>0?-1:1)*(sk.w/2+0.3),top,sk.z+(sk.z>0?-0.55:0.55));}}

// Crown moulding on top of wall cabinets, like the trim kits IKEA sells for SEKTION.
function realCrown(it,g,w,d,h,front){var m=front?kitFrontMat(front,true):kitBody(),hh=0.22,o=0.07;
  var c=kb(g,w+2*o,hh,0.09,m,0,h+hh/2,d/2+o-0.045);var c2=kb(g,w+2*o,0.04,d+o,m,0,h+hh-0.02,o/2);
  var sL=kb(g,0.09,hh,d+o,m,-w/2-o+0.045,h+hh/2,o/2),sR=kb(g,0.09,hh,d+o,m,w/2+o-0.045,h+hh/2,o/2);
  var c3=kb(g,w+2*o+0.04,0.05,0.12,m,0,h+0.025,d/2+o-0.02);}
var _realKitWall=kitWall;kitWall=function(it,g,w,d,h,front){var r=_realKitWall(it,g,w,d,h,front);if(it.crown!=='none'&&(it.elev||0)+h<roomCeilAt(it)-0.3)realCrown(it,g,w,d,h,front||'enkoping');return r;};
function roomCeilAt(it){var r=roomAt(it.cx,it.cy);return r?roomCeil(r):model.specs.ceiling;}
var _realKitRun=kitRun;kitRun=function(it,g,w,d,h,front,splash){var r=_realKitRun(it,g,w,d,h,front,splash);realProps(it,g,w,d,h);return r;};
var _realKitIsland=kitIsland;kitIsland=function(it,g,w,d,h,front){var r=_realKitIsland(it,g,w,d,h,front);realProps(it,g,w,d,h);return r;};
(function(){var F=FIELDS.item,i=-1;F.forEach(function(f,j){if(f.k==='hood')i=j;});
  F.splice(i>=0?i+1:F.length,0,{k:'props',label:'Styling',kind:'select',options:[['','A few props (board, fruit, plants)'],['none','Clear counter']],when:function(o){return !!o.front&&(o.kind==='counter'||o.kind==='island');}},
    {k:'crown',label:'Crown moulding',kind:'select',options:[['','Yes'],['none','No']],when:function(o){return o.kind==='wallcab';}});})();

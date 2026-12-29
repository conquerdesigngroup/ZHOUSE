/* ---------- kitchen: IKEA-style cabinet runs (SEKTION boxes with ENKÖPING fronts) ----------
   build.mjs splices this file in right after tools.js, so it shares app.js's scope.
   An item with `front` set ('enkoping' or 'enkoping-walnut') is drawn as real cabinetry instead of a box:
   4½" toe kick, 30" boxes, ¾" shaker fronts (slim frame, recessed panel, wood-effect foil), black knobs
   and cup pulls, 1½" worktop with sink cut-outs, and a tile backsplash on wall runs.
   Kinds that use it: counter, island, cabinet, dishwasher, plus three added here:
   wallcab (wall cabinet; hang it with "Off the floor"; glass / hood options), cornercab (diagonal
   corner base, walls behind and to the right) and microwave (built-in microwave drawer).
   Sizes follow IKEA's US SEKTION grid: base 24" deep × 30" box, wall 15" deep × 30"/40" tall,
   module widths 12–36". A run splits itself into those modules around the range, microwave,
   dishwasher and sink that sit on it, so moving an appliance in the plan re-lays the fronts. */
var KIN=1/12,K_TOE=4.5*KIN,K_TOP=1.5*KIN,K_FT=0.75*KIN,K_GAP=0.125*KIN,K_OVER=1*KIN;
var KIT_FRONTS=[['','Plain box'],['enkoping','ENKÖPING white wood effect'],['enkoping-walnut','ENKÖPING brown walnut effect']];
var KIT_COL={'enkoping':'#ebe8e1','enkoping-walnut':'#6a4a35'};
var KIT_KINDS=['counter','island','cabinet','dishwasher','wallcab','cornercab','microwave'];
var KCACHE={};
function kitCanvas(N,draw){var c=document.createElement('canvas');c.width=c.height=N;draw(c.getContext('2d'),N);return c;}
function kitTex(c,color){var t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;if(color)t.encoding=THREE.sRGBEncoding;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t;}
function kitRot(c){return kitCanvas(c.width,function(g,N){g.translate(N,0);g.rotate(Math.PI/2);g.drawImage(c,0,0);});}
// Wood-effect foil: long, slightly wavy grain lines. dark=true for walnut (strong figure), false for the
// white foil (a faint grain you only see in raking light). Drawn vertical; rails use a rotated copy.
function kitGrain(dark){var key='grain'+dark;if(KCACHE[key])return KCACHE[key];var R=rng(dark?4242:777);
  var map=kitCanvas(512,function(g,N){g.fillStyle='#f6f6f6';g.fillRect(0,0,N,N);
    for(var b=0;b<26;b++){var x=R()*N,w=8+R()*40;g.fillStyle='rgba('+(dark?'40,24,10':'120,100,80')+','+(dark?0.04+R()*0.1:0.006+R()*0.012)+')';g.fillRect(x,0,w,N);g.fillRect(x-N,0,w,N);}
    for(var k=0;k<(dark?260:180);k++){var x0=R()*N,amp=1+R()*(dark?7:4),ph=R()*7,fq=40+R()*120,a=dark?0.05+R()*0.22:0.008+R()*0.022;
      g.strokeStyle='rgba('+(dark?'35,20,8':'90,75,60')+','+a+')';g.lineWidth=0.5+R()*(dark?2.2:1.4);
      [0,-N,N].forEach(function(o){g.beginPath();for(var y=0;y<=N;y+=8){var xx=x0+o+Math.sin(y/fq*Math.PI*2+ph)*amp+Math.sin(y/23+ph)*amp*0.2;if(y)g.lineTo(xx,y);else g.moveTo(xx,y);}g.stroke();});}
    speckle(g,N,N,dark?2500:1200,dark?0.06:0.025,1.6,R);});
  var bump=kitCanvas(256,function(g,N){g.fillStyle='#808080';g.fillRect(0,0,N,N);for(var k=0;k<120;k++){var x=R()*N;g.fillStyle='rgba(40,40,40,'+(0.08+R()*0.18)+')';g.fillRect(x,0,0.6+R()*1.2,N);}speckle(g,N,N,3000,0.12,1.4,R);});
  KCACHE[key]={V:[kitTex(map,true),kitTex(bump)],H:[kitTex(kitRot(map),true),kitTex(kitRot(bump))]};return KCACHE[key];}
function kitFrontMat(front,horiz){var key='f|'+front+'|'+!!horiz;if(KCACHE[key])return KCACHE[key];var dark=front==='enkoping-walnut',T=kitGrain(dark)[horiz?'H':'V'];
  var m=new THREE.MeshStandardMaterial({color:new THREE.Color(KIT_COL[front]||KIT_COL.enkoping).convertSRGBToLinear(),map:T[0],bumpMap:T[1],bumpScale:dark?0.006:0.003,roughness:dark?0.48:0.52,metalness:0});
  if(ENV){m.envMap=ENV;m.envMapIntensity=0.35;}m.userData.world=[2,2];KCACHE[key]=m;return m;}
// White marble-effect worktop (in the spirit of the guide's marble-look tops): soft grey clouds and
// branching veins in three passes (haze, body, hairline). Every stroke is drawn 9 times, offset by the
// tile size, so the 6' tile repeats without a seam.
function carraraMat(){if(KCACHE.carrara)return KCACHE.carrara;var R=rng(9071),N=1024;
  var c=kitCanvas(N,function(g){g.fillStyle='#f3f2ef';g.fillRect(0,0,N,N);
    function wrap(fn){for(var i=-1;i<=1;i++)for(var j=-1;j<=1;j++){g.save();g.translate(i*N,j*N);fn();g.restore();}}
    for(var k=0;k<55;k++){var x=R()*N,y=R()*N,r=60+R()*220,a=0.025+R()*0.05;wrap(function(){var rg=g.createRadialGradient(x,y,1,x,y,r);rg.addColorStop(0,'rgba(170,172,178,'+a+')');rg.addColorStop(1,'rgba(170,172,178,0)');g.fillStyle=rg;g.fillRect(x-r,y-r,2*r,2*r);});}
    var veins=[];for(var v=0;v<10;v++){var p=[[R()*N,R()*N]],ang=0.55+R()*0.5,L=6+(R()*10|0);for(var s=0;s<L;s++){ang+=(R()-0.5)*0.28;var l=60+R()*120,q=p[p.length-1];p.push([q[0]+Math.cos(ang)*l,q[1]+Math.sin(ang)*l]);}veins.push(p);
      if(R()<0.5){var b=p[(R()*p.length)|0],bp=[b],ba=ang+1.2;for(var s2=0;s2<4;s2++){ba+=(R()-0.5);var lb=30+R()*60,qb=bp[bp.length-1];bp.push([qb[0]+Math.cos(ba)*lb,qb[1]+Math.sin(ba)*lb]);}veins.push(bp);}}
    function path(p){g.beginPath();g.moveTo(p[0][0],p[0][1]);for(var i=1;i<p.length-1;i++){var mx=(p[i][0]+p[i+1][0])/2,my=(p[i][1]+p[i+1][1])/2;g.quadraticCurveTo(p[i][0],p[i][1],mx,my);}g.lineTo(p[p.length-1][0],p[p.length-1][1]);}
    g.lineCap='round';g.lineJoin='round';
    veins.forEach(function(p,vi){var w=vi%3===0?1.6:0.8;wrap(function(){for(var hz=0;hz<4;hz++){g.strokeStyle='rgba(150,153,162,0.045)';g.lineWidth=(34-hz*7)*w;path(p);g.stroke();}
      g.strokeStyle='rgba(125,128,138,0.16)';g.lineWidth=3*w;path(p);g.stroke();g.strokeStyle='rgba(95,98,108,0.2)';g.lineWidth=0.9*w;path(p);g.stroke();});});
    speckle(g,N,N,6000,0.03,1.5,R);});
  var bump=kitCanvas(256,function(g,n){g.fillStyle='#808080';g.fillRect(0,0,n,n);speckle(g,n,n,2500,0.08,1.2,R);});
  var m=new THREE.MeshStandardMaterial({color:0xffffff,map:kitTex(c,true),bumpMap:kitTex(bump),bumpScale:0.0015,roughness:0.14,metalness:0});
  if(ENV){m.envMap=ENV;m.envMapIntensity=0.9;}m.userData.world=[6,6];KCACHE.carrara=m;return m;}
function kitShade(front,k){var key='sh|'+front+'|'+k;return KCACHE[key]||(KCACHE[key]=new THREE.MeshStandardMaterial({color:new THREE.Color(shade(KIT_COL[front]||KIT_COL.enkoping,k)).convertSRGBToLinear(),roughness:0.6}));}
// Fake ambient occlusion: a soft black-to-clear gradient laid on a surface where real light would be blocked
// (under wall cabinets, along the toe kick, under the worktop lip). Point lights cast no shadows, so without
// these the corners of a white kitchen go flat.
function kitAO(op){var key='ao|'+op;if(KCACHE[key])return KCACHE[key];if(!KCACHE.aoTex){var c=kitCanvas(64,function(g,N){var gr=g.createLinearGradient(0,0,0,N);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(0.35,'rgba(0,0,0,0.45)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,N,N);});KCACHE.aoTex=new THREE.CanvasTexture(c);}
  return (KCACHE[key]=new THREE.MeshBasicMaterial({map:KCACHE.aoTex,transparent:true,opacity:op,depthWrite:false,color:0x000000,polygonOffset:true,polygonOffsetFactor:-2}));}
// A w × h gradient plane; dark edge at the top (up=+1 in its own frame). rx/ry rotate it into place.
function kitAOPlane(g,w,h,op,x,y,z,rx,ry){var m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),kitAO(op));m.position.set(x,y,z);m.rotation.set(rx||0,ry||0,0,'YXZ');m.renderOrder=2;g.add(m);return m;}
function kitBody(){return KCACHE.body||(KCACHE.body=realMat('plaster','#eceae5',{rough:0.6}));}
function kitDark(){return KCACHE.dark||(KCACHE.dark=new THREE.MeshStandardMaterial({color:0x141416,roughness:0.6}));}
function kitHW(){if(!KCACHE.hw){KCACHE.hw=new THREE.MeshStandardMaterial({color:new THREE.Color('#1d1d20').convertSRGBToLinear(),metalness:0.6,roughness:0.36,side:THREE.DoubleSide});if(ENV){KCACHE.hw.envMap=ENV;KCACHE.hw.envMapIntensity=0.7;}}return KCACHE.hw;}
function kitSteel(){return realMat('brushed','#c9ccd0',{metal:0.75,rough:0.3,env:1});}
function kitGlass(){return KCACHE.glass||(KCACHE.glass=new THREE.MeshStandardMaterial({color:new THREE.Color('#dfeef0').convertSRGBToLinear(),transparent:true,opacity:0.1,roughness:0.03,metalness:0,envMap:ENV||null,envMapIntensity:0.3,depthWrite:false}));}
function kitTopMat(it){return it.top==='carrara'||!it.top?carraraMat():texMat(it.top,TOP_COL[it.top]||'#eeeeee',4,4);}
// A box at (x,y,z) with world-scaled UVs when the material carries a texture size.
function kb(g,w,h,d,m,x,y,z){var b=new THREE.Mesh(new THREE.BoxGeometry(Math.max(w,0.004),Math.max(h,0.004),Math.max(d,0.004)),m);b.castShadow=true;b.receiveShadow=true;b.position.set(x,y,z);
  if(m.userData&&m.userData.world)worldUV(b,m.userData.world,x*1.7+3,y*1.3);g.add(b);return b;}
function kitKnob(g,x,y,z){var m=kitHW(),s=new THREE.Mesh(new THREE.CylinderGeometry(0.038,0.03,0.06,20),m);s.rotation.x=Math.PI/2;s.position.set(x,y,z+0.03);s.castShadow=true;g.add(s);
  var hd=new THREE.Mesh(new THREE.SphereGeometry(0.052,20,12),m);hd.scale.z=0.62;hd.position.set(x,y,z+0.085);hd.castShadow=true;g.add(hd);}
function kitCup(g,x,y,z){var m=kitHW();kb(g,0.33,0.1,0.012,m,x,y+0.01,z+0.006);
  var c=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.1,0.29,24,1,true,Math.PI/2,Math.PI),m);c.rotation.z=Math.PI/2;c.scale.set(1,1,0.55);c.position.set(x,y+0.035,z+0.012);c.castShadow=true;g.add(c);
  [-1,1].forEach(function(s){var e=new THREE.Mesh(new THREE.CircleGeometry(0.1,20,Math.PI/2,Math.PI),m);e.rotation.y=Math.PI/2;e.scale.set(0.55,1,1);e.position.set(x+s*0.145,y+0.035,z+0.012);g.add(e);});}
// One shaker front, ¾" thick, outer face at z=zf, centered at (cx,cy). type: door | drawer | false | glass | flat.
// knob: 'tl','tr','bl','br' for doors (corner of the knob), 'cup' for drawers, null for none.
function kitFront(g,cx,cy,zf,fw,fh,front,type,knob){var V=kitFrontMat(front,false),H=kitFrontMat(front,true),T=K_FT;
  if(type==='flat'){kb(g,fw,fh,T,V,cx,cy,zf-T/2);return;}
  var fr=Math.min(2.25*KIN,fw*0.17,fh*(fh<0.6?0.24:0.2));
  kb(g,fr,fh,T,V,cx-fw/2+fr/2,cy,zf-T/2);kb(g,fr,fh,T,V,cx+fw/2-fr/2,cy,zf-T/2);
  kb(g,fw-2*fr,fr,T,H,cx,cy+fh/2-fr/2,zf-T/2);kb(g,fw-2*fr,fr,T,H,cx,cy-fh/2+fr/2,zf-T/2);
  var pw=fw-2*fr+0.01,ph=fh-2*fr+0.01;
  if(type==='glass'){var gl=new THREE.Mesh(new THREE.BoxGeometry(pw,ph,0.012),kitGlass());gl.position.set(cx,cy,zf-T*0.6);g.add(gl);}
  else{kb(g,pw,ph,T*0.4,V,cx,cy,zf-T+T*0.2);
    // the bevel where the frame meets the panel: a thin chamfer strip on each edge catches the light
    var bv=0.018;var sh=kitShade(front,0.7),hi=kitShade(front,1.0);
    // top and left bevels sit in shadow, bottom and right ones catch the light (light from above)
    [[pw-0.02,bv,0,ph/2-bv/2,sh],[pw-0.02,bv,0,-ph/2+bv/2,hi],[bv,ph-0.02,pw/2-bv/2,0,hi],[bv,ph-0.02,-pw/2+bv/2,0,sh]].forEach(function(q){var s=kb(g,q[0],q[1],T*0.3,q[4],cx+q[2],cy+q[3],zf-T*0.5);s.castShadow=false;});}
  if(!knob)return;
  if(knob==='cup')kitCup(g,cx,cy+(fh>0.7?fh/2-fr*0.55:0)-0.02,zf);
  else{var kx=cx+(knob[1]==='l'?-1:1)*(fw/2-fr/2),ky=cy+(knob[0]==='t'?1:-1)*(fh/2-Math.max(fr,0.16)-0.12);kitKnob(g,kx,ky,zf);}}
// IKEA module widths (inches) for a stretch of base or wall cabinets; leftover under 12" becomes a filler.
function kitModules(len,opts){var inch=len*12,out=[],o=opts||[36,30,24,21,18,15,12];while(inch>=12-1e-6){var w=o.filter(function(v){return v<=inch+1e-6;})[0];out.push(w);inch-=w;}
  return {mods:out,filler:inch/12};}
// Fronts for one base module of width w (feet) from x0, box top at yTop, fronts face z=zf.
function kitBaseFronts(g,x0,w,y0,FH,zf,front,kind,idx){var G=K_GAP,cx=x0+w/2,fw=w-G,dr=5*KIN;
  if(kind==='drawers3'){var fh=(FH-2*G)/3;for(var i=0;i<3;i++)kitFront(g,cx,y0+FH-fh/2-i*(fh+G),zf,fw,fh,front,'drawer','cup');}
  else if(kind==='drawers2'){var f2=(FH-G)/2;for(var j=0;j<2;j++)kitFront(g,cx,y0+FH-f2/2-j*(f2+G),zf,fw,f2,front,'drawer','cup');}
  else if(kind==='sink'||kind==='drawer2doors'||kind==='drawerdoor'){kitFront(g,cx,y0+FH-dr/2,zf,fw,dr,front,kind==='sink'?'false':'drawer',kind==='sink'?null:'cup');
    var dh=FH-dr-G,dy=y0+dh/2;if(kind==='drawerdoor')kitFront(g,cx,dy,zf,fw,dh,front,'door',idx%2?'tl':'tr');
    else{var hw=(w-2*G)/2;kitFront(g,x0+G/2+hw/2,dy,zf,hw,dh,front,'door','tr');kitFront(g,x0+w-G/2-hw/2,dy,zf,hw,dh,front,'door','tl');}}
  else if(kind==='filler')kitFront(g,cx,y0+FH/2,zf,fw,FH,front,'flat',null);}
function kitKindFor(w,i){return w<=21/12+1e-6?'drawers3':w<=24/12+1e-6?(i%2?'drawers3':'drawerdoor'):'drawer2doors';}
// Things standing in a run, in the run's own frame: appliances leave a gap in the boxes, the sink gets a sink base.
var KIT_GAP_KINDS={range:{top:false},fridge:{top:false},cornercab:{top:false},dishwasher:{top:true},microwave:{top:true}};
function kitInRun(it,w,d){var a=(it.rot||0)*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),gaps=[],sinks=[];
  model.items.forEach(function(s){if(s===it||(s.elev||0)>=1)return;var G=KIT_GAP_KINDS[s.kind];if(!G&&s.kind!=='sink')return;var dx=s.cx-it.cx,dy=s.cy-it.cy,lx=dx*ca+dy*sa,lz=-dx*sa+dy*ca;
    if(Math.abs(lx)>w/2+0.05||Math.abs(lz)>d/2+0.05)return;var q=Math.abs(Math.round(((s.rot||0)-(it.rot||0))/90))%2===1,along=q?s.d:s.w;
    if(s.kind==='sink')sinks.push({x:lx,z:lz,w:along});else gaps.push({x0:lx-along/2,x1:lx+along/2,z:lz,top:G.top});});
  return {gaps:gaps,sinks:sinks};}
// One straight row of base cabinets, x from -W/2 to W/2, back at z=zb, fronts facing +z, D deep (front edge of the boxes' doors).
function kitBaseRow(g,W,zb,D,front,gaps,sinks,FH){var y0=K_TOE,body=kitBody(),zf=zb+D;
  var segs=[[-W/2,W/2]];gaps.forEach(function(p){var out=[];segs.forEach(function(s){if(p.x1<=s[0]||p.x0>=s[1]){out.push(s);return;}if(p.x0>s[0])out.push([s[0],p.x0]);if(p.x1<s[1])out.push([p.x1,s[1]]);});segs=out;});
  var idx=0;segs.forEach(function(s){var L=s[1]-s[0];if(L<0.08)return;var cx=(s[0]+s[1])/2;
    kb(g,L,FH,D-K_FT,body,cx,y0+FH/2,zb+(D-K_FT)/2);var rv=kb(g,L-0.01,FH-0.01,0.004,kitDark(),cx,y0+FH/2,zb+D-K_FT+0.003);rv.castShadow=false;kb(g,L,y0,D-K_FT-3*KIN,body,cx,y0/2,zb+(D-K_FT-3*KIN)/2);
    var toe=kb(g,L,y0-0.02,0.04,kitFrontMat(front,true),cx,y0/2,zb+D-K_FT-3*KIN);toe.castShadow=false;
    kitAOPlane(g,L,0.9,0.5,cx,0.006,zb+D-K_FT-3*KIN+0.45,-Math.PI/2);kitAOPlane(g,L,0.22,0.22,cx,y0+FH-0.11,zf+0.004);
    function fill(a,b){var r=kitModules(b-a),x=a;r.mods.forEach(function(m){var w=m/12;kitBaseFronts(g,x,w,y0,FH,zf,front,kitKindFor(w,idx),idx);idx++;x+=w;});
      if(r.filler>0.02)kitBaseFronts(g,x,r.filler,y0,FH,zf,front,'filler',0);}
    var sk=sinks.filter(function(k){return k.x>s[0]&&k.x<s[1];}).sort(function(a,b){return a.x-b.x;}),x=s[0];
    sk.forEach(function(k){var sw=Math.min(L,Math.max(30,Math.ceil((k.w*12+3)/3)*3)/12),a=clamp(k.x-sw/2,x,s[1]-sw);fill(x,a);kitBaseFronts(g,a,sw,y0,FH,zf,front,'sink',0);x=a+sw;});fill(x,s[1]);});}
function kitWorktop(g,it,W,D,y,gaps,holes){var m=kitTopMat(it),segs=[[-W/2-0.02,W/2+0.02]];
  gaps.filter(function(p){return !p.top;}).forEach(function(p){var out=[];segs.forEach(function(s){if(p.x1<=s[0]||p.x0>=s[1]){out.push(s);return;}if(p.x0>s[0])out.push([s[0],p.x0]);if(p.x1<s[1])out.push([p.x1,s[1]]);});segs=out;});
  segs.forEach(function(s){var L=s[1]-s[0];if(L<0.05)return;var cx=(s[0]+s[1])/2,sub=new THREE.Group();sub.position.x=cx;g.add(sub);
    var hs=holes.filter(function(o){return o.x>s[0]&&o.x<s[1];}).map(function(o){return {x:o.x-cx,z:o.z,w:o.w,d:o.d};});
    holedBox(sub,L,K_TOP,D,y,function(){return m;},hs);sub.children.forEach(function(b){if(b.geometry.parameters)worldUV(b,m.userData.world,(b.userData.uo||0)+s[0]+W/2,0);});});}
function kitSplash(g,it,W,zb,y){if(it.splash==='none')return;var H=1.5,m=it.splash==='marble'?carraraMat():texMat('subway','#f6f5f1',W,H);
  var p=kb(g,W,H,0.03,m,0,y+H/2,zb+0.015);p.castShadow=false;}
// counter / cabinet run with fronts
function kitRun(it,g,w,d,h,front,splash){var R=kitInRun(it,w,d),FH=Math.max(0.5,h-K_TOE-K_TOP),zb=-d/2,D=d-K_OVER;
  if(h>3.6)return kitTall(it,g,w,d,h,front);
  kitBaseRow(g,w,zb,D,front,R.gaps,R.sinks,FH);kitWorktop(g,it,w,d,h-K_TOP,R.gaps,sinkHoles(it,w,d-0.08));if(splash)kitSplash(g,it,w,zb,h);return true;}
// tall cabinet (pantry / oven tower): stacked doors, one or two columns
function kitTall(it,g,w,d,h,front){var y0=K_TOE,FH=h-y0,body=kitBody(),zf=d/2;kb(g,w,FH,d-K_FT,body,0,y0+FH/2,-K_FT/2);kb(g,w,y0,d-K_FT-3*KIN,body,0,y0/2,-K_FT/2-1.5*KIN);
  var cols=w>2.05?2:1,cw=(w-K_GAP*cols)/cols,lo=Math.min(FH*0.55,4.2),hi=FH-lo-K_GAP;
  for(var c2=0;c2<cols;c2++){var cx=-w/2+K_GAP/2+cw/2+c2*(cw+K_GAP),side=cols===2?(c2?'l':'r'):'r';kitFront(g,cx,y0+lo/2,zf,cw,lo,front,'door','t'+side);kitFront(g,cx,y0+lo+K_GAP+hi/2,zf,cw,hi,front,'door','b'+side);}return true;}
function kitIsland(it,g,w,d,h,front){var R=kitInRun(it,w,d),FH=h-K_TOE-K_TOP,rw=w-2*K_OVER,rd=d/2-K_OVER;
  [-1,1].forEach(function(side){var sub=new THREE.Group();if(side<0)sub.rotation.y=Math.PI;g.add(sub);
    var gp=R.gaps.filter(function(p){return p.z*side>0;}).map(function(p){return side<0?{x0:-p.x1,x1:-p.x0,top:p.top}:p;}),sk=R.sinks.filter(function(k){return k.z*side>0;}).map(function(k){return {x:k.x*side,w:k.w};});
    kitBaseRow(sub,rw,0,rd,front,gp,sk,FH);});
  [-1,1].forEach(function(s){kb(g,K_FT,K_TOE+FH,d-2*K_OVER,kitFrontMat(front,false),s*(w/2-K_OVER+K_FT/2),(K_TOE+FH)/2,0);});
  kitWorktop(g,it,w,d,h-K_TOP,[],sinkHoles(it,w,d));return true;}
function kitDishwasher(it,g,w,d,h,front){var y0=K_TOE,FH=Math.max(0.5,h-y0),zf=d/2;kb(g,w-0.02,FH,d-K_FT-0.02,kitDark(),0,y0+FH/2,-K_FT/2);
  kb(g,w,y0-0.02,0.04,kitFrontMat(front,true),0,y0/2,d/2-K_FT-3*KIN);kitBaseFronts(g,-w/2,w,y0,FH-0.02,zf,front,'drawerdoor',0);return true;}
function kitMicrowave(it,g,w,d,h,front){var y0=K_TOE,FH=Math.max(0.5,h-y0),zf=d/2,SS=kitSteel(),mh=15*KIN;
  kb(g,w,FH,d-K_FT,kitBody(),0,y0+FH/2,-K_FT/2);kb(g,w,y0-0.02,0.04,kitFrontMat(front||'enkoping',true),0,y0/2,d/2-K_FT-3*KIN);
  var top=y0+FH,fw=w-K_GAP;kb(g,fw,mh,0.06,SS,0,top-mh/2,zf-0.03);kb(g,fw-0.25,0.42,0.008,new THREE.MeshStandardMaterial({color:0x0a0c10,roughness:0.06,metalness:0.4,envMap:ENV||null,envMapIntensity:1}),-0.06,top-mh/2-0.03,zf+0.004);
  kb(g,0.14,0.42,0.008,kitDark(),fw/2-0.14,top-mh/2-0.03,zf+0.004);var bar=kb(g,fw*0.6,0.05,0.07,SS,0,top-0.13,zf+0.05);
  if(front)kitBaseFronts(g,-w/2,w,y0,FH-mh-K_GAP,zf,front,'drawers2',0);else kb(g,fw,FH-mh-K_GAP,0.05,SS,0,y0+(FH-mh-K_GAP)/2,zf-0.025);return true;}
// wall cabinet: box hangs from the item's elev; glass doors with lit shelves, or a built-in hood under the doors
function kitWall(it,g,w,d,h,front){var body=kitBody(),zf=d/2,G=K_GAP,hood=!!it.hood,hh=hood?Math.min(0.36,h*0.2):0,ch=h-hh;front=front||'enkoping';
  var glass=!!it.glass&&!hood,cd=d-K_FT,t=0.06;
  if(glass){kb(g,t,ch,cd,body,-w/2+t/2,hh+ch/2,-K_FT/2);kb(g,t,ch,cd,body,w/2-t/2,hh+ch/2,-K_FT/2);kb(g,w,t,cd,body,0,hh+t/2,-K_FT/2);kb(g,w,t,cd,body,0,hh+ch-t/2,-K_FT/2);}
  else kb(g,w,ch,cd,body,0,hh+ch/2,-K_FT/2);if(!glass){var rv=kb(g,w-0.01,ch-0.01,0.004,kitDark(),0,hh+ch/2,zf-K_FT+0.003);rv.castShadow=false;}
  if(glass){var bk=kb(g,w-0.08,ch-0.08,0.02,new THREE.MeshStandardMaterial({color:new THREE.Color('#cfc8bc').convertSRGBToLinear(),roughness:0.85,emissive:0xffe6c0,emissiveIntensity:0.06}),0,hh+ch/2,-d/2+0.03);bk.castShadow=false;
    var nS=ch>2.9?3:2;for(var s=1;s<nS;s++){var sy=hh+ch*s/nS;kb(g,w-0.1,0.03,d-K_FT-0.1,kitGlass(),0,sy,-K_FT/2);
      var pal=['#f7f5f0','#9fae9a','#e9e4da','#3a3a3d'],pi=s;
      for(var p=-w/2+0.45;p<w/2-0.3;p+=0.8){pi++;var st=new THREE.Mesh(new THREE.CylinderGeometry(0.36,0.32,0.16,28),realMat(null,pal[pi%4],{rough:0.15,env:0.5}));st.position.set(p,sy+0.1,-0.05);g.add(st);
        var bowl=new THREE.Mesh(new THREE.SphereGeometry(0.2,20,10,0,Math.PI*2,Math.PI/2,Math.PI/2),realMat(null,pal[(pi+1)%4],{rough:0.2,env:0.4,side:THREE.DoubleSide}));bowl.position.set(p+0.42,sy+0.23,-0.12);g.add(bowl);}}}
  var r=kitModules(w,[36,30,24,18,15,12]),x=-w/2;
  r.mods.forEach(function(m){var mw=m/12,two=m>=24,fh=ch-G,cy=hh+ch/2;
    if(two){var hw=(mw-2*G)/2;kitFront(g,x+G/2+hw/2,cy,zf,hw,fh,front,glass?'glass':'door','br');kitFront(g,x+mw-G/2-hw/2,cy,zf,hw,fh,front,glass?'glass':'door','bl');}
    else kitFront(g,x+mw/2,cy,zf,mw-G,fh,front,glass?'glass':'door','br');x+=mw;});
  if(r.filler>0.02)kitFront(g,x+r.filler/2,hh+ch/2,zf,r.filler-G,ch-G,front,'flat',null);
  if(hood){var SS=kitSteel();kb(g,w-0.04,hh-0.05,d,SS,0,hh/2+0.02,0.03);kb(g,w-0.2,0.02,d-0.15,kitDark(),0,0.015,0.0);kb(g,w*0.5,0.03,0.04,SS,0,hh*0.5,d/2+0.04);}
  kitAOPlane(g,w,1.1,0.32,0,-0.55,-d/2+0.006);
  if(!hood){var led=new THREE.Mesh(new THREE.BoxGeometry(w-0.12,0.012,0.05),new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xffe8c4,emissiveIntensity:1.2}));led.position.set(0,-0.008,zf-0.22);g.add(led);}
  return true;}
// Diagonal corner base: walls behind (-z) and to the right (+x); runs join on the left face and the front face.
// The two worktops meet over it, and its door sits on the 45° between their fronts.
function kitCorner(it,g,w,d,h,front){var D=Math.min(2,Math.min(w,d)-0.4),FH=h-K_TOE-K_TOP,L=-w/2,Bk=-d/2,body=kitBody();front=front||'enkoping';
  function pent(i){var s=new THREE.Shape(),zA=Bk+D-i*Math.SQRT2,xB=L+(w-D)+i*Math.SQRT2;s.moveTo(L,Bk);s.lineTo(-L,Bk);s.lineTo(-L,-Bk);s.lineTo(xB,-Bk);s.lineTo(L,zA);s.lineTo(L,Bk);return s;}
  function prism(shape,y0,hh,m,uvs){var ge=new THREE.ExtrudeGeometry(shape,{depth:hh,bevelEnabled:false});ge.rotateX(Math.PI/2);ge.translate(0,y0+hh,0);
    if(uvs){var uv=ge.attributes.uv;for(var i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/uvs,uv.getY(i)/uvs);}var me=new THREE.Mesh(ge,m);me.castShadow=me.receiveShadow=true;g.add(me);return me;}
  var inset=K_OVER+K_FT;prism(pent(inset),K_TOE,FH,body);prism(pent(inset+3*KIN),0,K_TOE,body);prism(pent(0),h-K_TOP,K_TOP,kitTopMat(it),6);
  var zA=Bk+D-inset*Math.SQRT2,xB=L+(w-D)+inset*Math.SQRT2,mx=(L+xB)/2,len=Math.hypot(xB-L,-Bk-zA),sub=new THREE.Group();
  sub.position.set(mx,0,(zA+(-Bk))/2);sub.rotation.y=-Math.PI/4;g.add(sub);
  kitFront(sub,0,K_TOE+FH/2,K_FT,len-K_GAP*2,FH-K_GAP,front,'door','tr');
  if(it.splash!=='none'){var H=1.5,m=it.splash==='marble'?carraraMat():texMat('subway','#f6f5f1',w,H);var p1=kb(g,w,H,0.03,m,0,h+H/2,Bk+0.015);p1.castShadow=false;var p2=kb(g,0.03,H,d,texMat('subway','#f6f5f1',d,H),-L-0.015,h+H/2,0);p2.castShadow=false;}
  return true;}
function kitFrontItem(it,g,add,w,d,h,c){var f=it.front;if(!f||KIT_KINDS.indexOf(it.kind)<0)return false;
  switch(it.kind){case 'counter':return kitRun(it,g,w,d,h,f,true);case 'cabinet':return kitRun(it,g,w,d,h,f,false);case 'island':return kitIsland(it,g,w,d,h,f);
    case 'dishwasher':return kitDishwasher(it,g,w,d,h,f);case 'wallcab':return kitWall(it,g,w,d,h,f);case 'cornercab':return kitCorner(it,g,w,d,h,f);case 'microwave':return kitMicrowave(it,g,w,d,h,f);}return false;}
// The new kinds also draw without a front picked (plain white boxes, stainless microwave).
function kitExtra(it,g,add,w,d,h,c){if(it.kind==='wallcab')return kitWall(it,g,w,d,h,null);if(it.kind==='cornercab')return kitCorner(it,g,w,d,h,null);if(it.kind==='microwave')return kitMicrowave(it,g,w,d,h,null);return false;}
// Under-cabinet lights: a soft warm point under each solid wall cabinet when interior lights are on.
function kitLights(pl){model.items.forEach(function(it){if(it.kind!=='wallcab'||it.glass||it.hood)return;var a=(it.rot||0)*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),lz=it.d/2+0.3;
  (it.w<3?[0]:[-it.w/4,it.w/4]).forEach(function(lx){pl(it.cx+lx*ca-lz*sa,(it.elev||4.5)-0.5,it.cy+lx*sa+lz*ca,0.22);});});}
ITEM_KINDS.push(['wallcab','Wall cabinet',2.5,1.25,3.33,'#f2f0eb'],['cornercab','Corner base (diagonal)',3,3,3,'#f2f0eb'],['microwave','Microwave drawer',2,2,2.875,'#c4c8cc']);
FIELDS.item[1].options=ITEM_KINDS.map(function(k){return [k[0],k[1]];});
TOP_MATS.push(['carrara','Marble effect (white)']);TOP_COL.carrara='#f3f2ef';
(function(){var F=FIELDS.item,ti=-1;F.forEach(function(f,i){if(f.k==='top'){ti=i;f.when=function(o){return ['counter','island','vanity','sink','cornercab'].indexOf(o.kind)>=0||(o.kind==='cabinet'&&!!o.front);};}});
  var add=[{k:'front',label:'Fronts',kind:'select',options:KIT_FRONTS,when:function(o){return KIT_KINDS.indexOf(o.kind)>=0;}},
    {k:'splash',label:'Backsplash',kind:'select',options:[['','Subway tile'],['marble','Marble slab'],['none','None']],when:function(o){return !!o.front&&(o.kind==='counter'||o.kind==='cornercab');}},
    {k:'glass',label:'Doors',kind:'select',options:[['','Solid'],['1','Glass (lit shelves)']],when:function(o){return o.kind==='wallcab'&&!o.hood;}},
    {k:'hood',label:'Range hood',kind:'select',options:[['','None'],['1','Built-in hood under doors']],when:function(o){return o.kind==='wallcab';}}];
  add.push({k:'faucet',label:'Faucet',kind:'select',options:[['','Chrome'],['black','Matte black']],when:function(o){return o.kind==='sink';}});
  F.splice.apply(F,[ti>=0?ti+1:F.length,0].concat(add));})();
// Non-front counters can pick the marble-effect top too.
var _kitTopMaterial=topMaterial;topMaterial=function(it,fallback,w,d){if(it.top!=='carrara')return _kitTopMaterial(it,fallback,w,d);
  var rx=Math.round(Math.max(0.05,w/6)*20)/20,ry=Math.round(Math.max(0.05,d/6)*20)/20,key='ct|'+rx+'|'+ry;if(KCACHE[key])return KCACHE[key];
  var m=carraraMat().clone();m.map=m.map.clone();m.map.needsUpdate=true;m.map.repeat.set(rx,ry);m.userData={};return (KCACHE[key]=m);};

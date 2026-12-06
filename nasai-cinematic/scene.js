// shortcut: fragments use slices of a flat robot image; upgrade to modeled parts when full 3D is approved.
import * as THREE from 'three';
import {shotTimeline} from './shot-timeline.mjs';
export function createScene(canvas){
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(40,1,.1,100);camera.position.set(0,0,12);
 const loader=new THREE.TextureLoader();let loaded=0;
 const texture=name=>{const t=loader.load('./assets/'+name+'.png',()=>canvas.dataset.models=String(++loaded),undefined,()=>canvas.dataset.assetError='true');t.colorSpace=THREE.SRGBColorSpace;return t};
 const city=new THREE.Mesh(new THREE.PlaneGeometry(43,17.72),new THREE.MeshBasicMaterial({map:texture('city')}));city.position.z=-12;scene.add(city);
 // The office is a fixed inset on the distant facade, not a full-screen scene swap.
 const roomX=0,roomY=1.60, roomZ=-11.92;
 const officeMap=texture('office');officeMap.repeat.set(1,.36);officeMap.offset.set(0,.37);
 const office=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.55),new THREE.MeshBasicMaterial({map:officeMap}));office.position.set(roomX,roomY,roomZ);scene.add(office);
 const targets=[],robotMap=texture('robot'),fragments=[];
 const fragmentMaterial=new THREE.MeshBasicMaterial({map:robotMap,transparent:true,depthWrite:false,side:THREE.DoubleSide});
 for(let row=0;row<4;row++)for(let col=0;col<4;col++){
  const geometry=new THREE.PlaneGeometry(.34/4,.42/4),uv=geometry.attributes.uv;
  for(let j=0;j<uv.count;j++)uv.setXY(j,(col+uv.getX(j))/4,(row+uv.getY(j))/4);
  const piece=new THREE.Mesh(geometry,fragmentMaterial);piece.visible=false;scene.add(piece);fragments.push({piece,col,row});
 }
 for(let i=0;i<2;i++){
  const g=new THREE.Group();g.position.set(roomX+(i?.62:-.62),roomY-.05,roomZ+.025);g.userData.targetIndex=i;
  const sprite=new THREE.Mesh(new THREE.PlaneGeometry(.34,.42),new THREE.MeshBasicMaterial({map:robotMap,transparent:true,depthWrite:false,side:THREE.DoubleSide}));sprite.userData.targetIndex=i;if(i) sprite.scale.x=-1;g.add(sprite);
  const base=new THREE.Mesh(new THREE.CylinderGeometry(.09,.11,.025,24),new THREE.MeshBasicMaterial({color:i?0xf5b583:0x84d5df}));base.position.y=-.21;g.add(base);scene.add(g);targets.push(g);
 }
 const projectile=new THREE.Group(),spinner=new THREE.Group();projectile.add(spinner);
 const shell=new THREE.Mesh(new THREE.CylinderGeometry(.018,.028,.16,16),new THREE.MeshStandardMaterial({color:0xf3c875,metalness:.35,roughness:.3,emissive:0x875528,emissiveIntensity:.3}));shell.rotation.x=Math.PI/2;spinner.add(shell);
 const stripe=new THREE.Mesh(new THREE.BoxGeometry(.008,.016,.09),new THREE.MeshBasicMaterial({color:0x542e11}));stripe.position.x=.025;spinner.add(stripe);
 for(let i=0;i<3;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(.045+i*.014,.002,6,32),new THREE.MeshBasicMaterial({color:0x9edfee,transparent:true,opacity:.5-i*.1}));ring.position.z=i*.035;projectile.add(ring)}
 const ambient=new THREE.HemisphereLight(0xffffff,0x635034,2);scene.add(ambient);projectile.visible=false;scene.add(projectile);let shot=null;
 const ray=new THREE.Raycaster(),center=new THREE.Vector2();
 const state={x:0,y:0,targetX:0,targetY:0,zoom:false,chosen:-1,hit:-1,hitAt:0,intro:true,frames:0,start:performance.now(),current:-1};
 function currentTarget(){if(!state.zoom)return -1;ray.setFromCamera(center,camera);const hit=ray.intersectObjects(targets,true).find(h=>Number.isInteger(h.object.userData.targetIndex));return hit?hit.object.userData.targetIndex:-1}
 function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)}window.addEventListener('resize',resize);resize();
 function frame(now){
  state.x+=(state.targetX-state.x)*.075;state.y+=(state.targetY-state.y)*.075;
  const scopeFov=2.5*Math.max(1,.8/camera.aspect);
  if(shot){const phase=shotTimeline(now-shot.start),f=phase.flight;camera.fov=THREE.MathUtils.lerp(34,scopeFov,THREE.MathUtils.smoothstep(f,.08,.94));
   camera.position.x=-.5*Math.sin(f*Math.PI);projectile.visible=!phase.impact;projectile.position.lerpVectors(shot.from,shot.to,f);projectile.lookAt(shot.to);spinner.rotation.z=f*50;projectile.scale.setScalar(1+Math.sin(f*Math.PI)*1.5);
   canvas.dataset.shot=phase.impact?'impact':'flight';canvas.dataset.shotProgress=f.toFixed(3);
   if(phase.impact&&!shot.impacted){shot.impacted=true;state.hit=shot.index;state.hitAt=now;shot.onImpact()}
   if(phase.done){const done=shot.onEnd;shot=null;projectile.visible=false;canvas.dataset.shot='done';done()}
  }else{camera.position.x=0;camera.fov+=((state.zoom?scopeFov:40)-camera.fov)*.075;}
  camera.updateProjectionMatrix();camera.lookAt(state.x,state.y,roomZ);
  targets.forEach((g,i)=>{g.position.y=roomY-.05+Math.sin(now*.002+i)*.012;g.rotation.z=(i?-1:1)*Math.sin(now*.0017+i)*.045;g.rotation.y=Math.sin(now*.0012+i)*.12;g.children[0].visible=state.hit!==i});
  const elapsed=(now-state.hitAt)/1000;
  fragments.forEach(({piece,col,row},index)=>{const active=state.hit>=0&&elapsed<1.6;piece.visible=active;if(!active)return;const t=Math.max(0,elapsed),side=col-1.5,up=row-1.5,target=targets[state.hit];piece.position.set(target.position.x+side*.085+side*t*.34,target.position.y+up*.105+(up*.18+.34)*t-.65*t*t,roomZ+.07+Math.sin(index*2)*t*.15);piece.rotation.set(t*(index%3-1)*4,t*(index%4-1.5)*5,t*(side+up)*4);piece.scale.setScalar(Math.max(.15,1-t*.45))});
  state.current=currentTarget();renderer.render(scene,camera);state.frames++;canvas.dataset.current=String(state.current);canvas.dataset.x=state.x.toFixed(3);canvas.dataset.y=state.y.toFixed(3);canvas.dataset.fov=camera.fov.toFixed(2);canvas.dataset.fps=String(Math.round(state.frames/Math.max(.001,(now-state.start)/1000)));requestAnimationFrame(frame)
 }requestAnimationFrame(frame);
 return {state,currentTarget,enter(){state.intro=false},zoom(on){state.zoom=on},target(i){state.chosen=i;state.targetX=roomX+(i?.62:-.62);state.targetY=roomY-.05},pan(dx,dy){state.targetX=THREE.MathUtils.clamp(state.targetX+dx,-12,12);state.targetY=THREE.MathUtils.clamp(state.targetY+dy,-8,9);state.chosen=state.targetX<roomX?0:1;const near=roomX+(state.chosen?.62:-.62);if(state.zoom&&Math.abs(state.targetX-near)<.10&&Math.abs(state.targetY-(roomY-.05))<.10){state.targetX+=(near-state.targetX)*.12;state.targetY+=(roomY-.05-state.targetY)*.12}},settle(){this.target(state.chosen)},hit(i){state.hit=i;state.hitAt=performance.now()},shoot(i,onImpact,onEnd){const target=targets[i];state.targetX=target.position.x;state.targetY=roomY-.05;state.x=state.targetX;state.y=state.targetY;shot={index:i,start:performance.now(),from:new THREE.Vector3(0,-.14,10.7),to:target.position.clone(),onImpact,onEnd,impacted:false};projectile.visible=true},reset(){state.hit=-1;shot=null;projectile.visible=false;canvas.dataset.shot=''}};
}

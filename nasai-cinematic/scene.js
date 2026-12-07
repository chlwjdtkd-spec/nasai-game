// shortcut: the robot is a sprite until impact, then simplified 3D parts replace it.
import * as THREE from 'three';
import {shotTimeline,shotCameraPosition,shotCurve,revealProgress} from './shot-timeline.mjs?v=9';
import {floorAim} from './aim-gesture.mjs?v=2';
import {defaults,cleanSettings} from './editor-settings.mjs?v=3';
export function createScene(canvas){
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;
 const scene=new THREE.Scene(),stage=new THREE.Group(),camera=new THREE.PerspectiveCamera(40,1,.1,100);camera.position.set(0,0,12);scene.add(stage);let config={...defaults};
 const loader=new THREE.TextureLoader();let loaded=0;
 const texture=name=>{const t=loader.load('./assets/'+name+'.png',()=>canvas.dataset.models=String(++loaded),undefined,()=>canvas.dataset.assetError='true');t.colorSpace=THREE.SRGBColorSpace;return t};
 const cityGeometry=new THREE.PlaneGeometry(43,25),cityUv=cityGeometry.attributes.uv;
 for(let i=0;i<cityUv.count;i++)cityUv.setY(i,(cityUv.getY(i)-.5)*(25/17.72)+.5);
 const city=new THREE.Mesh(cityGeometry,new THREE.MeshBasicMaterial({map:texture('city')}));city.position.z=-12;stage.add(city);
 // The office is a fixed inset on the distant facade, not a full-screen scene swap.
 const roomX=0,roomY=1.60, roomZ=-11.92;
 const officeMap=texture('office');officeMap.repeat.set(1,.36);officeMap.offset.set(0,.37);
 const office=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.55),new THREE.MeshBasicMaterial({map:officeMap}));office.position.set(roomX,roomY,roomZ);stage.add(office);
 const targets=[],robotMap=texture('robot'),fragments=[];
 const jointMat=new THREE.MeshStandardMaterial({color:0x657780,roughness:.32,metalness:.75});
 const shellMat=new THREE.MeshStandardMaterial({color:0xc5d7de,roughness:.4,metalness:.45});
 const robotPartMat=new THREE.MeshBasicMaterial({map:robotMap,transparent:true,depthWrite:false,side:THREE.DoubleSide});
 function part(geometry,material,offset,velocity,graphic=false){const mesh=new THREE.Mesh(geometry,material);mesh.visible=false;stage.add(mesh);fragments.push({mesh,offset:new THREE.Vector3(...offset),velocity:new THREE.Vector3(...velocity),graphic})}
 function imagePart(x0,y0,x1,y1,offset,velocity){const geometry=new THREE.PlaneGeometry(.34*(x1-x0),.42*(y1-y0)),uv=geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,x0+uv.getX(i)*(x1-x0),y0+uv.getY(i)*(y1-y0));part(geometry,robotPartMat,offset,velocity,true)}
 imagePart(.10,.48,.76,.99,[-.023,.098,.02],[-.08,.19,.03]);
 imagePart(.10,.10,.68,.48,[-.037,-.087,.02],[-.09,-.03,.02]);
 imagePart(.65,.12,1,.55,[.11,-.07,.02],[.27,.08,.03]);
 imagePart(.05,0,.42,.14,[-.09,-.18,.02],[-.20,.01,.02]);
 imagePart(.42,0,.75,.14,[.02,-.18,.02],[.15,-.02,.02]);
 for(let i=0;i<8;i++){const angle=i*Math.PI/4;part(i%2?new THREE.TorusGeometry(.016,.004,6,14):new THREE.BoxGeometry(.035,.012,.012),i%2?jointMat:shellMat,[Math.cos(angle)*.04,Math.sin(angle)*.045,.01],[Math.cos(angle)*.28,Math.sin(angle)*.22+.08,.04+(i%3)*.025])}
 for(let i=0;i<2;i++){
  const g=new THREE.Group();g.position.set(roomX+(i?.62:-.62),roomY-.05,roomZ+.025);g.userData.targetIndex=i;
  const sprite=new THREE.Mesh(new THREE.PlaneGeometry(.34,.42),new THREE.MeshBasicMaterial({map:robotMap,transparent:true,depthWrite:false,side:THREE.DoubleSide}));sprite.userData.targetIndex=i;if(i) sprite.scale.x=-1;g.add(sprite);
  const base=new THREE.Mesh(new THREE.CylinderGeometry(.09,.11,.025,24),new THREE.MeshBasicMaterial({color:i?0xf5b583:0x84d5df}));base.position.y=-.21;g.add(base);stage.add(g);targets.push(g);
 }
 const projectile=new THREE.Group(),spinner=new THREE.Group();projectile.add(spinner);
 const shell=new THREE.Mesh(new THREE.CylinderGeometry(.018,.028,.28,24),new THREE.MeshStandardMaterial({color:0xf3c875,metalness:.35,roughness:.3,emissive:0x875528,emissiveIntensity:.3}));shell.rotation.x=Math.PI/2;spinner.add(shell);const tip=new THREE.Mesh(new THREE.ConeGeometry(.018,.075,24),shell.material);tip.rotation.x=Math.PI/2;tip.position.z=.175;spinner.add(tip);
 const stripe=new THREE.Mesh(new THREE.BoxGeometry(.008,.016,.20),new THREE.MeshBasicMaterial({color:0x542e11}));stripe.position.x=.025;spinner.add(stripe);const casingRim=new THREE.Mesh(new THREE.TorusGeometry(.025,.0025,8,32),new THREE.MeshBasicMaterial({color:0xffd58a}));casingRim.position.z=-.142;spinner.add(casingRim);const primer=new THREE.Mesh(new THREE.CircleGeometry(.008,24),new THREE.MeshBasicMaterial({color:0xf0c67b,side:THREE.DoubleSide}));primer.position.z=-.144;spinner.add(primer);
 for(let i=0;i<3;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(.045+i*.014,.002,6,32),new THREE.MeshBasicMaterial({color:0x9edfee,transparent:true,opacity:.5-i*.1}));ring.position.z=i*.035;projectile.add(ring)}
 const sparks=[];for(let i=0;i<24;i++){const spark=new THREE.Mesh(new THREE.OctahedronGeometry(i%3===0?.016:.009),new THREE.MeshBasicMaterial({color:i%3===0?0xffe8a0:0xffa327,transparent:true}));spark.visible=false;stage.add(spark);sparks.push(spark)}
 const ambient=new THREE.HemisphereLight(0xffffff,0x635034,2);scene.add(ambient);projectile.visible=false;scene.add(projectile);let shot=null;
 const ray=new THREE.Raycaster(),center=new THREE.Vector2();
 const state={x:0,y:0,targetX:0,targetY:0,zoom:false,chosen:-1,hit:-1,hitAt:0,intro:true,frames:0,start:performance.now(),current:-1,holdShot:false};
 function currentTarget(){if(!state.zoom)return -1;ray.setFromCamera(center,camera);const hit=ray.intersectObjects(targets,true).find(h=>Number.isInteger(h.object.userData.targetIndex));return hit?hit.object.userData.targetIndex:-1}
 function focusFloor(){const aim=floorAim(config,roomX,roomY);state.x=state.targetX=aim.x;state.y=state.targetY=aim.y;state.chosen=-1}
 function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)}window.addEventListener('resize',resize);resize();
 function frame(now){
  state.x+=(state.targetX-state.x)*.075;state.y+=(state.targetY-state.y)*.075;
  const scopeFov=config.scopeFov*Math.max(1,1/camera.aspect);
  if(shot){const phase=shotTimeline((now-shot.start)*config.shotSpeed),f=phase.flight;
   if(phase.phase!==shot.phase){shot.phase=phase.phase;if(phase.impact&&shot.impactAt==null)shot.impactAt=now;shot.onPhase(phase.phase)}
   projectile.visible=phase.phase==='flight';const curve=shotCurve(shot.from,shot.to,f);projectile.position.set(curve.x,curve.y,curve.z);const tangent=new THREE.Vector3(shot.to.x-shot.from.x,2*f*(shot.to.y-shot.from.y),shot.to.z-shot.from.z).normalize();projectile.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),tangent);spinner.rotation.z=f*90;projectile.scale.setScalar(1);
   if(phase.phase==='aim'||phase.phase==='muzzle'){const reveal=revealProgress((now-shot.start)*config.shotSpeed);camera.position.lerpVectors(shot.entryPosition,shot.entryEnd,reveal);camera.fov=THREE.MathUtils.lerp(shot.entryFov,34,reveal)}
   else{const pullback=phase.impact?THREE.MathUtils.smoothstep(now-shot.impactAt,0,400):0;const position=shotCameraPosition(shot.to,projectile.position,f,pullback);const shake=phase.phase==='flight'?Math.sin(now*.029)*.012*Math.sin(Math.PI*f):0;camera.position.set(position.x+shake,position.y+shake*.4,position.z);camera.fov=THREE.MathUtils.lerp(34,30,THREE.MathUtils.smoothstep(f,0,.12))+4*pullback}
   canvas.dataset.shot=phase.phase;canvas.dataset.shotProgress=f.toFixed(3);
   if(phase.impact&&!shot.impacted){shot.impacted=true;state.hit=shot.index;state.hitAt=now;shot.onImpact()}
   if(phase.done){const done=shot.onEnd;state.holdShot=true;shot=null;projectile.visible=false;canvas.dataset.shot='done';done()}
  }else if(!state.holdShot){camera.position.set(config.cameraX,config.cameraY,config.cameraZ);camera.fov+=((state.zoom?scopeFov:40)-camera.fov)*.075;}
  camera.updateProjectionMatrix();if(shot&&shot.phase==='flight'){camera.lookAt(shot.to)}else camera.lookAt(state.x+config.angleX,state.y+config.angleY,roomZ+config.buildingZ);
  targets.forEach((g,i)=>{g.position.x=roomX+(i?.62:-.62)+config.robotX;g.position.y=roomY-.05+config.robotY+Math.sin(now*.002+i)*.012;g.scale.setScalar(config.robotScale);g.rotation.z=(i?-1:1)*Math.sin(now*.0017+i)*.045;g.rotation.y=config.robotAngle*Math.PI/180+Math.sin(now*.0012+i)*.12;g.children[0].visible=state.hit!==i});
  const elapsed=(now-state.hitAt)/1000;
  fragments.forEach(({mesh,offset,velocity,graphic},index)=>{const active=state.hit>=0&&elapsed>=0&&elapsed<1.7;mesh.visible=active;if(!active)return;const t=elapsed,target=targets[state.hit],scale=config.robotScale;mesh.position.set(target.position.x+(state.hit?-1:1)*(offset.x*scale+velocity.x*t*config.impactForce),target.position.y+offset.y*scale+velocity.y*t*config.impactForce-.4*t*t,roomZ+.06+offset.z*scale+velocity.z*t);mesh.rotation.set(t*(index%3-1)*4,t*(index%4-1.5)*5,t*(index%2?3:-3));mesh.scale.set(scale*(graphic&&state.hit?-1:1),scale,scale)});
  sparks.forEach((spark,i)=>{const t=(now-state.hitAt)/1000,active=state.hit>=0&&t>=0&&t<.85;spark.visible=active;if(!active)return;const target=targets[state.hit],angle=i*Math.PI*2/24,speed=(.22+(i%4)*.12)*config.impactForce;spark.position.set(target.position.x+Math.cos(angle)*speed*t,target.position.y+Math.sin(angle)*speed*t-.25*t*t,roomZ+.12+Math.sin(i*4)*.12*t);spark.material.opacity=Math.max(0,1-t/.85);spark.scale.setScalar(Math.max(.2,1-t))});
  state.current=currentTarget();if(state.zoom&&!shot){targets.forEach((target,i)=>{const p=target.getWorldPosition(new THREE.Vector3()).project(camera);canvas.dataset['target'+i]=String((p.x+1)*innerWidth/2)})}renderer.render(scene,camera);state.frames++;canvas.dataset.current=String(state.current);canvas.dataset.x=state.x.toFixed(3);canvas.dataset.y=state.y.toFixed(3);canvas.dataset.fov=camera.fov.toFixed(2);canvas.dataset.fps=String(Math.round(state.frames/Math.max(.001,(now-state.start)/1000)));requestAnimationFrame(frame)
 }requestAnimationFrame(frame);
 return {state,currentTarget,pick(x,y){const pointer=new THREE.Vector2(x/innerWidth*2-1,1-y/innerHeight*2);ray.setFromCamera(pointer,camera);return ray.intersectObjects(targets,true).some(hit=>Number.isInteger(hit.object.userData.targetIndex))?'robot':'building'},configure(next){config=cleanSettings(next);camera.position.set(config.cameraX,config.cameraY,config.cameraZ);stage.position.set(config.buildingX,config.buildingY,config.buildingZ);stage.scale.setScalar(config.buildingScale);city.material.color.set(config.tint);office.material.color.set(config.tint);canvas.style.filter=`brightness(${config.brightness})`;},enter(){state.intro=false;focusFloor()},focusFloor,zoom(on){state.zoom=on},target(i){state.chosen=i;state.targetX=config.buildingX+(roomX+(i?.62:-.62)+config.robotX)*config.buildingScale-config.angleX;state.targetY=config.buildingY+(roomY-.05+config.robotY)*config.buildingScale-config.angleY},pan(dx,dy,immediate=false){state.targetX=THREE.MathUtils.clamp(state.targetX+dx,-12,12);state.targetY=THREE.MathUtils.clamp(state.targetY+dy,-8,9);state.chosen=state.targetX<roomX?0:1;const near=config.buildingX+(roomX+(state.chosen?.62:-.62)+config.robotX)*config.buildingScale-config.angleX;if(state.zoom&&Math.abs(state.targetX-near)<.10&&Math.abs(state.targetY-(config.buildingY+(roomY-.05+config.robotY)*config.buildingScale))<.10){state.targetX+=(near-state.targetX)*.12;state.targetY+=(config.buildingY+(roomY-.05+config.robotY)*config.buildingScale-state.targetY)*.12}if(immediate){state.x=state.targetX;state.y=state.targetY}},settle(){this.target(state.chosen)},hit(i){state.hit=i;state.hitAt=performance.now()},shoot(i,onImpact,onEnd,onPhase=()=>{}){const target=targets[i],point=target.getWorldPosition(new THREE.Vector3());state.targetX=point.x-config.angleX;state.targetY=point.y-config.angleY;state.x=state.targetX;state.y=state.targetY;const from=new THREE.Vector3(point.x+.08,point.y-.35,config.cameraZ-1.3);shot={index:i,start:performance.now(),from,to:point,entryPosition:camera.position.clone(),entryEnd:new THREE.Vector3(point.x,point.y,config.cameraZ),entryFov:camera.fov,onImpact,onEnd,onPhase,phase:null,impacted:false};projectile.visible=false},reset(){state.hit=-1;state.holdShot=false;shot=null;projectile.visible=false;canvas.dataset.shot=''}};
}

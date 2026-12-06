export function joystickVector(dx,dy,radius){
 if(!Number.isFinite(radius)||radius<=0)return {x:0,y:0};
 const length=Math.hypot(dx,dy),scale=length>radius?radius/length:1;
 return {x:dx*scale/radius,y:dy*scale/radius};
}

export function joystickDelta(axis,dt,zoom,sensitivity){
 const seconds=Math.max(0,Math.min(dt,.05)),speed=(zoom?.2:3.8)*sensitivity;
 return {x:axis.x*speed*seconds,y:-axis.y*speed*seconds};
}

export function joystickVector(dx,dy,radius){
 if(!Number.isFinite(radius)||radius<=0)return {x:0,y:0};
 const length=Math.hypot(dx,dy),scale=length>radius?radius/length:1;
 return {x:dx*scale/radius,y:dy*scale/radius};
}

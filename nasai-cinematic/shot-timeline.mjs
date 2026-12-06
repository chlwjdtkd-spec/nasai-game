export function shotTimeline(elapsed){
 const t=Math.max(0,elapsed),flight=Math.max(0,Math.min(1,(t-720)/3200));
 return {phase:t<500?'aim':t<720?'muzzle':t<3920?'flight':t<5700?'impact':'done',flight,impact:t>=3920,done:t>=5700};
}
export function shotCameraPosition(target,projectileZ,pullback=0){
 return {x:target.x,y:target.y,z:projectileZ+1.3+.7*pullback};
}

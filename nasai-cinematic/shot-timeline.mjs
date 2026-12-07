export function shotTimeline(elapsed){
 const t=Math.max(0,elapsed),flight=Math.max(0,Math.min(1,(t-1840)/3200));
 return {phase:t<1600?'aim':t<1840?'muzzle':t<5040?'flight':t<6820?'impact':'done',flight,impact:t>=5040,done:t>=6820};
}
export function shotCurve(from,to,progress){
 const t=Math.max(0,Math.min(1,progress));
 if(t===0)return {...from};if(t===1)return {...to};
 return {x:from.x+(to.x-from.x)*t,y:from.y+(to.y-from.y)*t*t,z:from.z+(to.z-from.z)*t};
}
export function shotCameraPosition(target,projectile,progress,pullback=0){
 return {x:target.x,y:projectile.y+.35*(1-progress),z:projectile.z+1.3+.7*pullback};
}
export function revealProgress(elapsed){
 const t=Math.max(0,Math.min(1,elapsed/260));return t*t*(3-2*t);
}

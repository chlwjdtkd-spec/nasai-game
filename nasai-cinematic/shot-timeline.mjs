export function shotTimeline(elapsed){
 const t=Math.max(0,elapsed),flight=Math.max(0,Math.min(1,(t-720)/2130));
 return {phase:t<500?'aim':t<720?'muzzle':t<2850?'flight':t<4600?'impact':'done',flight,impact:t>=2850,done:t>=4600};
}

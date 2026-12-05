export function shotTimeline(elapsed){
 const t=Math.max(0,elapsed),flight=Math.min(1,t/2800);
 return {flight,impact:t>=2800,done:t>=4500};
}

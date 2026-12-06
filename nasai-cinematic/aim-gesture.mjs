export const DRAG_THRESHOLD=5;
export function isDrag(startX,startY,x,y){return Math.hypot(x-startX,y-startY)>=DRAG_THRESHOLD}
export function isQuickClick(dragged,duration){return !dragged&&duration>=0&&duration<=350}
export function floorAim(config,roomX,roomY){
 return {x:config.buildingX+roomX*config.buildingScale-config.angleX,y:config.buildingY+roomY*config.buildingScale-config.angleY};
}

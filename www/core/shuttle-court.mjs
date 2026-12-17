// Coordinates are in half lengths, half doubles widths and height units.
// The landing spot is the cork's point of first contact. Lines count as in.
export const court={
  length:13.4, width:6.1, singlesWidth:5.18, heightScale:82/1.55,
  single:5.18/6.1, short:1.98/6.7, long:1-.76/6.7
};
export const tapeHeight=z=>(1.524+.026*z*z)*court.heightScale;
export function serviceLane(server,score){
  // On the left, +z is the right-hand service court. On the right it is -z.
  return server*(score[server>0?0:1]%2?-1:1);
}
export function inCourt(x,z,side,serveLane=0){
  const forward=x*side;
  return forward>=0&&forward<=1&&Math.abs(z)<=court.single&&
    (!serveLane||forward>=court.short&&z*serveLane<=0);
}

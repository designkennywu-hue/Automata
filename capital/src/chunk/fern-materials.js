const {sin,cos}=Math;
export const ivory=[.713,.745,.641],bottle=[.018,.099,.071],jade=[.043,.203,.181],
  claret=[.389,.066,.045],clay=[.471,.205,.084],celadon=[.315,.467,.38],
  straw=[.86,.648,.239],light=[1,.826,.51],slate=[.114,.168,.155],earth=[.067,.042,.023];

export function foliage(K,x,y,z,s,count=6){
  for(let j=0;j<count;j++){
    const a=j*2.4+K.roll()*.38, l=s*(.68+K.roll()*.29);
    K.emit('inFernPinnae',x+sin(a)*l*.5,y,z+cos(a)*l*.5,l*.417,s*(.76+K.roll()*.354),l,
      [[.096,.349,.057],[.069,.195,.062],[.277,.392,.072]][j%3],8207,a,K.roll(),84);
  }
}


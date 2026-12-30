// Chen Rong, Nine Dragons (1244). The engraving coordinates below are in
// the native 1510 x 960 detail. Z is the distance above the cloud bank.
// Each control follows its own orbit, from the hip through to the pearl.
const {exp,sin,cos,PI}=Math;
export const width=1510,height=960;
const bones=[ // x y width height depth
 [449,342,119,127,69], [434,557,119,142,103], [588,644,143,78,53],
 [888,711,158,111,18],[1096,608,135,92,-68],[1369,581,191,112,-165],
 [632,497,90,66,218],[711,550,58,35,215],[661,608,34,41,203],
 [579,418,98,78,172],[543,493,65,63,163],
 [797,487,90,38,95],[869,487,78,68,140],[788,391,110,48,112],
 [347,461,87,73,137],[231,434,66,65,184],[202,547,67,86,184],
 [826,758,86,99,97],[724,730,53,68,164],[1270,843,137,76,-68],
 [340,290,125,59,150],[554,584,59,22,207]
];
export function relief(){
 const nx=189,ny=120,rows=[];
 const indices=[];
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   const x=width*i/nx,y=height*j/ny;
   let z=0,total=0;
   const weights=bones.map(([cx,cy,rx,ry,d],id)=>{
     const dist=((x-cx)/rx)**2+((y-cy)/ry)**2;
     const k=exp(-dist*1.48)*Math.min(3,110/rx);
     total+=k;z+=k*(d+26*exp(-dist*1.4));return [id,k]
   }).sort((a,b)=>b[1]-a[1]).slice(0,4);
   const sum=weights.reduce((a,b)=>a+b[1],0);
   rows.push([x,y,z/(.026+total),Math.min(1,total),...weights.map(a=>a[0]),...weights.map(a=>a[1]/(sum+1e-12))]);
   const a=j*(nx+1)+i;
   if(i<nx&&j<ny)indices.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2)
 }
 return {data:new Float32Array(rows.flat()),idx:new Uint16Array(indices)}
}
// One seamless eight-second cycle at rest. The DJ clock changes the rate
// continuously. Root, crest and tail have different phase and amplitude.
export function motion(time,attack=0){
 const p=time*PI/4,b=sin(p*2),wave=sin(p*2-.7),lift=cos(p*2);
 const turn=sin(p*2+.4),nod=cos(p*2-.51);
 const x=35*turn+46*attack,y=-43*nod-27*attack,z=58*wave+85*attack;
 const jaw=15*(1+sin(4*p+.4))+16*attack;
 return new Float32Array([
    -18*wave,45*wave,26*b,  -31*b,36*sin(2*p-1),35*lift, -16*b,28*sin(2*p-1.8),23*turn,
    29*wave,54*sin(2*p-2.8),-47*b, 52*lift,73*sin(2*p-3.65),-62*turn, 41*turn,94*sin(2*p-4.7),-62*lift,
    x,y,z, x+13*b,y+9*lift,z+12*b, x-jaw*.8,y+jaw,z-5, x-23*wave,y-11*b,z,
    x-6*wave,y+5*b,z, 39*turn,27*b,33*wave, 55*turn+28*attack,42*b-12*attack,78*wave,40*turn,36*b-20*lift,45*wave,
    -8*b,9*lift,35*b, -41*b,24*wave,41*turn, -59*b-22*attack,48*wave+13*attack,60*turn,
    21*wave,-38*b,-28*lift, 48*wave,-47*b,39*lift, 52*turn,62*sin(2*p-4),40*wave,
    10*b,42*wave,39*turn, x+9*lift,y+18*b,z
 ])
}
export function camera(time,aspect,dynamic=true,attack=0){
 const p=time*PI/4,zoom=dynamic?.5-.5*cos(p):.22;
 const portrait=Math.max(0,Math.min(1,(1.68-aspect)*.92));
 const h=(812-325*zoom-52*attack)*(1+portrait*.23);
 return [686-39*zoom+portrait*8,509+14*zoom,h,dynamic?.255*sin(p):0]
}

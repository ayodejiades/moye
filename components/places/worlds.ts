/** Shared modelling source for the CPU art exporter and interactive preview.
 * Coordinates in metres. All decorative models use real geometry and depth.
 * One merged, vertex coloured mesh per room, no external material or texture. */
import {
  BufferGeometry, Color, CylinderGeometry, Float32BufferAttribute, Matrix4,
  Mesh, MeshStandardMaterial, OrthographicCamera, Quaternion, Euler, SphereGeometry,
  TorusGeometry, Vector3
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export const roomIds=["meadow","porch","pitch","lagoon","library","garden","ridge","sky","hive","night"] as const;
export const stripIds=["courses","still","shelf","trail","binding","desk"] as const;
export const worlds=[...roomIds,...stripIds] as const;
export type World=typeof worlds[number];
export const isStrip=(world:World)=>stripIds.some(x=>x===world);
const cream="#fff5da", leaf="#408e80", lime="#88c992", teal="#358f87", sand="#ecc096",
  rose="#ec8e9c", wood="#ac6d55", plum="#704e9e", lilac="#baa0e0", mint="#94d7c1",
  light="#fff8eb", violet="#483775";
type Point=[number,number,number];
const zero:Point=[0,0,0];
export function cameraFor(world:World, angle=0) {
  const strip=isStrip(world), h=strip? .78:2.97, w=h*(strip?720/92:16/9);
  const camera=new OrthographicCamera(-w,w,h,-h,.1,60);
  const y=strip?.61:2.12;
  camera.position.set(Math.sin(angle)*16,y+(strip?4.7:3.25),Math.cos(angle)*16);
  camera.lookAt(0,y,0);camera.updateMatrixWorld();
  return camera;
}

export function buildPlace(id:World) {
  const positions:number[]=[], normals:number[]=[], colors:number[]=[], indices:number[]=[];
  const sphere=new SphereGeometry(1,14,10);
  const box=new RoundedBoxGeometry(1,1,1,1,.1);
  const cube=new RoundedBoxGeometry(1,1,1,2,.25);
  const primitive=new Map<string,BufferGeometry>();
  const cached=(key:string,make:()=>BufferGeometry)=>{
    let g=primitive.get(key);
    if(!g){g=make();primitive.set(key,g);}
    return g;
  };
  let sky="#d5edfa";
  function node(base:BufferGeometry,color:string,point:Point,scale:Point,rotation:Point=zero){
    const q=new Quaternion().setFromEuler(new Euler(...rotation));
    const mat=new Matrix4().compose(new Vector3(...point),q,new Vector3(...scale));
    const rgb=new Color(color),g=base.clone().applyMatrix4(mat);
    const p=g.getAttribute("position"),n=g.getAttribute("normal"),start=positions.length/3;
    for(let i=0;i<p.count;i++){
      positions.push(p.getX(i),p.getY(i),p.getZ(i));
      normals.push(n.getX(i),n.getY(i),n.getZ(i));
      colors.push(rgb.r,rgb.g,rgb.b);
    }
    if(g.index){for(let i=0;i<g.index.count;i++)indices.push(start+g.index.getX(i));}
    else for(let i=0;i<p.count;i++)indices.push(start+i);
    g.dispose();
  }
  function oval(c:string,x:number,y:number,z:number,a:number,b:number,d:number,roll=0){
    node(sphere,c,[x,y,z],[a,b,d],[0,0,roll]);
  }
  function block(c:string,x:number,y:number,z:number,a:number,b:number,d:number,roll=0,spin=0,soft=false){
    node(soft?cube:box,c,[x,y,z],[a,b,d],[0,spin,roll]);
  }
  function drum(c:string,x:number,y:number,z:number,r:number,h:number,r2=r,sides=24,rot:Point=zero) {
    const ratio=r2/r;
    node(cached("drum"+sides+"x"+ratio,()=>new CylinderGeometry(1,ratio,1,sides)),c,[x,y,z],[r,h,r],rot);
  }
  function rim(c:string,x:number,y:number,z:number,r:number,t:number,rot:Point=zero,sides=32){
    node(cached("rim"+sides+"x"+t/r,()=>new TorusGeometry(1,t/r,7,sides)),c,[x,y,z],[r,r,r],rot);
  }
  function cloud(x:number,y:number,z:number,k:number){
    oval(light,x,y,z,k,.29*k,.38*k);
    oval(light,x-.19*k,y+.19*k,z,.52*k,.47*k,.43*k);
    oval(light,x+.36*k,y+.11*k,z+.06,.34*k,.34*k,.35*k);
  }
  function bush(x:number,y:number,z:number,k:number,c=lime) {
    for(const s of [-1,0,1])oval(s===0?c:leaf,x+s*.49*k,y+.22*k,z+s*.08,k*.32,k*(s===0?.86:.6),k*.34,-s*.58);
  }
  function tree(x:number,y:number,z:number,h:number,c=leaf){
    drum(wood,x,y+.39*h,z,.047*h,.78*h,.078*h,10);
    oval(c,x,y+.78*h,z,.3*h,.39*h,.26*h);
    oval(c,x-.18*h,y+.67*h,z+.015,.21*h,.21*h,.19*h);
    oval(c,x+.2*h,y+.72*h,z-.12,.24*h,.24*h,.19*h);
  }
  function flower(x:number,y:number,z:number,k:number){
    for(let p=0;p<5;p++){
      const a=p*2*Math.PI/5;
      oval(p%2?light:"#ffdddc",x+Math.cos(a)*k,y+Math.sin(a)*k,z,.73*k,.72*k,.61*k);
    }
    oval(rose,x,y,z+.57*k,.8*k,.8*k,.65*k);
  }
  function books(x:number,y:number,z:number,k:number){
    const hues=[plum,rose,teal,lilac,cream];
    for(let i=0;i<5;i++){
      const h=[.9,.74,.84,.68,.85][i]*k,dx=(i-2)*.24*k;
      block(hues[i],x+dx,y+h/2,z,.216*k,h,.5*k,i===4?-.1:0);
      block(cream,x+dx,y+h*.65,z+.255*k,.13*k,.055*k,.018*k);
    }
  }
  function pot(x:number,y:number,z:number,k:number){
    drum(rose,x,y+.26*k,z,.38*k,.52*k,.28*k);
    drum("#aa615c",x,y+.52*k,z,.39*k,.08*k);
    bush(x,y+.64*k,z,.57*k);
  }
  function apiary(x:number,y:number,z:number,r:number){
    drum("#bc7251",x,y,z,r,.32,r,6,[Math.PI/2,0,0]);
    rim("#ffcc6b",x,y,z+.18,r,.098,[0,0,Math.PI/6],6);
  }
  const strip=isStrip(id);
  const night=id==="sky"||id==="night"||id==="trail";
  if(night){
    sky="#342759";
    for(let i=0;i<25;i++){
      const x=-5.4+(i*4.1)%10.8,y=(strip?.26:1.82)+(i*1.53)%(strip?.95:2.9);
      const size=i%4?.027:.046;
      oval(i%2?cream:lilac,x,y,-2,size,size,size);
    }
  }
  if(strip) {
    if(id==="courses"){
      sky="#e9f5eb";
      for(let i=0;i<5;i++)oval(i%2?lime:mint,(i-2)*3,-.3,-.42,2.62,.91+(i%2)*.22,1.3);
      for(const s of [-1,1])tree(s*4.71,.22,-.1,.9,teal);
      for(let i=0;i<11;i++)oval(cream,(i-5)*.66,.48+.16*Math.sin(i*.75),.82,.32,.068,.18);
    }else if(id==="still"){
      sky="#ece6f8";block("#93caca",0,-.25,0,15,.84,4);
      for(const s of [-1,1]){
        bush(s*5.1,.38,-.25,.93);
        oval(leaf,s*3.62,.24,.1,.72,.1,.44);
        flower(s*3.62,.46,.09,.14);
        rim(cream,s*1.9,.22,.2,.59,.032,[Math.PI/2,0,0]);
      }
    }else if(id==="shelf"){
      sky="#fff0d4";block(wood,0,.04,0,14,.33,1.15);
      for(const s of [-1,1])for(let i=0;i<4;i++)apiary(s*(3.24+i*.62),.58+i%2*.32,0,.32);
    }else if(id==="trail"){
      oval(lilac,4.24,.83,-.65,.4,.4,.4);
      for(let i=0;i<9;i++)oval(i%2?plum:violet,i*1.68-6,-.16,-.86,1.72,.48+(i*3%7)*.11,.68);
      for(let i=0;i<8;i++)block("#ddcdf1",i*.66-2.35,.16+i*.12,.54,.58,.15,.55,0,.18,true);
    }else if(id==="binding"){
      sky="#daf0e9";
      for(const s of [-1,1]){
        block(teal,s*2.12,.22,0,4.26,.12,1.8,s*.09);
        for(let i=0;i<3;i++)block(i===2?light:"#e9dcc9",s*2.04,.32+i*.105,0,4.07,.1,1.64,s*(.09+i*.04));
        bush(s*5.16,.3,0,.97);
      }
      block(plum,.2,.36,.88,.22,.45,.1,.08);
    }else{
      sky="#f8ebdd";block("#ca8762",0,.045,0,14,.24,1.36);
      for(let j=0;j<3;j++){
        block([teal,rose,plum][j],-4.2+j*.07,.32+j*.27,0,1.73,.26,.96,0,.08*j);
        block(cream,-4.2+j*.07,.32+j*.27,.475,1.52,.14,.06,0,.08*j);
      }
      pot(4.1,.16,0,.98);
    }
  }else{
    const ground:Record<string,string>={meadow:"#a8d99c",porch:sand,pitch:"#88cf96",lagoon:"#ffdaa9",garden:"#8fcab7",ridge:"#e8b995",sky:"#998cc7",hive:"#d9a370",library:"#dca482",night:"#7a70ab"};
    // A shallow stage with a floor. Keep the centre clear for the model.
    block(ground[id],0,-.28,1,18,.56,9);
    if(id==="meadow"||id==="night"||id==="garden"||id==="pitch"){
      for(const s of [-1,1]){
        oval(night?"#534783":"#89c1a5",s*3.6,-.28,-3.5,4.3,1.99,1.5);
        oval(night?"#685e9f":"#6aac92",s*4.15,-.46,-2.9,3.22,1.87,1.34);
        if(id==="garden"||id==="meadow"||id==="night") tree(s*4.44,0,-1.5,s>0?3.6:4.12,night?"#534279":leaf);
        if(id!=="pitch")bush(s*4.35,.2,1.65,1.38,night?"#847fc1":lime);
        if(!night)cloud(s*2.75,3.15+s*.23,-3.74,.91);
      }
      if(id==="night"){
        oval(cream,2.72,3.55,-3.2,.63,.63,.63);
        for(let i=0;i<14;i++)oval(cream,(i%2?1:-1)*(2.35+i%5*.54),.54+i*.159,.71,.065,.065,.065);
      }else if(id==="pitch"){
        for(const s of [-1,1])block(light,-3.52+s*.96,1.02,-.48,.12,2.04,.17);
        block(light,-3.52,2.01,-.48,2.05,.14,.17);
        for(let i=0;i<6;i++)block(cream,-4.34+i*.33,.98,-.68,.031,1.96,.032);
        for(let i=1;i<6;i++)block(cream,-3.52,i*.32,-.68,1.95,.03,.031);
        drum(plum,4,1.38,-1,.055,2.76);
        block(rose,4.51,2.44,-1,.99,.57,.12,-.08,-.3,true);
        rim(light,0,.02,.85,3.15,.044,[Math.PI/2,0,0]);
      }else if(id==="garden"){
        sky="#c0e3e2";
        for(const s of [-1,1])for(let i=0;i<6;i++)oval(mint,s*(2.6+i*.34),.65,.6,.27,.78+i%3*.32,.26,-s*.41);
        for(const s of [-1,1])rim(cream,s*2.8,.08,2.46,.66,.046,[Math.PI/2,0,0]);
      }else{
        for(const s of [-1,1])for(let i=0;i<4;i++)flower(s*(2.74+i*.72),i%2*.21+.25,1.45,.134);
      }
    }else if(id==="porch"||id==="library"||id==="hive"){
      const hive=id==="hive",library=id==="library";
      sky=hive?"#ffe1a6":library?"#ffddd4":"#f2c79e";
      block(hive?"#f8cf93":"#ffe3c7",0,2.6,-3.7,14,8,.3);
      const trim=hive?"#ba6a43":library?plum:wood;
      block(trim,0,2.34,-3.25,5.1,5.04,.36,0,0,true);
      block(hive?"#ffedc7":"#c3e8ec",0,2.33,-3.11,4.73,4.68,.28,0,0,true);
      if(!hive)cloud(-1.11,3.11,-2.67,.68);
      for(const s of [-1,1]){
        if(hive){
          for(let j=0;j<3;j++)apiary(s*(3.63+j%2*.98),2.35+j*.86,-2.57,.57);
          // Spools sit in front of a row of recessed honey cells.
          block(wood,s*3.99,.91,-1.7,2.45,1.82,1.21);
          block("#ffdbab",s*3.99,1.89,-1.7,2.62,.18,1.31);
          for(let j=0;j<3;j++){
            const x=s*(3.37+j*.6);
            drum([rose,teal,lilac][j],x,2.26,-1.53,.21,.53);
            for(const y of [2.05,2.51])drum(cream,x,y,-1.53,.25,.084);
          }
          for(let j=0;j<2;j++){
            block("#dc9061",s*3.99,.48+j*.84,-1.08,2.18,.71,.13);
            oval(cream,s*3.99,.48+j*.84,-.96,.13,.13,.13);
          }
        }else if(library){
          block("#754654",s*3.95,2.05,-2.12,2.45,4.1,.49);
          for(let j=0;j<3;j++){
            block(wood,s*3.95,.19+j*1.29,-1.65,2.58,.18,.92);
            books(s*3.97,.29+j*1.29,-1.63,1.29);
          }
        }else{
          block(wood,s*3.08,2.36,-2,.26,4.72,.36);
          for(let j=0;j<4;j++)block("#c37e61",s*4.28,2.58+j*.4,-2.15,2.13,.25,.15);
        }
      }
      if(id==="porch"){
        pot(3.8,.02,.12,1.75);
        block(wood,-3.78,.57,0,2.25,.26,.96);
        block(lilac,-3.78,.86,0,2.15,.38,.92,0,0,true);
        for(const s of [-1,1])block(wood,-3.78+s*.82,.27,0,.19,.54,.62);
      }
      if(hive){
        drum("#c08251",0,-.065,0,2.17,.16);
        drum("#f8cb76",0,.022,0,2.12,.045);
        rim("#ffedc8",0,.05,0,1.98,.048,[Math.PI/2,0,0]);
      }else oval(library?lilac:rose,0,0,.16,2.55,.045,1.55);
    }else if(id==="ridge"){
      sky="#f9d7c3";oval(cream,2.53,3.32,-3.1,.78,.78,.78);
      for(const s of [-1,1])for(let i=0;i<3;i++){
        const h=1.5+((i+1)*7+(s+1))%3;
        drum(i%2?"#c58479":"#e6a087",s*(3+i*.98),h/2,-2.33,.37,h,.96,8);
        drum("#ffcca7",s*(3+i*.98),h,-2.33,.38,.18,.41,8);
      }
      oval("#bd7970",-3.62,.62,.52,1.12,.91,.67);
      for(let i=0;i<25;i++){
        const a=i*.41,r=.64-i*.023;
        oval(cream,-3.62+Math.cos(a)*r,.68+Math.sin(a)*r,1.15,.099,.099,.099);
      }
      bush(3.9,.27,.83,1.24);
    }else if(id==="lagoon"){
      sky="#caedf6";cloud(3,3.3,-4,.95);
      block("#70c5cb",0,.22,-1.58,16,.48,3.72);
      for(let i=0;i<8;i++)oval("#d3f4ec",-4+i*1.23,.49,-.3-i%3,.42,.02,.057);
      drum(wood,-4,1.91,-1.8,.11,3.44,.23,10,[0,0,-.16]);
      for(let i=0;i<5;i++)oval(i%2?lime:leaf,-3.72+Math.cos(i*1.25)*.62,3.54,-1.75+Math.sin(i*1.25)*.68,.94,.26,.34,Math.cos(i*1.25)*-.46);
      oval(wood,3.46,.69,-1.28,1.23,.31,.52);
      oval(sand,3.46,.84,-1.28,1.1,.18,.44);
      drum(plum,3.51,1.35,-1.3,.045,1.6);
      block(rose,3.91,1.65,-1.28,.73,.69,.1,-.12,-.3);
    }else{
      oval("#c59ee3",-3.35,2.83,-2.74,.89,.89,.89);
      rim("#ffe8ea",-3.35,2.83,-2.74,1.36,.095,[1.36,-.35,-.27]);
      oval(mint,3.49,3.64,-2.14,.51,.51,.51);
      for(const s of [-1,1])for(let i=0;i<3;i++)oval(i%2?lilac:plum,s*(2.87+i*.84),0,-1.2,.74,.32+i*.22,.65);
    }
    oval(id==="hive"?"#ce934d":night?"#625589":"#8f8981",0,.061,.04,1.23,.014,.71);
  }
  const geometry=new BufferGeometry();
  for(const [key,buffer] of [["position",positions],["normal",normals],["color",colors]] as const)
    geometry.setAttribute(key,new Float32BufferAttribute(buffer,3));
  geometry.setIndex(indices);
  geometry.computeBoundingSphere();
  sphere.dispose();box.dispose();cube.dispose();primitive.forEach(g=>g.dispose());
  const mesh=new Mesh(geometry,new MeshStandardMaterial({vertexColors:true,roughness:.86}));
  mesh.name="place:"+id;
  return {mesh,sky:new Color(sky)};
}

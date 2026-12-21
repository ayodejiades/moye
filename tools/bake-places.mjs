/** Deterministic local orthographic triangle renderer. No browser or GPU needed.
 * Project the same indexed Three geometry as the Hive, interpolate normals and
 * linear RGB, z test, shade with a soft key and ambient occlusion, then downsample.
 * Run via node --import tsx tools/bake-places.mjs from the app root. */
import { createRequire } from "node:module";
import { mkdirSync, statSync } from "node:fs";
import { Matrix4, Vector3 } from "three";
import { buildPlace, cameraFor, isStrip, worlds } from "../components/places/worlds.ts";
const require=createRequire(import.meta.url);
const sharp=require(require.resolve("sharp",{paths:[require.resolve("next")]}));
const output="public/scenes";
mkdirSync(output,{recursive:true});
const clamp=x=>Math.max(0,Math.min(1,x));
const srgb=c=>Math.round(255*clamp(c<.0031308?12.92*c:1.055*Math.pow(c,1/2.4)-.055));
async function render(id,angle=0,suffix=""){
  const w=640,h=360;
  const W=w*2,H=h*2,n=W*H;
  const {mesh,sky}=buildPlace(id);
  const camera=cameraFor(id,angle);
  const projection=new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  const geo=mesh.geometry, pos=geo.getAttribute("position"),norm=geo.getAttribute("normal"),col=geo.getAttribute("color");
  const index=geo.index.array;
  const depth=new Float32Array(n).fill(Infinity);
  const data=new Uint8Array(n*3);
  const rgb=[srgb(sky.r),srgb(sky.g),srgb(sky.b)];
  for(let i=0;i<n;i++)data.set(rgb,i*3);
  const v=new Vector3();
  const points=[];
  for(let k=0;k<pos.count;k++){
    v.fromBufferAttribute(pos,k).applyMatrix4(projection);
    points.push({x:(v.x+1)*W/2-.5,y:(1-v.y)*H/2-.5,z:(v.z+1)*30,
      nx:norm.getX(k),ny:norm.getY(k),nz:norm.getZ(k),r:col.getX(k),g:col.getY(k),b:col.getZ(k)});
  }
  for(let t=0;t<index.length;t+=3){
    const a=points[index[t]],b=points[index[t+1]],c=points[index[t+2]];
    const bx=b.x-a.x,by=b.y-a.y,cx=c.x-a.x,cy=c.y-a.y,det=bx*cy-by*cx;
    if(det>=-1e-8)continue;
    const x0=Math.max(0,Math.ceil(Math.min(a.x,b.x,c.x))),x1=Math.min(W-1,Math.floor(Math.max(a.x,b.x,c.x)));
    const y0=Math.max(0,Math.ceil(Math.min(a.y,b.y,c.y))),y1=Math.min(H-1,Math.floor(Math.max(a.y,b.y,c.y)));
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
      const u=((x-a.x)*cy-(y-a.y)*cx)/det;
      const r=((y-a.y)*bx-(x-a.x)*by)/det;
      const s=1-u-r;
      if(u<-.00001||r<-.00001||s<-.00001)continue;
      const z=s*a.z+u*b.z+r*c.z, pixel=x+y*W;
      if(z>=depth[pixel])continue;
      depth[pixel]=z;
      let nx=s*a.nx+u*b.nx+r*c.nx,ny=s*a.ny+u*b.ny+r*c.ny,nz=s*a.nz+u*b.nz+r*c.nz;
      const length=Math.sqrt(nx*nx+ny*ny+nz*nz)||1;
      nx/=length;ny/=length;nz/=length;
      const key=Math.max(0,-nx*.52+ny*.72+nz*.46),rim=Math.max(0,nx*.62+ny*.58-nz*.53);
      const spec=Math.pow(Math.max(0,-nx*.29+ny*.51+nz*.81),18)*.10;
      const m=.51+.09*ny+key*.55+rim*.36;
      data[pixel*3]=srgb(a.r*m+spec);
      data[pixel*3+1]=srgb(a.g*(m-.012)+spec*.94);
      data[pixel*3+2]=srgb(a.b*(m+.04-key*.06)+spec*.9+.013);
    }
  }
  // Short screen space contact shadows. Only the art exporter pays for this pass.
  const taps=[];
  for(let b=0;b<28;b++){
    const radius=2+Math.pow(b/27,1.36)*38;
    const dx=Math.round(Math.cos(b*2.4)*radius),dy=Math.round(Math.sin(b*2.4)*radius);
    taps.push({offset:dx+dy*W,dx,dy,radius});
  }
  for(let i=0;i<n;i++)if(Number.isFinite(depth[i])){
    const x=i%W,y=Math.floor(i/W);
    let darkness=0;
    for(const tap of taps){
      if(x+tap.dx<0||x+tap.dx>=W||y+tap.dy<0||y+tap.dy>=H)continue;
      const delta=depth[i]-depth[i+tap.offset];
      if(delta>.015+tap.radius*.004&&delta<2)darkness+=Math.min(1,delta*9)*(1-delta*.41);
    }
    const f=1-.68*darkness/taps.length;
    for(let c=0;c<3;c++)data[3*i+c]=Math.round(data[3*i+c]*f);
  }
  const file=output+"/"+id+suffix+".webp";
  await sharp(data,{raw:{width:W,height:H,channels:3}}).resize(w,h).webp({quality:86,effort:5}).toFile(file);
  console.log(file,index.length/3,statSync(file).size);
  geo.dispose();mesh.material.dispose();
}
for(const world of worlds){
  if(isStrip(world))continue; // The landing page has its own scenery now: scripts/land-stills.mjs.
  await render(world);
  if(["pitch","sky","ridge","library","lagoon"].includes(world))await render(world,.19,"-turn");
}

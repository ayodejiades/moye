import {
  BoxGeometry, BufferGeometry, CatmullRomCurve3, CylinderGeometry, DirectionalLight, DoubleSide,
  Group, HemisphereLight, Material, Mesh, InstancedMesh, LatheGeometry, Scene, TorusGeometry,
  TubeGeometry, Vector2, Vector3, WebGLRenderer
} from "three";
import { buildPlace, cameraFor } from "../places/worlds";
import { adaptiveBudget, pixelBudget, type Quality } from "../../lib/scene-budget";
import { buildHat, buildMoyo } from "../landing/stage/moyo";
import { Kit, C, add, ball, star, type V3 } from "../landing/stage/kit";
import { hatIn3D } from "../../lib/outfit";
import type { Look } from "../../lib/try-on";

const raise=[-1,1].map(side=>new Vector3(-.75,side*.66,0).normalize());

/** Everything Moyo can wear or stand beside fits this box, at every angle. */
const FRAME={halfWidth:2.72,halfHeight:2.66,centre:2.2};

// Same proportions and face paint as the landing page. The frame is deliberately
// still. Only left, front and right controls trigger a new view.
export function dress(initial: Look, shells=3) {
  const m = buildMoyo(new Kit(), {time:{value:0},swayX:{value:0},swayY:{value:0}}, shells);
  const stage = new Group();
  stage.add(m.root);
  // There are no raycast or shadow passes in this room.
  m.root.traverse(o=>{
    if(o instanceof Mesh && !Array.isArray(o.material) && !o.material.colorWrite) o.visible=false;
  });
  const slots = new Map<string,Group>();
  function update(look:Look){
    const wanted=Object.values(look);
    for (const [id,part] of slots) if(!wanted.includes(id)) {
      part.removeFromParent();
      disposeDress(part);
      slots.delete(id);
    }
    // Do not share an accessory material with Moyo or a different slot.
    apply(look);
  }
  function apply(look:Look) {
    let kit=new Kit();
    const spot = (p: Group, color: string, xyz: V3, scale: V3, roll = 0) =>
      add(p, ball(1,18), kit.mat(color), xyz, scale, [0,0,roll]);
    const ring = (p: Group, color: string, r: number, t: number, xyz: V3) =>
      add(p,new TorusGeometry(r,t,10,40),kit.mat(color),xyz,[1,1,1],[Math.PI/2,0,0]);
    const part = (p: Group, id: string, xyz: V3) => {
      const g = new Group();
      kit=new Kit();
      slots.set(id,g);
      g.name = id;
      g.position.set(...xyz);
      p.add(g);
      return g;
    };
    const hat = look.equippedHat;
    if (hat && !slots.has(hat)) {
      const h = part(m.hatSlot,hat,[0,0,0]);
      if (hat === "hat-acorn") {
        // Overlapping scales, row by row, are what makes a cap read as an acorn.
        spot(h,"#8A5638",[0,-.05,0],[.93,.62,.9]);
        const scale=ball(1,12), tones=["#B07A4E","#9C6842","#C08A5B"].map(c=>kit.mat(c,.9));
        for (let row=0;row<6;row++) {
          const up=.1+row*.235, count=Math.round(20*Math.cos(up)), wide=Math.cos(up);
          for (let i=0;i<count;i++) {
            const a=(i+(row%2)/2)/count*Math.PI*2;
            const s=add(h,scale,tones[(i+row)%3],[Math.sin(a)*wide*.95,-.07+Math.sin(up)*.62,Math.cos(a)*wide*.92],[.155,.135,.065]);
            s.rotation.set(-up*.9,a,0,"YXZ");
          }
        }
        ring(h,"#7A4A30",.9,.085,[0,-.08,0]);
        spot(h,"#7A4A30",[0,.6,0],[.17,.09,.17]);
        add(h,new TubeGeometry(new CatmullRomCurve3([new Vector3(0,.58,0),new Vector3(.01,.76,0),new Vector3(.1,.93,0)]),12,.055,10),kit.mat("#7A4A30"));
        spot(h,"#4FA98C",[.33,.83,.02],[.27,.045,.13],.3);
        spot(h,"#7CC49E",[-.2,.74,.03],[.2,.04,.1],-.35);
      } else if (hat === "hat-safari") {
        spot(h,"#DCB67B",[0,.03,0],[.87,.5,.85]);
        ring(h,C.tealDeep,.84,.09,[0,.03,0]);
        spot(h,"#EDD3A5",[0,-.12,0],[1.42,.1,1.31]);
        spot(h,C.bark,[0,.03,.9],[.14,.13,.045]);
      } else {
        const style = hatIn3D(hat);
        if (style === "none") throw Error("Unknown hat");
        h.add(buildHat(kit,style));
      }
    }
    const specs = look.equippedGlasses;
    if (specs && !slots.has(specs)) {
      const g = part(m.head,specs,[0,-.06,1.39]);
      const stars = specs === "glasses-star";
      const aviator = specs === "glasses-aviator";
      const color = stars ? C.plum500 : aviator ? "#D39832" : "#A86424";
      for (const side of [-1,1]) {
        const lens = new Group();
        lens.position.x = side*.54;
        lens.rotation.y = side*.21;
        g.add(lens);
        if (stars) {
          const v = Array.from({length:10},(_,i) => {
            const a = Math.PI/2+i*Math.PI/5, r = i%2 ? .34 : .5;
            return new Vector3(Math.cos(a)*r,Math.sin(a)*r,0);
          });
          add(lens,new TubeGeometry(new CatmullRomCurve3(v,true),64,.043,8,true),kit.mat(color));
        } else {
          const sy = aviator ? .84 : 1;
          add(lens,new TorusGeometry(.39,aviator ? .027 : .046,10,44),kit.mat(color),[0,0,0],[1,sy,1]);
          if (specs === "glasses-sunglasses") {
            spot(lens,"#473454",[0,0,0],[.39,.385,.06]);
            spot(lens,"#B9A3E3",[-.11,.13,.059],[.106,.037,.012],.59);
          }
        }
        // Bend the arms around the cheek.
        const points = [[.91,0,-.07],[1.28,.03,-.4],[1.47,.08,-1.15]];
        add(g,new TubeGeometry(new CatmullRomCurve3(points.map(([x,y,z])=>new Vector3(side*x,y,z))),18,.03,8),kit.mat(color));
      }
      spot(g,color,[0,.04,.046],[.2,.042,.042]);
      if (aviator) spot(g,color,[0,.24,.04],[.3,.025,.032]);
    }
    const scarf = look.equippedScarf;
    if (scarf && !slots.has(scarf)) {
      const g = part(m.body,scarf,[0,1.02,.04]);
      const cape = scarf === "scarf-star-cape", leaf = scarf === "scarf-leaf-cowl";
      const color = cape ? C.plum700 : leaf ? "#387955" : scarf === "scarf-teal" ? C.teal : C.honey;
      ring(g,color,1.07,.136,[0,0,0]).scale.set(1.07,1,1);
      // Two soft wraps, one resting on the other.
      if (!cape) ring(g,color,1.02,.12,[0,.13,.02]).rotation.set(Math.PI/2+.05,.06,0);
      const tail=(x:number,roll:number,long:number)=>{
        const t=new Group();
        t.position.set(x,-.1,1.16);
        t.rotation.set(-.12,0,roll);
        g.add(t);
        add(t,ball(1,20),kit.mat(color),[0,-long/2,0],[.17,long*.6,.075]);
        for (const f of [-.1,-.034,.034,.1]) add(t,ball(1,8),kit.mat(scarf==="scarf-honey-stripe"?C.cream:color),[f,-long*1.06,0],[.026,.09,.026]);
        return t;
      };
      if (cape) {
        const cloth=new LatheGeometry([[1.02,0],[1.16,-.3],[1.34,-.7],[1.52,-1.08],[1.56,-1.12]].map(([x,y])=>new Vector2(x,y)),64,Math.PI*.62,Math.PI*.76);
        const p=cloth.getAttribute("position");
        for (let i=0;i<p.count;i++) {
          const a=Math.atan2(p.getX(i),p.getZ(i)), k=1-.045*Math.cos(a*14)*p.getY(i);
          p.setXYZ(i,p.getX(i)*k,p.getY(i),p.getZ(i)*k*.92);
        }
        cloth.computeVertexNormals();
        const mat=kit.mat(color).clone();
        mat.side=DoubleSide;
        add(g,cloth,mat);
        add(g,star(.2,.06),kit.mat(C.honey),[0,0,1.22]);
      } else if (leaf) {
        for (let i=0;i<9;i++) {
          const a=(i-4)*.27;
          add(g,ball(1,14),kit.mat(i%2?"#83C075":"#5FA86A"),[Math.sin(a)*1.2,-.06,Math.cos(a)*1.17],[.13,.2,.05]).rotation.set(.1,a,(i%2?.35:-.35),"YXZ");
        }
      } else {
        const front=tail(.3,.16,.62);
        tail(.5,.42,.46).position.z=1.07;
        if (scarf === "scarf-honey-stripe") {
          ring(g,C.cream,1.17,.045,[0,-.03,0]).scale.x=1.07;
          for (const y of [-.2,-.36,-.52]) add(front,ball(1,14),kit.mat(C.cream),[0,y,.02],[.165,.032,.075]);
        }
      }
    }
    const pet = look.equippedPet;
    if (pet && !slots.has(pet)) {
      const snail=pet==="pet-snail", bug=pet==="pet-ladybug", bee=pet==="pet-bee";
      const p=part(stage,pet,[1.92,snail||bug?.25:1.64,.36]);
      const skin=snail?"#F6DDBF":bug?"#5B4A86":bee?"#FFE3A6":"#F6EBC8";
      /** A light face with big eyes, turned to the child. */
      const face=(x:number,y:number,z:number,r:number)=>{
        spot(p,skin,[x,y,z],[r,r*.96,r*.94]);
        for (const s of [-1,1]) {
          const cx=x+s*r*.42;
          spot(p,bug?C.cream:C.ink,[cx,y+r*.12,z+r*.83],[r*.19,r*.24,r*.12]);
          if (bug) spot(p,C.ink,[cx,y+r*.1,z+r*.94],[r*.11,r*.15,r*.06]);
          else spot(p,"#FFFFFF",[cx+r*.05,y+r*.21,z+r*.93],[r*.065,r*.075,r*.04]);
          spot(p,C.rose,[cx+s*r*.2,y-r*.2,z+r*.78],[r*.14,r*.09,r*.07]);
        }
      };
      const feelers=(x:number,y:number,z:number,tip:string)=>{
        for (const s of [-1,1]) {
          add(p,new TubeGeometry(new CatmullRomCurve3([new Vector3(x+s*.05,y,z),new Vector3(x+s*.09,y+.1,z),new Vector3(x+s*.14,y+.17,z+.02)]),10,.013,8),kit.mat(C.ink));
          spot(p,tip,[x+s*.14,y+.18,z+.02],[.035,.035,.035]);
        }
      };
      if (snail) {
        spot(p,skin,[.02,-.17,.02],[.42,.09,.17]);
        spot(p,"#8A6FD8",[.13,.09,-.02],[.29,.29,.19]);
        const curl=Array.from({length:40},(_,i)=>{const a=i*.3,k=.21*(1-i/44);return new Vector3(.13+Math.cos(a)*k,.09+Math.sin(a)*k,.13+(.21-k)*.28);});
        add(p,new TubeGeometry(new CatmullRomCurve3(curl),90,.027,8),kit.mat("#D9CBF7"));
        spot(p,skin,[-.22,-.05,.06],[.12,.17,.12]);
        face(-.24,.1,.08,.165);
        feelers(-.24,.22,.08,skin);
      } else if (bug) {
        spot(p,"#E8606F",[.07,0,-.02],[.33,.27,.27]);
        spot(p,C.ink,[.08,.02,-.015],[.012,.275,.275]);
        for (const [x,y,z] of [[-.08,.16,.17],[.22,.17,.16],[-.1,-.02,.235],[.26,-.02,.2]]) spot(p,C.ink,[x,y,z],[.055,.055,.04]);
        face(-.24,-.02,.14,.175);
        feelers(-.24,.13,.14,"#E8606F");
      } else {
        spot(p,bee?"#F4B249":"#6F5AA8",[.09,-.02,-.02],[.32,.23,.22]);
        if (bee) for (const x of [.09,.25]) add(p,new TorusGeometry(x<.2?.218:.185,.034,10,36),kit.mat(C.ink),[x,-.02,-.02],[1,1.04,1],[0,Math.PI/2,0]);
        else {
          const glow=kit.mat("#F5E86B").clone();
          glow.emissive.set("#E9D94A");
          glow.emissiveIntensity=.55;
          add(p,ball(1,20),glow,[.29,-.05,-.02],[.2,.2,.2]);
        }
        const wing=kit.mat("#F3EEFF").clone();
        wing.transparent=true;
        wing.opacity=.86;
        for (const s of [-1,1]) add(p,ball(1,18),wing,[.1+s*.1,.29,-.06],[.105,.22,.035],[0,0,-s*.5]);
        face(-.2,.02,.1,.2);
        feelers(-.2,.19,.1,C.ink);
      }
    }
    const decor=look.equippedDecor;
    if (decor && !slots.has(decor)) {
      const d=part(stage,decor,[-2.02,0,0]);
      const box=(color:string,pos:V3,scale:V3)=>add(d,new BoxGeometry(...scale),kit.mat(color),pos);
      if (decor==="decor-honeycomb-lamp") {
        box(C.bark,[0,.32,0],[.08,.64,.08]);
        add(d,new CylinderGeometry(.29,.39,.5,6),kit.mat("#FEC769"),[0,.78,0]);
        spot(d,C.bark,[0,.06,0],[.26,.06,.22]);
      } else if (decor==="decor-bookshelf") {
        box(C.bark,[0,.42,0],[.86,.84,.3]);
        [C.rose,C.teal,C.cream,C.lilac].forEach((c,i)=>box(c,[i*.18-.27,.45,.16],[.145,.55+(i%2)*.12,.19]));
      } else if (decor==="decor-cushion-pile") {
        [C.plum500,C.lilac,C.blush].forEach((c,i)=>spot(d,c,[i%2*.07,.13+i*.21,0],[.49-i*.04,.15,.3],i===1?.11:-.06));
      } else {
        spot(d,C.fur,[0,.09,0],[.38,.09,.27]);
        spot(d,C.teal,[0,.64,0],[.34,.34,.34]);
        ring(d,C.cream,.39,.024,[0,.64,0]).rotation.z=.42;
        add(d,new TorusGeometry(.34,.018,8,32),kit.mat(C.mist),[0,.64,0],[.57,1,1]);
      }
    }
  }
  // Both paws up and a closed eye smile. A held pose, not an animation: one draw in, one draw out.
  function cheer(on:boolean){
    m.happyEyes.visible=on;
    m.openEyes.visible=!on;
    m.mouth.scale.setScalar(on?1.5:1);
    m.arms.forEach((arm,i)=>arm.quaternion.setFromAxisAngle(raise[i],on?1.75:0));
  }
  update(initial);
  return {stage, model:m.root,parts:m,update,cheer};
}

export function disposeDress(stage: Group) {
  const geometry = new Set<BufferGeometry>(), materials = new Set<Material>();
  stage.traverse(o => {
    if(o instanceof InstancedMesh)o.dispose();
    if (o instanceof Mesh) {
      geometry.add(o.geometry);
      for (const mat of Array.isArray(o.material) ? o.material : [o.material]) materials.add(mat);
    }
  });
  geometry.forEach(g=>g.dispose());
  materials.forEach(m=>m.dispose());
}

/** The hive, lit and empty. */
function room() {
  const scene=new Scene();
  const world=buildPlace("hive");
  scene.background=world.sky;
  scene.add(world.mesh);
  const camera=cameraFor("hive");
  camera.position.y+=FRAME.centre-2.12;
  const key=new DirectionalLight("#FFF7E8",1.85);
  key.position.set(-4,6,5);
  const edge=new DirectionalLight("#E0E3FF",1.15);
  edge.position.set(3,3,-3);
  scene.add(key,edge,new HemisphereLight("#fff","#E5DDF6",1.6));
  return {scene,world,camera};
}

/** One large still of the hive for keeping, drawn once and thrown away. Throws where 3D cannot run. */
export function snapshot(look: Look, side: number): HTMLCanvasElement {
  const canvas=document.createElement("canvas");
  const renderer=new WebGLRenderer({canvas,alpha:false,antialias:true,preserveDrawingBuffer:true,failIfMajorPerformanceCaveat:true});
  const {scene,world,camera}=room();
  const dressed=dress(look,8);
  try {
    scene.add(dressed.stage);
    dressed.cheer(true);
    renderer.setSize(side,side,false);
    const half=Math.max(FRAME.halfHeight,FRAME.halfWidth);
    camera.top=camera.right=half;camera.bottom=camera.left=-half;
    camera.updateProjectionMatrix();
    renderer.render(scene,camera);
    if(renderer.getContext().isContextLost())throw Error("Use the picture version");
    const still=document.createElement("canvas");
    still.width=still.height=side;
    still.getContext("2d")!.drawImage(canvas,0,0);
    return still;
  } finally {
    disposeDress(dressed.stage);
    world.mesh.geometry.dispose();
    world.mesh.material.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    scene.clear();
  }
}

export function studio(canvas: HTMLCanvasElement,detail:"full"|"light"="full") {
  const renderer=new WebGLRenderer({canvas,alpha:false,antialias:false,failIfMajorPerformanceCaveat:true,powerPreference:"low-power"});
  const {scene,world,camera}=room();
  const budget=adaptiveBudget(detail);
  let current:ReturnType<typeof dress>|undefined;
  let last="",quality:Quality=detail;
  let pixels="",disposed=false;
  return {
    draw(look: Look, yaw: number, happy=false) {
      if(disposed) return;
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(w<2 || h<2) return;
      const ratio=pixelBudget(w,h,window.devicePixelRatio,quality);
      const size=[w,h,ratio].join("/");
      const signature=JSON.stringify([look,yaw,size,happy]);
      if(signature===last) return;
      const start=performance.now();
      if(!current) {
        current=dress(look,detail==="full"?8:4);
        scene.add(current.stage);
      } else current.update(look);
      current.model.rotation.y=yaw;
      current.cheer(happy);
      if(size!==pixels){
        renderer.setPixelRatio(ratio);
        renderer.setSize(w,h,false);
        // Fill the stage with Moyo at any shape, from a phone strip to a tall desktop panel.
        const half=Math.max(FRAME.halfHeight,FRAME.halfWidth*h/w);
        camera.top=half;camera.bottom=-half;camera.right=half*w/h;camera.left=-camera.right;
        camera.updateProjectionMatrix();
        pixels=size;
      }
      renderer.render(scene,camera);
      last=signature;
      quality=budget(performance.now()-start);
      if(quality==="picture" || renderer.getContext().isContextLost())throw Error("Use picture view");
    },
    dispose() {
      if(disposed)return;
      disposed=true;
      if(current)disposeDress(current.stage);
      world.mesh.geometry.dispose();
      world.mesh.material.dispose();
      renderer.dispose();
      scene.clear();
    }
  };
}

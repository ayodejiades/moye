import {
  BoxGeometry, BufferGeometry, CatmullRomCurve3, CylinderGeometry, DirectionalLight,
  Group, HemisphereLight, Material, Mesh, InstancedMesh, Scene, TorusGeometry,
  TubeGeometry, Vector3, WebGLRenderer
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
        spot(h,C.bark,[0,.05,0],[.9,.45,.82]);
        ring(h,"#68422E",.83,.09,[0,-.05,0]);
        spot(h,C.bark,[.06,.5,0],[.095,.2,.09],-.35);
        spot(h,C.tealDeep,[.31,.52,0],[.29,.11,.1],.38);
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
      if (cape) {
        spot(g,color,[0,-.36,-.66],[1.42,.71,.33]);
        add(g,star(.2,.06),kit.mat(C.honey),[0,0,1.22]);
      } else if (leaf) {
        for (const s of [-1,1]) spot(g,"#83C075",[s*.13,-.05,1.19],[.12,.22,.06],-s*.6);
      } else {
        spot(g,color,[.32,-.25,1.08],[.18,.41,.081],.3);
        if (scarf === "scarf-honey-stripe") {
          ring(g,C.cream,1.17,.038,[0,-.04,0]).scale.x=1.07;
          for (const y of [-.36,-.49]) spot(g,C.cream,[.32-y*.3,y,1.157],[.155,.036,.019],.3);
        }
      }
    }
    const pet = look.equippedPet;
    if (pet && !slots.has(pet)) {
      const snail=pet==="pet-snail", bug=pet==="pet-ladybug", bee=pet==="pet-bee";
      const p=part(stage,pet,[1.92,snail||bug?.25:1.64,.36]);
      const color=snail?C.teal:bug?"#D34959":bee?"#F4B249":"#DCF58B";
      spot(p,color,[.07,0,0],[.31,.23,.21]);
      if (snail) {
        spot(p,C.rose,[.12,.15,.1],[.25,.26,.19]);
        add(p,new TorusGeometry(.13,.03,8,24),kit.mat(C.fur),[.12,.16,.28]);
      } else if (bug) {
        for (const x of [0,.19]) spot(p,C.ink,[x,.06,.198],[.055,.055,.03]);
      } else {
        for (const s of [-1,1]) spot(p,C.cream,[.08+s*.11,.23,-.05],[.092,.19,.066],-s*.62);
        if (bee) for (const x of [.03,.19]) spot(p,C.ink,[x,0,.14],[.045,.207,.076]);
      }
      spot(p,C.fur,[-.19,0,.17],[.171,.172,.16]);
      for (const x of [-.26,-.135]) spot(p,C.cream,[x,.02,.32],[.03,.04,.02]);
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
  return {stage, model:m.root,update,cheer};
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

export function studio(canvas: HTMLCanvasElement,detail:"full"|"light"="full") {
  const renderer=new WebGLRenderer({canvas,alpha:false,antialias:false,failIfMajorPerformanceCaveat:true,powerPreference:"low-power"});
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

import * as THREE from "three";

export function createRobot(container, compact = false) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 1.1, 7.8);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(container.clientWidth || 280, container.clientHeight || 200);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  container.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xddeaff, 0x45304f, 2.2));
  const key = new THREE.DirectionalLight(0xffffff, 3.1); key.position.set(4, 6, 5); scene.add(key);
  const rim = new THREE.PointLight(0xff6eaa, 24, 12); rim.position.set(-3, 2, 2); scene.add(rim);
  const cyan = new THREE.PointLight(0x63e9ee, 18, 10); cyan.position.set(3, 1, -2); scene.add(cyan);

  const robot = new THREE.Group(); scene.add(robot);
  const shell = new THREE.MeshStandardMaterial({color:0xe8edf7,metalness:.55,roughness:.28});
  const white = new THREE.MeshStandardMaterial({color:0xffffff,metalness:.2,roughness:.3});
  const dark = new THREE.MeshStandardMaterial({color:0x20283c,metalness:.5,roughness:.25});
  const pink = new THREE.MeshStandardMaterial({color:0xff6e9c,metalness:.35,roughness:.25,emissive:0x5c1834});
  const cyanMat = new THREE.MeshStandardMaterial({color:0x62e5ed,metalness:.4,roughness:.22,emissive:0x174c58});
  const eyeMat = new THREE.MeshStandardMaterial({color:0x75f4ff,emissive:0x39cfe8,emissiveIntensity:2.4});
  const sphere = (parent, material, pos, scale, seg=32) => {const m=new THREE.Mesh(new THREE.SphereGeometry(1,seg,seg),material);m.position.set(...pos);m.scale.set(...scale);m.castShadow=true;parent.add(m);return m;};
  const box = (parent, material, pos, scale, radius=.12) => {const m=new THREE.Mesh(new THREE.BoxGeometry(...scale),material);m.position.set(...pos);m.castShadow=true;parent.add(m);return m;};

  const torso = new THREE.Group(); robot.add(torso);
  sphere(torso,shell,[0,0,0],[.78,.88,.48]);
  sphere(torso,dark,[0,.08,.47],[.48,.48,.055]);
  sphere(torso,cyanMat,[0,-.42,.51],[.17,.17,.035]);
  sphere(torso,pink,[-.43,.25,.43],[.09,.09,.035]); sphere(torso,pink,[.43,.25,.43],[.09,.09,.035]);
  const neck=box(robot,dark,[0,.94,0],[.28,.25,.28]);
  const head=new THREE.Group();head.position.y=1.55;robot.add(head);
  sphere(head,shell,[0,0,0],[.78,.67,.62]);
  sphere(head,dark,[0,-.02,.51],[.58,.39,.13]);
  sphere(head,eyeMat,[-.25,.02,.635],[.105,.16,.045]);sphere(head,eyeMat,[.25,.02,.635],[.105,.16,.045]);
  sphere(head,white,[0,-.26,.62],[.12,.045,.035]);
  const earL=sphere(head,pink,[-.79,0,0],[.14,.24,.18]);const earR=sphere(head,pink,[.79,0,0],[.14,.24,.18]);
  const antenna=box(head,cyanMat,[0,.72,0],[.055,.34,.055]);sphere(head,pink,[0,.91,0],[.13,.13,.13]);

  const arm=(side)=>{const pivot=new THREE.Group();pivot.position.set(side*.78,.52,0);robot.add(pivot);sphere(pivot,shell,[side*.16,-.3,0],[.22,.42,.22]);sphere(pivot,pink,[side*.16,-.62,.02],[.22,.22,.22]);return pivot;};
  const leftArm=arm(-1),rightArm=arm(1);
  const leg=(side)=>{const pivot=new THREE.Group();pivot.position.set(side*.34,-.78,0);robot.add(pivot);box(pivot,dark,[0,-.28,0],[.25,.55,.27]);sphere(pivot,shell,[0,-.57,.12],[.25,.15,.37]);return pivot;};
  const leftLeg=leg(-1),rightLeg=leg(1);
  const prop=new THREE.Group();robot.add(prop);prop.visible=false;

  const money=new THREE.Group();prop.add(money);const bill=box(money,new THREE.MeshStandardMaterial({color:0x69c99a,roughness:.7}),[0,0,0],[.72,.38,.035]);sphere(money,new THREE.MeshStandardMaterial({color:0xf0d48b}),[0,0,.03],[.08,.08,.02]);
  const cart=new THREE.Group();prop.add(cart);const basket=box(cart,pink,[0,.13,0],[.62,.27,.28]);const handle=box(cart,dark,[-.4,.28,0],[.13,.04,.04]);for(const x of [-.2,.2]){const w=new THREE.Mesh(new THREE.TorusGeometry(.075,.025,8,18),dark);w.position.set(x,-.08,.16);cart.add(w);}
  const shirt=new THREE.Group();prop.add(shirt);const shirtMesh=new THREE.Mesh(new THREE.BoxGeometry(.48,.48,.08),cyanMat);shirt.add(shirtMesh);
  const payment=new THREE.Group();prop.add(payment);const card=box(payment,cyanMat,[0,0,0],[.72,.46,.055]);box(payment,pink,[-.18,-.12,.04],[.2,.045,.025]);sphere(payment,new THREE.MeshStandardMaterial({color:0xf4d47c,metalness:.7,roughness:.2}),[.38,.28,.04],[.13,.13,.035]);
  // Escena de pedido: una franela 3D y un carrito permanecen ocultos salvo al confirmar.
  const orderShirt=new THREE.Group();scene.add(orderShirt);
  const fabric=new THREE.MeshStandardMaterial({color:0xff6e9c,roughness:.72});
  const shirtBody=new THREE.Mesh(new THREE.BoxGeometry(.42,.48,.09),fabric);orderShirt.add(shirtBody);
  const sleeveL=new THREE.Mesh(new THREE.BoxGeometry(.19,.19,.09),fabric);sleeveL.position.set(-.27,.12,0);sleeveL.rotation.z=-.45;orderShirt.add(sleeveL);
  const sleeveR=sleeveL.clone();sleeveR.position.x=.27;sleeveR.rotation.z=.45;orderShirt.add(sleeveR);
  const orderCart=new THREE.Group();scene.add(orderCart);
  const basketMat=new THREE.MeshStandardMaterial({color:0xff6e9c,metalness:.25,roughness:.45});
  const basketBody=new THREE.Mesh(new THREE.BoxGeometry(.85,.38,.48),basketMat);basketBody.position.y=-.02;orderCart.add(basketBody);
  const rimBar=new THREE.Mesh(new THREE.BoxGeometry(.96,.07,.56),dark);rimBar.position.y=.2;orderCart.add(rimBar);
  for(const wx of [-.29,.29]){const wheel=new THREE.Mesh(new THREE.TorusGeometry(.11,.035,10,20),dark);wheel.position.set(wx,-.29,.27);orderCart.add(wheel);}
  orderShirt.visible=false;orderCart.visible=false;

  robot.scale.setScalar(compact ? .82 : 1.05);
  robot.position.y=compact ? -.45 : -.65;
  let action="idle", actionStart=0, raf=0, alive=true, blinkAt=0;
  const clock=new THREE.Clock();
  const resize=()=>{const w=Math.max(1,container.clientWidth),h=Math.max(1,container.clientHeight);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);};
  const observer=new ResizeObserver(resize);observer.observe(container);
  function setAction(name){action=name;actionStart=clock.elapsedTime;prop.visible=["cost","delivery","sizes","payments"].includes(name);money.visible=name==="cost";cart.visible=name==="delivery";shirt.visible=name==="sizes";payment.visible=name==="payments";orderShirt.visible=name==="order";orderCart.visible=name==="order";if(name==="order"){robot.position.x=0;orderShirt.position.set(-1.75,-.55,.55);orderCart.position.set(2.05,-1.02,.15);orderShirt.rotation.set(0,0,-.12);}}
  function animate(){if(!alive)return;raf=requestAnimationFrame(animate);const t=clock.getElapsedTime(),d=t-actionStart;
    robot.position.y=(compact?-.45:-.65)+Math.sin(t*2.1)*.045;robot.rotation.y=Math.sin(t*.65)*.12;
    head.rotation.y=Math.sin(t*1.1)*.09;head.rotation.z=Math.sin(t*.8)*.025;
    leftArm.rotation.z=-.12+Math.sin(t*1.7)*.05;rightArm.rotation.z=.12+Math.sin(t*1.7)*.05;
    leftLeg.rotation.x=Math.sin(t*2)*.025;rightLeg.rotation.x=-Math.sin(t*2)*.025;
    if(action==="hello"){rightArm.rotation.z=-1.35+Math.sin(d*12)*.35;rightArm.rotation.x=-.25;if(d>2.7)setAction("idle");}
    else if(action==="cost"){rightArm.rotation.z=-.9;prop.position.set(.95,.3,.45);prop.rotation.z=-.15;money.rotation.y=Math.sin(t*3)*.16;if(d>3.2)setAction("idle");}
    else if(action==="delivery"){prop.position.set(0,-.2,.8);cart.position.x=-1.1+((d*1.5)%2.3);cart.rotation.y=-.1;if(d>3.4)setAction("idle");}
    else if(action==="sizes"){rightArm.rotation.z=-.8;prop.position.set(.98,.05,.5);shirt.rotation.y=Math.sin(t*3)*.2;if(d>3)setAction("idle");}
    else if(action==="payments"){leftArm.rotation.z=.8;rightArm.rotation.z=-.8;prop.position.set(0,-.05,.75);money.visible=false;cart.visible=false;shirt.visible=false;payment.visible=true;payment.position.set(0,-.05,.75);payment.rotation.y=Math.sin(t*3)*.18;if(d>3)setAction("idle");}
    else if(action==="celebrate"){leftArm.rotation.z=1.8+Math.sin(d*13)*.18;rightArm.rotation.z=-1.8-Math.sin(d*13)*.18;robot.position.y+=Math.abs(Math.sin(d*7))*.35;if(d>3.4)setAction("idle");}
    else if(action==="order"){
      orderShirt.visible=true;orderCart.visible=true;
      if(d<1.35){leftArm.rotation.z=1.8+Math.sin(d*15)*.2;rightArm.rotation.z=-1.8-Math.sin(d*15)*.2;robot.position.y+=(Math.abs(Math.sin(d*8))*.28);}
      else if(d<2.45){const p=(d-1.35)/1.1;robot.position.x=-1.65*p;robot.rotation.y=-.22;leftLeg.rotation.x=Math.sin(d*18)*.75;rightLeg.rotation.x=-Math.sin(d*18)*.75;leftArm.rotation.z=-.35;rightArm.rotation.z=-.55;}
      else if(d<2.9){robot.position.x=-1.65;robot.rotation.y=0;leftArm.rotation.z=-1.15;rightArm.rotation.z=-1.05;orderShirt.position.set(-1.05,-.55,.85);orderShirt.rotation.z=-.12+(d-2.45)*.25;}
      else if(d<4.25){const p=(d-2.9)/1.35;robot.position.x=-1.65+3.35*p;robot.rotation.y=.18;leftLeg.rotation.x=Math.sin(d*18)*.75;rightLeg.rotation.x=-Math.sin(d*18)*.75;leftArm.rotation.z=-.95;rightArm.rotation.z=-.9;orderShirt.position.set(robot.position.x+.52,-.05,.85);orderShirt.rotation.z=Math.sin(d*12)*.08;}
      else if(d<4.65){robot.position.x=1.7;robot.rotation.y=0;leftArm.rotation.z=.2;rightArm.rotation.z=.2;orderShirt.position.set(2.05,-.48,.45);orderShirt.rotation.z=0;}
      else {robot.position.x=1.7;leftArm.rotation.z=1.8+Math.sin(d*14)*.2;rightArm.rotation.z=-1.8-Math.sin(d*14)*.2;robot.position.y+=(Math.abs(Math.sin(d*8))*.22);if(d>6.5){orderShirt.visible=false;orderCart.visible=false;robot.position.x=0;robot.rotation.y=0;setAction("idle");}}
    }
    else if(action==="thanks"){rightArm.rotation.z=-1.15;head.rotation.x=-.2;if(d>2.5)setAction("idle");}
    else if(action==="thinking"){head.rotation.z=Math.sin(d*5)*.12;rightArm.rotation.z=-.7;if(d>2.2)setAction("idle");}
    else if(action==="idle"){rightArm.rotation.z=.12+Math.sin(t*1.7)*.05;prop.visible=false;}
    renderer.render(scene,camera);
  }
  setAction("hello");animate();
  return { react:setAction, destroy(){alive=false;cancelAnimationFrame(raf);observer.disconnect();renderer.dispose();container.removeChild(renderer.domElement);} };
}
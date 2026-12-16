import assert from 'node:assert/strict';
import {browser,file} from './browser.mjs';
const b=await browser();
try{
for(const mobile of [false,true]){
 const errors=[];
 const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1240,height:750},hasTouch:mobile,isMobile:mobile,offline:true});
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,130))});
 p.on('crash',()=>errors.push('page crash'));
 await p.goto(file('.preview/test.html'),{waitUntil:'commit'});
 await p.waitForFunction(()=>window.inspectGame,null,{timeout:90000});
 const corridor=await p.evaluate(()=>{
  const {Raycaster,view,campus}=inspectGame;
  const ray=new Raycaster();ray.camera=view.camera;ray.far=18;
  const pos=view.camera.position.clone();
  ray.set(pos.set(-1.24,1.7,18.4),pos.clone().set(0,0,-1));
  return ray.intersectObjects(campus.root.children.filter(o=>o.name==='三民路三段與育才街口'),true).length;
 });
 assert.equal(corridor,0,'shopfront crossing the gate');
 const wait=()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
 const tap=async (id,key)=>mobile?p.locator('#'+id).tap({timeout:4500}):p.keyboard.press(key);
 const still=async tag=>{
 await wait();await p.screenshot({path:'.preview/'+(mobile?'phone':'desk')+'-'+tag+'.jpg',quality:92,timeout:8000});
 };
 await still('opening');
 for(const [i,id] of ['scooter','duck','tea','car'].entries()){
  await tap('garage','k');
  if(!i)await still('garage');
  const choice=p.locator('[data-vehicle="'+id+'"]');
  if(mobile)await choice.tap({timeout:5500});else await choice.click({timeout:5500});
  await wait();
  const status=await p.evaluate(()=>{
   const {state,auto}=inspectGame;
   return [state.driving,auto.type.id,!!auto.rider?.root.visible,state.paused];
  });
  assert.deepEqual(status,[true,id,id!=='car',false]);
  if(id==='scooter'){
    assert.equal(await p.evaluate(()=>{const {keys,simulate,car}=inspectGame;keys.add('KeyW');for(let j=0;j<39;j++)simulate(1/90);keys.clear();return car.v}),0);
    await tap('vehicleAction','x');
    assert(await p.evaluate(()=>inspectGame.auto.wearing&&!inspectGame.auto.parked));
  }
  await tap('horn','e');
  await still(id);
  if(!mobile){
   await p.evaluate(()=>{
    const {car,state}=inspectGame;
    state.camYaw=car.yaw+2.2;state.pitch=-.175;
   });
   await still(id+'-side');
  }
  const ok=await p.evaluate(()=>{
   const {car,simulate,keys,state,interact}=inspectGame;
   const drive=(n,...codes)=>{keys.clear();codes.forEach(c=>keys.add(c));for(let j=0;j<n;j++)simulate(1/90);keys.clear();};
   const start={...car};
   drive(54,'KeyW');interact();
   if(!state.driving||car.v<2)return 'early exit';
   drive(11,'KeyW','KeyA');
   if(Math.abs(car.yaw-start.yaw)<.014||Math.hypot(car.x-start.x,car.z-start.z)<.56)return 'steering';
   drive(40,'Space');if(car.v!==0)return 'braking';
   drive(12,'KeyS');if(car.v>=0)return 'reverse';
   drive(40,'Space');
   return 'ok';
  });
  assert.equal(ok,'ok',id+' '+ok);
  if(id==='scooter'){
    await tap('enter','f');
    assert(await p.evaluate(()=>inspectGame.state.driving));
    await tap('vehicleAction','x');
    assert(await p.evaluate(()=>inspectGame.auto.parked));
  }
  if(id==='car'){
    await tap('vehicleAction','x');await wait();
    assert(await p.evaluate(()=>!!inspectGame.auto.opened));
    await still('door');
    await tap('vehicleAction','x');
    assert(await p.evaluate(()=>!inspectGame.auto.opened));
  }
  await tap('enter','f');
  await wait();
  assert(await p.evaluate(()=>!inspectGame.state.driving&&!inspectGame.auto.rider?.root.visible));
  await tap('enter','f');
  assert(await p.evaluate(()=>inspectGame.state.driving));
  await tap('enter','f');
  if(id==='duck'){
   const switched=await p.evaluate(()=>{
     const {life,auto}=inspectGame;
     life.phone.jobs.start(0);
     const active=!!life.phone.jobs.current;
     life.phone.jobs.cancel(true);
     return [active,auto.type.id];
   });
   assert.deepEqual(switched,[true,'car']);
  }
  if(id==='tea'){
    assert.equal(await p.evaluate(()=>{inspectGame.raceStart();return inspectGame.auto.type.id}),'car');
  }
  await p.evaluate(()=>inspectGame.reset());await wait();
  console.log(mobile?'Portrait':'Desktop',id,'select, horn, motion, brake, steering, dismount and remount passed');
 }
 assert.deepEqual(errors,[]);
 await p.close();
}
}finally{await b.close()}

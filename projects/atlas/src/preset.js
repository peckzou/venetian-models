// Load the local landscape and its rail centreline. Other images still open via the file picker.
async function openAutumn(){
 const photo=new Image()
 photo.src='__PICTURE__'
 await photo.decode()
 if(serial)return
 src=photo.src;fileName='woodland.jpg';width=photo.naturalWidth;height=photo.naturalHeight
 const line=[1218,1235,1257,1286,1320,1359,1401,1448,1501,1558,1627]
 features=validateDocument({width,height,features:[
  {id:'rail',label:'枫桥站 · 铁轨中心线',type:'line',points:[...line.map((y,i)=>[i*150,y]),[1529,1641]]},
  ...[['桥头风铃',355,363],['溪畔红狐',563,298],['枫桥站',813,861],['镜湖木屋',690,1270],['莲灯码头',548,1380]].map(([label,x,y],i)=>({id:'spot'+i,label,type:'point',points:[[Math.round(1.53*x),Math.round(1.53*y)]]}))
 ]},width,height)
 chosen='rail';$('art').src=src;$('empty').hidden=true;$('carrier').hidden=false
 $('size').textContent=width+' × '+height+' px';$('fit').disabled=false
 fit();refresh();message('已载入秋日森林。选中铁轨中心线后可拖动节点，导出 JSON 保存副本。')
}
openAutumn().catch(()=>message('请打开 woodland.jpg。',true))
// Drag any vertex of the selected feature, including on touch screens.
let edit=null,blockClick=false;
stage.addEventListener('pointerdown',e=>{
 blockClick=false;
 const f=features.find(f=>f.id===chosen);
 if(!f||draft.length||!e.isPrimary||e.button!==0)return;
 const [x,y]=point(e),hit=12*width/stage.getBoundingClientRect().width;
 const i=f.points.findIndex(([a,b])=>Math.hypot(a-x,b-y)<hit);
 if(i<0)return;
 edit={f,i,id:e.pointerId};blockClick=true;stage.setPointerCapture(e.pointerId);
});
stage.addEventListener('pointermove',e=>{
 if(!edit||edit.id!==e.pointerId)return;
 const {f,i}=edit;
 const points=f.points.slice();points[i]=point(e);
 try{validateGeometry(f.type,points,width,height)}catch{return}
 if(!edit.moved){remember();edit.moved=true}
 features=features.map(a=>a.id===f.id?{...f,points}:a);
 overlay();
});
stage.addEventListener('lostpointercapture',()=>{
 if(edit){edit=null;refresh()}
});
stage.addEventListener('click',e=>{if(blockClick){blockClick=false;e.stopImmediatePropagation()}},true);

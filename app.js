(() => {
"use strict";
const canvas=document.getElementById("map"),ctx=canvas.getContext("2d");
const statusEl=document.getElementById("status"),loading=document.getElementById("loading"),errorEl=document.getElementById("error");
const state={features:[],paths:[],selected:-1,scale:1,offsetX:0,offsetY:0,baseScale:1,baseX:0,baseY:0,drag:null,dpr:1};
const $=id=>document.getElementById(id);
const nameOf=p=>p.name_en||p.name||"Unnamed province";
const countryOf=p=>p.admin||p.geonunit||p.iso_a2||"Unknown country";
function resize(){const r=canvas.getBoundingClientRect();state.dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(r.width*state.dpr);canvas.height=Math.round(r.height*state.dpr);ctx.setTransform(state.dpr,0,0,state.dpr,0,0);if(state.features.length)fit();draw()}
function visitCoords(coords,fn){if(typeof coords[0]==="number"){fn(coords[0],coords[1]);return}for(const c of coords)visitCoords(c,fn)}
function buildPath(geometry){const path=new Path2D();const line=ring=>{if(!ring.length)return;path.moveTo(ring[0][0],ring[0][1]);for(let i=1;i<ring.length;i++)path.lineTo(ring[i][0],ring[i][1]);path.closePath()};const polygon=poly=>poly.forEach(line);if(geometry.type==="Polygon")polygon(geometry.coordinates);else if(geometry.type==="MultiPolygon")geometry.coordinates.forEach(polygon);return path}
function fit(){const w=canvas.clientWidth,h=canvas.clientHeight,pad=25;const sx=(w-pad*2)/360,sy=(h-pad*2)/180;state.baseScale=Math.min(sx,sy);state.baseX=(w-360*state.baseScale)/2;state.baseY=(h-180*state.baseScale)/2;state.scale=state.baseScale;state.offsetX=state.baseX;state.offsetY=state.baseY}
function transformPoint(lon,lat){return [(lon+180)*state.scale+state.offsetX,(90-lat)*state.scale+state.offsetY]}
function draw(){const w=canvas.clientWidth,h=canvas.clientHeight;ctx.clearRect(0,0,w,h);ctx.fillStyle="#101a23";ctx.fillRect(0,0,w,h);if(!state.paths.length)return;ctx.save();ctx.translate(state.offsetX+180*state.scale,state.offsetY+90*state.scale);ctx.scale(state.scale,-state.scale);ctx.lineJoin="round";ctx.lineWidth=Math.max(.35,Math.min(1.1,.65/state.scale));for(let i=0;i<state.paths.length;i++){const p=state.paths[i];ctx.fillStyle=i===state.selected?"#d0ad70":"#b9c7c7";ctx.strokeStyle=i===state.selected?"#f1d9a7":"#52636a";ctx.fill(p,"evenodd");ctx.stroke(p)}ctx.restore()}
function select(i){if(i<0||i>=state.features.length)return;state.selected=i;const p=state.features[i].properties||{};$("emptySelection").classList.add("hidden");$("provinceDetails").classList.remove("hidden");$("provinceName").textContent=nameOf(p);$("provinceCountry").textContent=countryOf(p);$("provinceId").textContent=p.adm1_code||state.features[i].id||"—";$("countryCode").textContent=p.iso_a2||"—";$("provinceType").textContent=p.type_en||p.type||"—";$("provinceCoords").textContent=(p.latitude!=null&&p.longitude!=null)?Number(p.latitude).toFixed(2)+", "+Number(p.longitude).toFixed(2):"—";draw()}
function hit(x,y){for(let i=state.paths.length-1;i>=0;i--)if(ctx.isPointInPath(state.paths[i],x,y,"evenodd"))return i;return -1}
function load(data){if(!data||!Array.isArray(data.features))throw Error("This file is not a GeoJSON FeatureCollection.");state.features=data.features.filter(f=>f.geometry&&f.properties);state.paths=state.features.map(f=>buildPath(f.geometry));$("provinceCount").textContent=state.features.length.toLocaleString();$("countryCount").textContent=new Set(state.features.map(f=>(f.properties||{}).iso_a2).filter(Boolean)).size.toLocaleString();loading.classList.add("hidden");errorEl.classList.add("hidden");statusEl.textContent=state.features.length.toLocaleString()+" provinces loaded";fit();draw()}
async function init(){
  try{
    let res=await fetch("data/provinces.geojson");
    if(!res.ok) throw Error("Local dataset missing");
    load(await res.json());
  }catch(localError){
    try{
      statusEl.textContent="Downloading world province data…";
      const url="https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.1/geojson/ne_10m_admin_1_states_provinces.geojson";
      const res=await fetch(url);
      if(!res.ok) throw Error("Remote dataset unavailable ("+res.status+")");
      load(await res.json());
    }catch(remoteError){
      loading.classList.add("hidden");
      errorEl.classList.remove("hidden");
      statusEl.textContent="Waiting for province data";
      console.error(localError,remoteError);
    }
  }
}
function zoom(factor,x=canvas.clientWidth/2,y=canvas.clientHeight/2){const old=state.scale;state.scale=Math.max(state.baseScale*.65,Math.min(state.baseScale*30,state.scale*factor));const k=state.scale/old;state.offsetX=x-(x-state.offsetX)*k;state.offsetY=y-(y-state.offsetY)*k;draw()}
canvas.addEventListener("pointerdown",e=>{canvas.setPointerCapture(e.pointerId);state.drag={x:e.clientX,y:e.clientY,ox:state.offsetX,oy:state.offsetY,moved:false};canvas.classList.add("dragging")});
canvas.addEventListener("pointermove",e=>{if(!state.drag)return;const dx=e.clientX-state.drag.x,dy=e.clientY-state.drag.y;if(Math.abs(dx)+Math.abs(dy)>3)state.drag.moved=true;state.offsetX=state.drag.ox+dx;state.offsetY=state.drag.oy+dy;draw()});
canvas.addEventListener("pointerup",e=>{if(!state.drag)return;const moved=state.drag.moved;state.drag=null;canvas.classList.remove("dragging");if(!moved){const r=canvas.getBoundingClientRect(),i=hit(e.clientX-r.left,e.clientY-r.top);if(i>=0)select(i)}});
canvas.addEventListener("wheel",e=>{e.preventDefault();const r=canvas.getBoundingClientRect();zoom(e.deltaY<0?1.15:.87,e.clientX-r.left,e.clientY-r.top)},{passive:false});
$("zoomIn").onclick=()=>zoom(1.35);$("zoomOut").onclick=()=>zoom(.74);$("fitMap").onclick=()=>{fit();draw()};$("resetView").onclick=()=>{fit();draw()};
$("fileInput").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;try{load(JSON.parse(await f.text()))}catch(err){statusEl.textContent="Could not read GeoJSON";alert(err.message)}});
let searchTimer; $("search").addEventListener("input",e=>{clearTimeout(searchTimer);searchTimer=setTimeout(()=>{const q=e.target.value.trim().toLowerCase(),box=$("searchResults");box.innerHTML="";if(q.length<2)return;const matches=[];for(let i=0;i<state.features.length&&matches.length<12;i++){const p=state.features[i].properties||{};if((nameOf(p)+" "+countryOf(p)+" "+(p.iso_a2||"")).toLowerCase().includes(q))matches.push({i,p})}for(const m of matches){const b=document.createElement("button");b.className="result";b.textContent=nameOf(m.p);const s=document.createElement("small");s.textContent=countryOf(m.p);b.appendChild(s);b.onclick=()=>{select(m.i);const p=m.p;const lon=Number(p.longitude),lat=Number(p.latitude);if(Number.isFinite(lon)&&Number.isFinite(lat)){const [x,y]=transformPoint(lon,lat);state.offsetX+=canvas.clientWidth/2-x;state.offsetY+=canvas.clientHeight/2-y;draw()}box.innerHTML=""};box.appendChild(b)}} ,180)});
new ResizeObserver(resize).observe(canvas);init();
})();
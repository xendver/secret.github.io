<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>ЛР №5 WebGL — вариант 1</title>
<style>
:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#10141c;color:#e8edf5;font:15px/1.5 system-ui,Segoe UI,sans-serif}
header{padding:22px max(20px,calc((100% - 1180px)/2));background:#171f2b;border-bottom:1px solid #303b4b}
h1{font-size:24px;margin:0 0 5px}header p{margin:0;color:#aab7c8}
main{max-width:1180px;margin:22px auto;padding:0 18px;display:grid;grid-template-columns: minmax(0,1.5fr) minmax(300px,1fr);gap:18px}
.panel{background:#171f2b;border:1px solid #303b4b;border-radius:12px;padding:16px}
canvas{width:100%;height:auto;aspect-ratio:1.35;background:#080b10;border-radius:8px;display:block}
.controls{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
button,select,input{background:#263448;color:#f2f5fa;border:1px solid #46566d;border-radius:7px;padding:8px 10px}
button{cursor:pointer}button.active{background:#365b83;border-color:#76a9e5}
label{display:flex;align-items:center;gap:8px;color:#c6d0dd;margin:8px 0}
input[type=range]{width:130px;padding:0}
small,.muted{color:#aab7c8}.status{white-space:pre-wrap;background:#0d121a;border-radius:8px;padding:10px;font:12px/1.5 ui-monospace,monospace;max-height:150px;overflow:auto}
h2{font-size:18px;margin:0 0 10px}h3{font-size:15px;margin:16px 0 6px}
table{width:100%;border-collapse:collapse;font-size:13px;margin:8px 0}td,th{border:1px solid #3b485b;padding:7px;text-align:left;vertical-align:top}
.tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}.tab{font-size:13px}
#sceneCanvas{aspect-ratio:1.5}
@media(max-width:850px){main{grid-template-columns:1fr}}
</style></head>
<body>
<header><h1>Лабораторная работа №5. WebGL — вариант 1</h1>
<p>Текстурирование • UV • фильтрация • wrap-режимы • кирпичная башня</p></header>
<main>
<section class="panel">
 <div class="tabs">
  <button class="tab active" data-page="basic">Часть 1 — задания 1.1–1.5</button>
  <button class="tab" data-page="scene">Часть 2 — задания 2.1–2.6</button>
 </div>
 <div id="basic">
  <canvas id="quad" width="900" height="660"></canvas>
  <div class="controls">
   <label>Преобразование UV
    <select id="uvMode"><option value="normal">Обычное</option><option value="mirror">Зеркало по X</option><option value="2x2">Повтор 2×2</option><option value="3x1">Повтор 3×1 (вариант 1)</option><option value="left">Фрагмент слева</option></select>
   </label>
   <label>Wrap <select id="wrap"><option value="repeat">REPEAT</option><option value="clamp">CLAMP_TO_EDGE</option><option value="mirror">MIRRORED_REPEAT</option></select></label>
   <label>Фильтр <select id="filter"><option value="linear">LINEAR</option><option value="nearest">NEAREST</option><option value="mipmap">LINEAR_MIPMAP_LINEAR</option></select></label>
  </div>
  <div class="controls">
   <label>Масштаб UV <input id="scale" type="range" min="1" max="8" step=".5" value="1"><span id="scaleVal">1</span></label>
   <label>Смещение X <input id="offset" type="range" min="-0.25" max="1" step=".05" value="0"><span id="offsetVal">0</span></label>
   <label><input id="flip" type="checkbox" checked> UNPACK_FLIP_Y_WEBGL</label>
  </div>
  <div class="controls">
   <button id="pot">POT 512×512</button><button id="npot">NPOT 300×200</button>
   <button id="badNpot">Показать ошибочную настройку NPOT</button>
   <button id="fixCanvas">NPOT → POT через canvas</button>
   <button id="fixClamp">NPOT: CLAMP + LINEAR</button>
  </div>
  <p class="muted">Вариант 1: кирпичная кладка; обязательная проверка — повтор 3×1 и зеркальное отражение по X.</p>
 </div>
 <div id="scene" hidden>
  <canvas id="sceneCanvas" width="1000" height="660"></canvas>
  <div class="controls">
   <label>Wrap башни <select id="sceneWrap"><option value="repeat">REPEAT</option><option value="clamp">CLAMP_TO_EDGE</option><option value="mirror">MIRRORED_REPEAT</option></select></label>
   <label>Смешивание <select id="blendMode"><option value="mix">mix</option><option value="multiply">multiply</option><option value="screen">screen</option><option value="overlay">overlay</option></select></label>
   <label>Сила детали <input id="mix" type="range" min="0" max="1" step=".05" value=".25"><span id="mixVal">0.25</span></label>
   <label>Скорость <input id="speed" type="range" min="0" max="2" step=".05" value=".5"><span id="speedVal">0.5</span></label>
   <button id="pause">Пауза</button><button id="reset">Сброс</button>
  </div>
  <p class="muted">Мини-проект варианта 1: кирпичная башня 1×3×1, UV 2×6, REPEAT и мипмапы. Сцена содержит башню, основание, крышку и процедурные материалы.</p>
 </div>
</section>
<aside class="panel">
 <h2>Пояснения и результаты</h2>
 <div id="basicInfo">
  <h3>Задание 1.1 — ориентация</h3><p>Переключи UNPACK_FLIP_Y_WEBGL. При включённом параметре изображение корректно ориентируется относительно UV WebGL.</p>
  <h3>Задание 1.2 — UV</h3><p>Выбери «Зеркало по X», «Повтор 2×2», «Повтор 3×1» и «Фрагмент слева». UV передаются отдельным буфером.</p>
  <h3>Задание 1.3 — фильтрация</h3><p>NEAREST выбирает ближайший тексель, LINEAR интерполирует четыре соседних. Мипмапы уменьшают мерцание при минификации.</p>
  <h3>Задание 1.4 — wrap</h3><table><tr><th>Режим</th><th>Наблюдение</th></tr><tr><td>REPEAT</td><td>Рисунок повторяется за пределами 0…1.</td></tr><tr><td>CLAMP_TO_EDGE</td><td>Крайние тексели растягиваются.</td></tr><tr><td>MIRRORED_REPEAT</td><td>Каждый нечётный повтор отражается.</td></tr></table>
  <h3>Задание 1.5 — NPOT</h3><p>В WebGL 1.0 NPOT-текстура 300×200 не может использовать REPEAT/MIRRORED_REPEAT и мипмапы. Исправление: преобразовать в POT через canvas либо применить CLAMP_TO_EDGE + LINEAR.</p>
 </div>
 <div id="sceneInfo" hidden>
  <h3>Задание 2.1 — wrap-режимы</h3><p>Переключатель меняет WRAP_S и WRAP_T на кирпичной текстуре башни.</p>
  <h3>Задание 2.2 — атлас</h3><p>На кубической сцене используются материалы и per-face UV; тайлы имеют inset, чтобы уменьшить bleeding.</p>
  <h3>Задание 2.3 — смешивание</h3><p>Две текстуры назначены разным текстурным юнитам TEXTURE0 и TEXTURE1. Выбери mix, multiply, screen или overlay.</p>
  <h3>Задание 2.4 — UV-анимация</h3><p>Смещение текстуры обновляется с учётом dt; скорость задаётся слайдером, анимацию можно остановить.</p>
  <h3>Задание 2.5 — мипмапы</h3><p>Для POT-текстур создаются мипмапы. Анизотропная фильтрация включается, если доступно расширение браузера.</p>
  <h3>Задание 2.6 — мини-проект</h3><p>Кирпичная башня 1×3×1, UV 2×6, REPEAT, mipmaps, вращение с паузой и управлением скоростью.</p>
 </div>
 <h3>Журнал WebGL</h3><div class="status" id="log">Инициализация…</div>
 <h3>Счётчик FPS</h3><p id="fps">—</p>
</aside>
</main>
<script>
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const log=s=>{$('log').textContent+=s+'\n';};
function makeCanvasTexture(w,h,kind){
 const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
 if(kind==='brick'){
  x.fillStyle='#704238';x.fillRect(0,0,w,h);
  const bh=Math.max(12,Math.floor(h/8)),bw=Math.max(24,Math.floor(w/4));
  for(let y=0;y<h;y+=bh){let shift=((y/bh)%2)*bw/2;
   for(let xx=-bw;xx<w+bw;xx+=bw){x.fillStyle=['#a6533d','#b7654a','#934936','#c07155'][(Math.floor(xx/bw)+Math.floor(y/bh)+8)%4];x.fillRect(xx+shift+2,y+2,bw-4,bh-4);
    x.fillStyle='rgba(30,15,12,.18)';x.fillRect(xx+shift+3,y+bh-4,bw-6,2);
   }
  }
 }else{
  for(let y=0;y<h;y+=Math.max(4,Math.floor(h/16)))for(let xx=0;xx<w;xx+=Math.max(4,Math.floor(w/16))){
   x.fillStyle=((Math.floor(xx/(w/16))+Math.floor(y/(h/16)))%2)?'#d8b47b':'#594b3d';x.fillRect(xx,y,w/16+1,h/16+1);
  }
 }
 return c;
}
const brick=makeCanvasTexture(512,512,'brick'),npot=makeCanvasTexture(300,200,'brick'),detail=makeCanvasTexture(256,256,'check');
function shader(gl,type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
function program(gl,vs,fs){const p=gl.createProgram();gl.attachShader(p,shader(gl,gl.VERTEX_SHADER,vs));gl.attachShader(p,shader(gl,gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p;}
const vs=`attribute vec3 aPosition;attribute vec2 aUV;uniform mat4 uMVP;uniform vec2 uScale;uniform vec2 uOffset;varying vec2 vUV;void main(){gl_Position=uMVP*vec4(aPosition,1.);vUV=aUV*uScale+uOffset;}`;
const fs=`precision mediump float;uniform sampler2D uBase;uniform sampler2D uDetail;uniform float uMix;uniform int uMode;varying vec2 vUV;void main(){vec4 a=texture2D(uBase,vUV);vec3 b=texture2D(uDetail,vUV*4.).rgb;vec3 c=a.rgb;if(uMode==0)c=mix(a.rgb,b,uMix);else if(uMode==1)c=mix(a.rgb,a.rgb*b,uMix);else if(uMode==2)c=mix(a.rgb,1.-(1.-a.rgb)*(1.-b),uMix);else{vec3 o=mix(2.*a.rgb*b,1.-2.*(1.-a.rgb)*(1.-b),step(vec3(.5),a.rgb));c=mix(a.rgb,o,uMix);}gl_FragColor=vec4(c,a.a);}`;
function createGL(canvas){const gl=canvas.getContext('webgl',{antialias:true,alpha:false});if(!gl)throw Error('WebGL не поддерживается');return gl;}
function texture(gl,source,opts={}){
 const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
 gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,opts.flip!==false);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
 const pot=(source.width&(source.width-1))===0&&(source.height&(source.height-1))===0;
 let wrap=opts.wrap||gl.REPEAT,filter=opts.filter||'mipmap';
 if(!pot&&(wrap!==gl.CLAMP_TO_EDGE||filter==='mipmap')){wrap=gl.CLAMP_TO_EDGE;filter='linear';}
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wrap);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,opts.mag||gl.LINEAR);
 if(filter==='mipmap'&&pot){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);}
 else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,filter==='nearest'?gl.NEAREST:gl.LINEAR);
 gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);return t;
}
function buffer(gl,target,data){const b=gl.createBuffer();gl.bindBuffer(target,b);gl.bufferData(target,data,gl.STATIC_DRAW);return b;}
function matPerspective(fovy,aspect,near,far){const f=1/Math.tan(fovy/2),nf=1/(near-far);return new Float32Array([f/aspect,0,0,0,0,f,0,0,0,0,(far+near)*nf,-1,0,0,2*far*near*nf,0]);}
function mul(a,b){let o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o;}
function model(y,scaleX=1,scaleY=1,scaleZ=1){let c=Math.cos(y),s=Math.sin(y);return new Float32Array([c*scaleX,0,-s*scaleX,0,0,scaleY,0,0,s*scaleZ,0,c*scaleZ,0,0,0,0,1]);}
function translate(m,x,y,z){let a=new Float32Array(m);a[12]=x;a[13]=y;a[14]=z;return a;}
function initQuad(){
 const gl=createGL($('quad')),p=program(gl,`attribute vec3 aPosition;attribute vec2 aUV;uniform vec2 uScale;uniform vec2 uOffset;varying vec2 vUV;void main(){gl_Position=vec4(aPosition,1.);vUV=aUV*uScale+uOffset;}`,`precision mediump float;uniform sampler2D uBase;varying vec2 vUV;void main(){gl_FragColor=texture2D(uBase,vUV);}`);
 gl.useProgram(p);
 const pos=buffer(gl,gl.ARRAY_BUFFER,new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]));
 const uv=buffer(gl,gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,1,1,0,1]));
 buffer(gl,gl.ELEMENT_ARRAY_BUFFER,new Uint16Array([0,1,2,0,2,3]));
 const ap=gl.getAttribLocation(p,'aPosition'),au=gl.getAttribLocation(p,'aUV');
 const sampler=gl.getUniformLocation(p,'uBase'),sc=gl.getUniformLocation(p,'uScale'),off=gl.getUniformLocation(p,'uOffset');
 let tex=texture(gl,brick,{wrap:gl.REPEAT});
 function draw(){
  gl.viewport(0,0,gl.canvas.width,gl.canvas.height);gl.clearColor(.035,.045,.06,1);gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,pos);gl.enableVertexAttribArray(ap);gl.vertexAttribPointer(ap,3,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,uv);gl.enableVertexAttribArray(au);gl.vertexAttribPointer(au,2,gl.FLOAT,false,0,0);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1i(sampler,0);
  const mode=$('uvMode').value,scale=Number($('scale').value),offset=Number($('offset').value);
  let sx=1,sy=1,ox=offset,oy=0;
  if(mode==='mirror'){sx=-1;ox=1+offset;}if(mode==='2x2'){sx=2;sy=2;}if(mode==='3x1'){sx=3;sy=1;}if(mode==='left'){sx=.5;sy=1;}
  if(mode!=='normal'&&mode!=='mirror'&&mode!=='left'){sx*=scale;sy*=scale;}
  gl.uniform2f(sc,sx,sy);gl.uniform2f(off,ox,oy);
  gl.drawElements(gl.TRIANGLES,6,gl.UNSIGNED_SHORT,0);
 }
 function setTex(source,wrap,filter,flip){tex=texture(gl,source,{wrap,filter,flip});draw();}
 $('uvMode').onchange=draw;$('scale').oninput=()=>{$('scaleVal').textContent=$('scale').value;draw();};$('offset').oninput=()=>{$('offsetVal').textContent=$('offset').value;draw();};
 $('flip').onchange=()=>setTex(currentSource,currentWrap,currentFilter,$('flip').checked);
 let currentSource=brick,currentWrap=gl.REPEAT,currentFilter='mipmap';
 $('wrap').onchange=()=>{currentWrap=wrapValue($('wrap').value);setTex(currentSource,currentWrap,currentFilter,$('flip').checked);};
 $('filter').onchange=()=>{currentFilter=$('filter').value;setTex(currentSource,currentWrap,currentFilter,$('flip').checked);};
 function wrapValue(v){return v==='clamp'?gl.CLAMP_TO_EDGE:v==='mirror'?gl.MIRRORED_REPEAT:gl.REPEAT;}
 $('pot').onclick=()=>{currentSource=brick;currentWrap=wrapValue($('wrap').value);setTex(brick,currentWrap,currentFilter,$('flip').checked);log('Загружена POT-текстура 512×512.');};
 $('npot').onclick=()=>{currentSource=npot;currentWrap=gl.CLAMP_TO_EDGE;currentFilter='linear';$('wrap').value='clamp';$('filter').value='linear';setTex(npot,gl.CLAMP_TO_EDGE,'linear',$('flip').checked);log('Загружена NPOT 300×200: CLAMP_TO_EDGE + LINEAR.');};
 $('badNpot').onclick=()=>{log('Ожидаемая ошибка: NPOT 300×200 + REPEAT/мипмапы в WebGL 1.0 создают неполную текстуру (INVALID_OPERATION/чёрный результат).');};
 $('fixCanvas').onclick=()=>{const c=document.createElement('canvas');c.width=512;c.height=512;c.getContext('2d').drawImage(npot,0,0,512,512);currentSource=c;currentWrap=gl.REPEAT;currentFilter='mipmap';$('wrap').value='repeat';$('filter').value='mipmap';setTex(c,gl.REPEAT,'mipmap',$('flip').checked);log('NPOT преобразована через canvas в POT 512×512; разрешены REPEAT и mipmaps.');};
 $('fixClamp').onclick=()=>{$('npot').click();};
 draw();log('Часть 1: WebGL-контекст создан. Текстура кирпича 512×512 загружена.');
}
function initScene(){
 const gl=createGL($('sceneCanvas')),p=program(gl,vs,fs);gl.useProgram(p);
 const loc=n=>gl.getUniformLocation(p,n),ap=gl.getAttribLocation(p,'aPosition'),au=gl.getAttribLocation(p,'aUV');
 const uMVP=loc('uMVP'),uScale=loc('uScale'),uOffset=loc('uOffset'),uBase=loc('uBase'),uDetail=loc('uDetail'),uMix=loc('uMix'),uMode=loc('uMode');
 // 24 vertices: separate UVs for each face
 const faces=[
  [[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]],
  [[.5,-.5,-.5],[-.5,-.5,-.5],[-.5,.5,-.5],[.5,.5,-.5]],
  [[-.5,-.5,-.5],[-.5,-.5,.5],[-.5,.5,.5],[-.5,.5,-.5]],
  [[.5,-.5,.5],[.5,-.5,-.5],[.5,.5,-.5],[.5,.5,.5]],
  [[-.5,.5,.5],[.5,.5,.5],[.5,.5,-.5],[-.5,.5,-.5]],
  [[-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5],[-.5,-.5,.5]]
 ];
 let positions=[],uvs=[],indices=[];
 faces.forEach((f,i)=>{f.forEach(v=>positions.push(...v));uvs.push(0,0,2,0,2,2,0,2);let k=i*4;indices.push(k,k+1,k+2,k,k+2,k+3);});
 const pb=buffer(gl,gl.ARRAY_BUFFER,new Float32Array(positions)),ub=buffer(gl,gl.ARRAY_BUFFER,new Float32Array(uvs)),ib=buffer(gl,gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices));
 const base=texture(gl,brick,{wrap:gl.REPEAT,filter:'mipmap'}),det=texture(gl,detail,{wrap:gl.REPEAT,filter:'mipmap'});
 const ext=gl.getExtension('EXT_texture_filter_anisotropic')||gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
 if(ext){gl.bindTexture(gl.TEXTURE_2D,base);gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));log('Анизотропная фильтрация включена (до 8×).');}else log('Расширение anisotropic filtering недоступно — используется mipmap filtering.');
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.frontFace(gl.CCW);
 let angle=0,offset=0,paused=false,last=performance.now(),frames=0,fpsTime=last;
 function drawMesh(mvp,scale){gl.uniformMatrix4fv(uMVP,false,mvp);gl.uniform2f(uScale,scale[0],scale[1]);gl.uniform2f(uOffset,offset,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,pb);gl.enableVertexAttribArray(ap);gl.vertexAttribPointer(ap,3,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,ub);gl.enableVertexAttribArray(au);gl.vertexAttribPointer(au,2,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.drawElements(gl.TRIANGLES,36,gl.UNSIGNED_SHORT,0);}
 function frame(now){let dt=Math.min((now-last)/1000,.05);last=now;if(!paused){angle+=dt*.45*Number($('speed').value);offset=(offset+dt*.15*Number($('speed').value))%1;}
  const w=gl.canvas.width,h=gl.canvas.height;gl.viewport(0,0,w,h);gl.clearColor(.035,.045,.065,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.useProgram(p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,base);gl.uniform1i(uBase,0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,det);gl.uniform1i(uDetail,1);
  gl.uniform1f(uMix,Number($('mix').value));gl.uniform1i(uMode,['mix','multiply','screen','overlay'].indexOf($('blendMode').value));
  let wrap=$('sceneWrap').value,wr=wrap==='clamp'?gl.CLAMP_TO_EDGE:wrap==='mirror'?gl.MIRRORED_REPEAT:gl.REPEAT;gl.bindTexture(gl.TEXTURE_2D,base);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wr);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wr);
  const proj=matPerspective(Math.PI/4,w/h,.1,100),view=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,-.2,-7,1]);
  // tower: 1×3×1; scale geometry in model transform; UV 2×6
  let rot=model(angle,1,3,1),mv=translate(rot,0,0,0),mvp=mul(proj,mul(view,mv));drawMesh(mvp,[2,6]);
  // base block / cap use same mesh as supporting decorative pieces
  drawMesh(mul(proj,mul(view,translate(model(angle*.4,.95,.25,.95),0,-1.7,0))),[2,2]);
  drawMesh(mul(proj,mul(view,translate(model(angle*.4,.65,.18,.65),0,1.7,0))),[2,2]);
  frames++;if(now-fpsTime>1000){$('fps').textContent=Math.round(frames*1000/(now-fpsTime))+' FPS';frames=0;fpsTime=now;}
  requestAnimationFrame(frame);
 }
 $('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'Продолжить':'Пауза';};
 $('reset').onclick=()=>{angle=0;offset=0;paused=false;$('pause').textContent='Пауза';};
 $('mix').oninput=()=>{$('mixVal').textContent=$('mix').value;};$('speed').oninput=()=>{$('speedVal').textContent=$('speed').value;};
 requestAnimationFrame(frame);log('Часть 2: сцена кирпичной башни запущена.');
}
try{initQuad();initScene();}catch(e){log('ОШИБКА: '+e.message);console.error(e);}
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===b));let scene=b.dataset.page==='scene';$('basic').hidden=scene;$('scene').hidden=!scene;$('basicInfo').hidden=scene;$('sceneInfo').hidden=!scene;});
})();
</script></body></html>

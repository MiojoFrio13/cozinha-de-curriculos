{
const $=i=>document.getElementById(i), esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const uid=()=>Math.random().toString(36).slice(2,9), rx=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const R=id=>RECEITAS.find(r=>r.id===id)||RECEITAS[0], F=id=>FONTES.find(f=>f[0]===id);
const CHAVE='cozinha-curriculos-v1';
let S, dl=null, sel, aba='preencher', desfaz=null, abertos=new Set(), quizN=0, quizA=0, tmr, tAviso;
const cur=()=>S.l.find(c=>c.id===S.a)||S.l[0];

/* ---------- dados ---------- */
const item=(a='',b='',p='',t='')=>({id:uid(),a,b,p,t});
function bloco(tipo,val,lang){const T=BLOCOS[tipo];return{id:uid(),tipo,nome:lang==='en'?T.en:T.n,...(T.k==='items'?{it:(val||[['','','','']]).map(v=>item(...v))}:{t:val||''})}}
function criar(rid,exemplo){const r=R(rid),v=exemplo?r.b:{};return{id:uid(),nome:exemplo?`Exemplo: ${r.n}`:`Meu currículo: ${r.n}`,rec:r.id,lang:r.lang||'pt',estilo:'classico',exemplo:!!exemplo,vaga:'',nao:[],
 c:exemplo?{...r.c}:{nome:'',titulo:'',cidade:'',tel:'',email:'',link:''},b:r.ordem.filter(t=>!exemplo||v[t]).map(t=>bloco(t,v[t],r.lang))}}
const valido=s=>s&&Array.isArray(s.l)&&s.l.length&&s.l.every(c=>c&&c.id&&c.c&&typeof c.c==='object'&&Array.isArray(c.b)&&c.b.every(b=>b&&BLOCOS[b.tipo]&&(BLOCOS[b.tipo].k==='items'?Array.isArray(b.it):true)));
function salvar(){try{localStorage.setItem(CHAVE,JSON.stringify(S))}catch{}}
function mudou(){salvar();clearTimeout(tmr);tmr=setTimeout(()=>{folha();prova();if(aba==='vaga')vaga()},180)}
function avisar(t,undo){desfaz=undo||null;const a=$('aviso');a.firstChild.textContent=t;a.lastChild.hidden=!undo;a.hidden=false;clearTimeout(tAviso);tAviso=setTimeout(()=>a.hidden=true,undo?9000:4000)}
function comDesfazer(t,f){const antes=JSON.stringify(S);f();tudo();avisar(t,()=>{S=JSON.parse(antes);tudo()})}
$('aviso').lastChild.onclick=()=>{desfaz?.();$('aviso').hidden=true};

/* ---------- potes: uma cor por bloco, em todo o site ---------- */
const COR={objetivo:'#ffe08a',resumo:'#ffe08a',experiencia:'#ffb899',formacao:'#a9d3f5',projetos:'#9edcc0',voluntariado:'#f9b8cd',pesquisa:'#cfe08f',habilidades:'#c9b8f2',idiomas:'#aebdf7',cursos:'#f2cb98',premios:'#f5cf57',interesses:'#d5dcd2',extra:'#d5dcd2'};
const cor=t=>`<i class="cor" style="--c:${COR[t]}"></i>`;
const VIDRO='M18 26h64v6c0 5 8 6 8 14v64a12 12 0 0 1-12 12H22a12 12 0 0 1-12-12V46c0-8 8-9 8-14z';
function pote(r,pre){const pes=[6,5,4,3,2.4,2,1.8,1.6],tot=r.ordem.reduce((s,_,i)=>s+pes[i],0);let y=43;
 return`<svg class="pote" viewBox="0 0 100 126" aria-hidden="true"><clipPath id="${pre+r.id}"><path d="${VIDRO}"/></clipPath><path d="${VIDRO}" fill="#fff"/><g clip-path="url(#${pre+r.id})">${r.ordem.map((t,i)=>{const p=`<path d="M8 ${y.toFixed(1)}q21-5 42 0t42 0V126H8z" fill="${COR[t]}"/>`;y+=pes[i]/tot*79;return p}).join('')}</g><path d="M19 54v46" stroke="#fff" stroke-opacity=".65" stroke-width="5" stroke-linecap="round"/><path d="${VIDRO}" fill="none" stroke="#a9c4b8" stroke-width="2.5"/><rect class="tampa" x="14" y="12" width="72" height="14" rx="4" fill="#6fae92"/></svg>`}

/* ---------- trilho de receitas ---------- */
function trilho(){
 if(!$('fila').children.length)$('fila').innerHTML=RECEITAS.map(r=>`<button class="com" data-r="${r.id}"><span>${esc(r.n)}</span>${pote(r,'p-')}</button>`).join('');
 $('fila').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.r===sel));
 const r=R(sel);$('pedido').innerHTML=`<div><p>${esc(r.para)} Até ${r.pag} ${r.pag>1?'páginas':'página'}.</p><ul class="cam">${r.ordem.map(t=>`<li>${cor(t)}${esc(BLOCOS[t].n)}</li>`).join('')}</ul></div><div class="ac"><button data-ac="exemplo">Abrir exemplo</button><button data-ac="aplicar">Usar esta ordem</button></div>`}
$('fila').onclick=e=>{const b=e.target.closest('[data-r]');if(b){sel=b.dataset.r;trilho();b.scrollIntoView({inline:'center',block:'nearest'})}};
function abrirExemplo(id){const c=criar(id,true),ja=S.l.find(x=>x.exemplo&&x.rec===id);if(ja)S.a=ja.id;else{S.l.push(c);S.a=c.id}sel=id;abertos.clear();tudo();avisar('Exemplo aberto. Troque os dados fictícios pelos seus.')}
$('pedido').onclick=e=>{const a=e.target.dataset.ac;if(a==='exemplo')abrirExemplo(sel);
 if(a==='aplicar')comDesfazer(`Blocos na ordem de “${R(sel).n}”.`,()=>{const c=cur(),r=R(sel);c.rec=sel;
  r.ordem.forEach(t=>{if(!c.b.some(b=>b.tipo===t))c.b.push(bloco(t,null,c.lang))});
  const p=t=>{const i=r.ordem.indexOf(t);return i<0?99:i};c.b.sort((x,y)=>p(x.tipo)-p(y.tipo))})};

/* ---------- barra ---------- */
function barra(){$('qual').innerHTML=S.l.map(c=>`<option value="${esc(c.id)}">${esc(c.nome)}</option>`).join('');$('qual').value=cur().id;$('estilo').value=cur().estilo}
$('qual').onchange=e=>{S.a=e.target.value;sel=cur().rec;abertos.clear();tudo()};
$('novo').onclick=()=>{const c=criar(sel,false);S.l.push(c);S.a=c.id;abertos.clear();mostrar('preencher');tudo();$('c-nome')?.focus()};
$('dup').onclick=()=>{const c=JSON.parse(JSON.stringify(cur()));c.id=uid();c.nome+=' (cópia)';c.exemplo=false;S.l.push(c);S.a=c.id;tudo();avisar('Cópia aberta. Adapte esta para outra vaga.')};
$('ren').onclick=()=>{$('fren').hidden=!$('fren').hidden;$('nren').value=cur().nome;if(!$('fren').hidden)$('nren').focus()};
$('fren').onsubmit=e=>{e.preventDefault();const n=$('nren').value.trim();if(n)cur().nome=n;$('fren').hidden=true;tudo()};
$('apg').onclick=()=>comDesfazer(`“${cur().nome}” excluído.`,()=>{const id=cur().id;S.l=S.l.filter(c=>c.id!==id);if(!S.l.length)S.l.push(criar(sel,false));S.a=S.l[0].id;sel=cur().rec});
$('menu').onclick=e=>{if(e.target.closest('button'))$('menu').open=false};
addEventListener('click',e=>{if(!$('menu').contains(e.target))$('menu').open=false});
addEventListener('keydown',e=>{if(e.key==='Escape'&&$('menu').open){$('menu').open=false;$('menu').firstElementChild.focus()}});
$('estilo').onchange=e=>{cur().estilo=e.target.value;mudou()};

/* ---------- editor ---------- */
const linhas=t=>String(t||'').split('\n').map(x=>x.replace(/^\s*[-•*]\s*/,'').trim()).filter(Boolean);
function dose(b){if(BLOCOS[b.tipo].k==='items'){const n=b.it.filter(i=>i.a||i.b||i.t).length;return n?n+(n>1?' itens':' item'):'vazio'}const n=b.t.trim();return n?(BLOCOS[b.tipo].k==='list'?linhas(n).length+' linha(s)':n.split(/\s+/).length+' palavras'):'vazio'}
function editor(){
 const c=cur(),lg=c.lang==='en'?'en':'pt-BR',campo=(k,l,x='')=>`<label>${l}<input id="c-${k}" data-c="${k}" value="${esc(c.c[k])}" ${x}></label>`;
 $('p-preencher').innerHTML=`${c.exemplo?'<p class="sm">Dados fictícios de exemplo. Edite por cima ou use “Novo em branco”.</p>':''}
 <div class="g2">${campo('nome','Nome','autocomplete="name"')}${campo('titulo','Título (vaga ou área)')}${campo('cidade','Cidade e estado')}${campo('tel','Telefone com DDD','inputmode="tel" autocomplete="tel"')}${campo('email','E-mail','inputmode="email" autocomplete="email"')}${campo('link','LinkedIn, GitHub ou Lattes')}</div>
 <label style="margin:12px 0 18px">Idioma do currículo<select id="lang"><option value="pt">Português</option><option value="en">Inglês</option></select></label>
 ${c.b.map((b,n)=>{const T=BLOCOS[b.tipo];return`<details class="bl" data-b="${esc(b.id)}" ${abertos.has(b.id)?'open':''}><summary>${cor(b.tipo)}<span>${esc(b.nome)}</span><small>${dose(b)}</small></summary><div class="corpo"><p class="sm">${esc(T.q)}</p>
 ${T.k==='items'?b.it.map((i,k)=>`<div class="it" data-i="${esc(i.id)}"><div class="g2"><label>${T.l[0]}<input id="a${esc(i.id)}" data-k="a" value="${esc(i.a)}"></label><label>${T.l[1]}<input id="b${esc(i.id)}" data-k="b" value="${esc(i.b)}"></label></div><label>Período<input id="p${esc(i.id)}" data-k="p" value="${esc(i.p)}" placeholder="03/2025 – atual"></label><label>Tópicos, um por linha<textarea id="t${esc(i.id)}" data-k="t" rows="4" lang="${lg}" spellcheck="true" placeholder="O que você fez, com quê, e o que mudou">${esc(i.t)}</textarea></label><div class="mini"><button data-ac="isobe" ${k?'':'disabled'}>Subir</button><button data-ac="idel" class="del">Remover item</button></div></div>`).join('')+'<button data-ac="iadd">Adicionar item</button>'
 :`<label>${T.k==='list'?'Um por linha':'Texto'}<textarea id="t${esc(b.id)}" data-k="t" rows="${T.k==='list'?4:3}" lang="${lg}" spellcheck="true">${esc(b.t)}</textarea></label>`}
 <label>Título na folha<input id="n${esc(b.id)}" data-k="nome" value="${esc(b.nome)}"></label>
 <div class="mini"><button data-ac="sobe" ${n?'':'disabled'}>Subir bloco</button><button data-ac="desce" ${n<c.b.length-1?'':'disabled'}>Descer bloco</button><button data-ac="del" class="del">Tirar bloco</button></div></div></details>`}).join('')}
 <div class="desp"><h3>Despensa</h3><p class="sm" style="margin:4px 0 0">Blocos que não estão na folha. Pegue só o que ajuda nesta vaga.</p><div>${Object.entries(BLOCOS).filter(([t])=>!c.b.some(b=>b.tipo===t)).map(([t,T])=>`<button data-add="${t}">Adicionar ${esc(T.n.toLowerCase())}<span>${esc(T.q)}</span></button>`).join('')||'<p>Todos os blocos já estão na folha.</p>'}</div></div>`;
 $('lang').value=c.lang;
 $('p-preencher').querySelectorAll('details').forEach(d=>d.ontoggle=()=>d.open?abertos.add(d.dataset.b):abertos.delete(d.dataset.b))}
const acha=e=>{const c=cur(),b=c.b.find(x=>x.id===e.closest('[data-b]')?.dataset.b);return[c,b,b?.it?.find(x=>x.id===e.closest('[data-i]')?.dataset.i)]};
$('p-preencher').oninput=e=>{const t=e.target;if(t.dataset.c)cur().c[t.dataset.c]=t.value;else if(t.dataset.k){const[,b,i]=acha(t);(t.dataset.k==='nome'?b:i||b)[t.dataset.k]=t.value;const s=t.closest('details').querySelector('summary');s.lastChild.textContent=dose(b);s.querySelector('span').textContent=b.nome}else return;mudou()};
$('p-preencher').onchange=e=>{if(e.target.id!=='lang')return;const c=cur(),en=e.target.value==='en';c.lang=e.target.value;c.b.forEach(b=>{const T=BLOCOS[b.tipo];if(b.nome===(en?T.n:T.en))b.nome=en?T.en:T.n});tudo()};
$('p-preencher').onclick=e=>{const t=e.target.closest('button');if(!t)return;const c=cur();
 if(t.dataset.add){const b=bloco(t.dataset.add,null,c.lang);c.b.push(b);abertos.add(b.id);tudo();$((b.it?'a'+b.it[0].id:'t'+b.id))?.focus();return}
 const a=t.dataset.ac,[,b,i]=acha(t);if(!a)return;const n=c.b.indexOf(b),troca=(l,x,y)=>{[l[x],l[y]]=[l[y],l[x]]};
 if(a==='sobe')troca(c.b,n,n-1);if(a==='desce')troca(c.b,n,n+1);if(a==='iadd')b.it.push(item());if(a==='isobe'){const k=b.it.indexOf(i);troca(b.it,k,k-1)}
 if(a==='del')return comDesfazer(`“${b.nome}” saiu da folha.`,()=>c.b.splice(n,1));
 if(a==='idel')return comDesfazer('Item removido.',()=>{b.it=b.it.filter(x=>x!==i)});
 tudo();if(a==='iadd')$('a'+b.it.at(-1).id).focus();else document.querySelector(`[data-b="${b.id}"] [data-ac="${a}"]:not(:disabled)`)?.focus()};

/* ---------- folha: o mesmo cálculo desenha a prévia e o PDF ---------- */
const ESTILOS={classico:{f:'helvetica',b:10.5,m:52,cor:'#111111'},azul:{f:'helvetica',b:10.5,m:52,cor:'#1d4ea8'},serifa:{f:'times',b:11.5,m:54,cor:'#111111'},compacto:{f:'helvetica',b:10,m:42,cor:'#111111'}};
const W=595.28,H=841.89;let med;
const limpa=s=>String(s||'').replace(/\t/g,' ').replace(/[\u2010\u2011\u2212]/g,'-').replace(/\u00a0/g,' ');
const foraPDF=s=>[...new Set(limpa(s).match(/[^\n\r\x20-\x7e\u00a1-\u00ff\u0152\u0153\u0160\u0161\u0178\u017d\u017e\u0192\u02c6\u02dc\u2013\u2014\u2018-\u201e\u2020-\u2022\u2026\u2030\u2039\u203a\u20ac\u2122]/gu)||[])];
const listaLinhas=b=>{const l=linhas(b.t);if(b.tipo!=='habilidades'&&b.tipo!=='idiomas')return l.map(t=>({t,bul:1}));const g=l.filter(x=>x.includes(':')),s=l.filter(x=>!x.includes(':'));return[...g,...(s.length?[s.join(', ')]:[])].map(t=>({t}))};
const cheio=b=>BLOCOS[b.tipo].k==='items'?b.it.some(i=>i.a||i.b||i.t):b.t.trim();
const contato=c=>[c.cidade,c.tel,c.email,c.link].map(x=>(x||'').trim()).filter(Boolean);
function calcula(c){
 med??=new jspdf.jsPDF({unit:'pt',format:'a4'});const E=ESTILOS[c.estilo]||ESTILOS.classico,L=E.b*1.36,pg=[[]],mc=[];let y=E.m;const larg=W-2*E.m;
 const fonte=(sz,st)=>{med.setFont(E.f,st);med.setFontSize(sz)},larTxt=t=>med.getTextWidth(t);
 const cabe=h=>{if(y+h>H-E.m){pg.push([]);y=E.m}};
 const poe=(t,x,sz,st='normal',cor='#111111')=>{fonte(sz,st);pg.at(-1).push({t,x,y,sz,st,cor,w:larTxt(t)})};
 const par=(t,o={})=>{const sz=o.sz||E.b,st=o.st||'normal',x=o.x||0,h=sz*1.36;fonte(sz,st);med.splitTextToSize(limpa(t),larg-x).forEach((l,n)=>{cabe(h);y+=h;if(o.bul&&!n)poe('•',E.m+x-10,sz);poe(l,E.m+x,sz,st,o.cor)})};
 y-=4;par(c.c.nome||'Seu nome',{sz:21,st:'bold',cor:E.cor});if(c.c.titulo)par(c.c.titulo,{sz:E.b+1.5,cor:'#333333'});
 const ct=contato(c.c);if(ct.length)par(ct.join('  |  '),{sz:E.b-.5,cor:'#333333'});
 c.b.filter(cheio).forEach(b=>{cabe(E.b*5.6);y+=E.b*.95;const p0=pg.length-1,y0=y+4;par(b.nome,{sz:E.b+1.8,st:'bold',cor:E.cor});y+=4;pg.at(-1).push({r:1,y,x:E.m,w:larg,cor:E.cor});y+=1;
  const T=BLOCOS[b.tipo];
  if(T.k==='text')linhas(b.t).forEach(t=>par(t));
  else if(T.k==='list')listaLinhas(b).forEach(o=>par(o.t,o.bul?{x:12,bul:1}:{}));
  else b.it.filter(i=>i.a||i.b||i.t).forEach((i,n)=>{if(n)y+=5;const top=linhas(i.t);cabe(L*(1+(i.b?1:0)+(top.length?1:0)));
   const p=limpa(i.p);fonte(E.b,'normal');const lp=p?larTxt(p)+14:0;fonte(E.b,'bold');const ls=i.a||i.b||p?med.splitTextToSize(limpa(i.a||i.b||' '),larg-lp):[];
   ls.forEach((l,k)=>{cabe(L);y+=L;poe(l,E.m,E.b,'bold');if(!k&&p){fonte(E.b,'normal');poe(p,W-E.m-larTxt(p),E.b,'normal','#333333')}});
   if(i.a&&i.b)par(i.b,{cor:'#333333'});top.forEach(t=>par(t,{x:12,bul:1}))});
  for(let p=p0;p<pg.length;p++){const a=p===p0?y0:E.m;mc.push({p,y:a,h:(p===pg.length-1?y+4:H-E.m)-a,t:b.tipo})}});
 return{pg,E,mc}}
let ultima={pg:[[]],mc:[]};
function folha(){
 if(!window.jspdf){$('pags').innerHTML='<p>A biblioteca de PDF não carregou, então a prévia não aparece. Verifique a internet e recarregue. O DOCX e o texto continuam funcionando.</p>';$('bpdf').disabled=true;return}
 ultima=calcula(cur());const fam=ultima.E.f==='times'?"'Times New Roman',Times,'Liberation Serif',serif":"Helvetica,Arial,'Liberation Sans',sans-serif";
 $('pags').innerHTML=ultima.pg.map((p,n)=>`<svg viewBox="0 0 595.28 841.89" role="img" aria-label="Página ${n+1} do currículo" font-family="${fam}">${ultima.mc.filter(m=>m.p===n).map(m=>`<rect x="24" y="${m.y}" width="7" height="${m.h}" rx="3.5" fill="${COR[m.t]}"/>`).join('')}${p.map(o=>o.r?`<path d="M${o.x} ${o.y}h${o.w}" stroke="${o.cor}" stroke-width=".7"/>`:`<text x="${o.x.toFixed(2)}" y="${o.y.toFixed(2)}" font-size="${o.sz}" font-weight="${o.st==='bold'?700:400}" fill="${o.cor}" ${o.w>8?`textLength="${o.w.toFixed(2)}" lengthAdjust="spacingAndGlyphs"`:''}>${esc(o.t)}</text>`).join('')}</svg>`).join('');
 const n=ultima.pg.length;$('npag').textContent=n+(n>1?' páginas':' página')}

/* ---------- arquivos ---------- */
const arq=()=>(cur().c.nome||'Curriculo').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\w -]/g,'').replace(/\s+/g,'-')+'-'+(cur().c.titulo?norm(cur().c.titulo).replace(/[^\w ]/g,'').trim().replace(/\s+/g,'-'):'curriculo');
async function baixar(nome,blob){
 if(dl){try{await dl.save({filename:nome,data:blob});avisar('Arquivo pronto.')}catch{avisar('O arquivo não foi salvo.')}return}
 if(window.claude?.use){avisar('Este visualizador não liberou downloads. Use “Copiar texto” ou abra a página fora do Claude.');return}
 const a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download=nome;a.click();setTimeout(()=>URL.revokeObjectURL(u),4000);avisar('Arquivo baixado.')}
function pdf(){const c=cur(),{pg,E}=calcula(c),d=new jspdf.jsPDF({unit:'pt',format:'a4',compress:true});d.setProperties({title:c.c.nome||'Currículo',author:c.c.nome||''});d.setLanguage(c.lang==='en'?'en-US':'pt-BR');
 pg.forEach((p,n)=>{if(n)d.addPage();p.forEach(o=>{if(o.r){d.setDrawColor(o.cor);d.setLineWidth(.7);d.line(o.x,o.y,o.x+o.w,o.y)}else{d.setFont(E.f,o.st);d.setFontSize(o.sz);d.setTextColor(o.cor);d.text(o.t,o.x,o.y)}})});return d.output('blob')}
function texto(){const c=cur();return[c.c.nome,c.c.titulo,contato(c.c).join(' | '),...c.b.filter(cheio).map(b=>`\n${b.nome}\n`+(BLOCOS[b.tipo].k==='text'?b.t.trim():BLOCOS[b.tipo].k==='list'?listaLinhas(b).map(o=>(o.bul?'- ':'')+o.t).join('\n'):b.it.filter(i=>i.a||i.b||i.t).map(i=>[[i.a,i.b,i.p].filter(Boolean).join(', '),...linhas(i.t).map(t=>'- '+t)].join('\n')).join('\n\n')))].filter(Boolean).join('\n')}
// ZIP sem compressão: o DOCX é um ZIP de arquivos XML.
function zip(fs){const te=new TextEncoder(),tab=[...Array(256)].map((_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0}),crc=b=>{let c=~0;for(const x of b)c=tab[(c^x)&255]^(c>>>8);return~c>>>0};
 const out=[],cen=[];let off=0;const u=(...v)=>{const a=[];v.forEach(([n,s])=>{for(let i=0;i<s;i++)a.push(Math.floor(n/256**i)&255)});return new Uint8Array(a)};
 for(const[n,t]of Object.entries(fs)){const nm=te.encode(n),d=te.encode(t),h=[[20,2],[0x800,2],[0,2],[0,2],[0x5c21,2],[crc(d),4],[d.length,4],[d.length,4],[nm.length,2],[0,2]];
  out.push(u([0x04034b50,4],...h),nm,d);cen.push(u([0x02014b50,4],[20,2],...h,[0,2],[0,2],[0,2],[0,4],[off,4]),nm);off+=30+nm.length+d.length}
 const cs=cen.reduce((s,x)=>s+x.length,0),q=Object.keys(fs).length;return new Blob([...out,...cen,u([0x06054b50,4],[0,2],[0,2],[q,2],[q,2],[cs,4],[off,4],[0,2])],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})}
function docx(){const c=cur(),E=ESTILOS[c.estilo]||ESTILOS.classico,x=s=>esc(limpa(s).replace(/[\x00-\x08\x0b-\x1f]/g,'')),cor=E.cor.slice(1),ff=E.f==='times'?'Times New Roman':'Arial',sz=Math.round(E.b*2),mg=Math.round(E.m*20),tab=11906-2*mg,lg=c.lang==='en'?'en-US':'pt-BR';
 const run=(t,b)=>`<w:r>${b?'<w:rPr><w:b/></w:rPr>':''}<w:t xml:space="preserve">${x(t)}</w:t></w:r>`,p=(st,r,ex='')=>`<w:p><w:pPr><w:pStyle w:val="${st}"/>${ex}</w:pPr>${r}</w:p>`;
 let b=p('Title',run(c.c.nome||'Seu nome'));if(c.c.titulo)b+=p('Subtitle',run(c.c.titulo));if(contato(c.c).length)b+=p('Normal',run(contato(c.c).join('  |  ')));
 c.b.filter(cheio).forEach(k=>{b+=p('Heading1',run(k.nome));const T=BLOCOS[k.tipo];if(T.k==='text')linhas(k.t).forEach(t=>b+=p('Normal',run(t)));else if(T.k==='list')listaLinhas(k).forEach(o=>b+=p(o.bul?'ListBullet':'Normal',run(o.t)));
  else k.it.filter(i=>i.a||i.b||i.t).forEach(i=>{if(i.a||i.b||i.p)b+=p('Heading2',run(i.a||i.b,1)+(i.p?`<w:r><w:rPr><w:b w:val="0"/></w:rPr><w:tab/><w:t>${x(i.p)}</w:t></w:r>`:''));if(i.a&&i.b)b+=p('Normal',run(i.b),linhas(i.t).length?'<w:keepNext/>':'');linhas(i.t).forEach(t=>b+=p('ListBullet',run(t)))})});
 const ns='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"',X='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',st=(id,nm,pp,rp,base='Normal')=>`<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${nm}"/><w:basedOn w:val="${base}"/><w:qFormat/><w:pPr>${pp}</w:pPr><w:rPr>${rp}</w:rPr></w:style>`,ct='application/vnd.openxmlformats-officedocument.wordprocessingml.',rl='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
 return zip({'[Content_Types].xml':`${X}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="${ct}document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${ct}styles+xml"/><Override PartName="/word/numbering.xml" ContentType="${ct}numbering+xml"/></Types>`,
 '_rels/.rels':`${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${rl}/officeDocument" Target="word/document.xml"/></Relationships>`,
 'word/_rels/document.xml.rels':`${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${rl}/styles" Target="styles.xml"/><Relationship Id="rId2" Type="${rl}/numbering" Target="numbering.xml"/></Relationships>`,
 'word/document.xml':`${X}<w:document ${ns}><w:body>${b}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="${mg}" w:right="${mg}" w:bottom="${mg}" w:left="${mg}" w:header="500" w:footer="500" w:gutter="0"/></w:sectPr></w:body></w:document>`,
 'word/styles.xml':`${X}<w:styles ${ns}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="${ff}" w:hAnsi="${ff}" w:cs="${ff}" w:eastAsia="${ff}"/><w:sz w:val="${sz}"/><w:lang w:val="${lg}"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>${st('Title','Title','',`<w:b/><w:color w:val="${cor}"/><w:sz w:val="42"/>`)}${st('Subtitle','Subtitle','<w:spacing w:after="20"/>',`<w:color w:val="333333"/><w:sz w:val="${sz+3}"/>`)}${st('Heading1','heading 1',`<w:keepNext/><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="2" w:color="${cor}"/></w:pBdr><w:spacing w:before="190" w:after="50"/><w:outlineLvl w:val="0"/>`,`<w:b/><w:color w:val="${cor}"/><w:sz w:val="${sz+4}"/>`)}${st('Heading2','heading 2',`<w:keepNext/><w:tabs><w:tab w:val="right" w:pos="${tab}"/></w:tabs><w:spacing w:before="70"/><w:outlineLvl w:val="1"/>`,'<w:b/>')}${st('ListBullet','List Bullet','<w:numPr><w:numId w:val="1"/></w:numPr>','')}</w:styles>`,
 'word/numbering.xml':`${X}<w:numbering ${ns}><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="singleLevel"/><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="260" w:hanging="220"/></w:pPr></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>`})}
$('bpdf').onclick=()=>baixar(arq()+'.pdf',pdf());$('bdoc').onclick=()=>baixar(arq()+'.docx',docx());
$('btxt').onclick=async()=>{try{await navigator.clipboard.writeText(texto());avisar('Texto copiado. Cole nos campos do cadastro da vaga.')}catch{avisar('O navegador não deixou copiar. Baixe o DOCX e copie de lá.')}};
$('bexp').onclick=()=>baixar('cozinha-de-curriculos-copia.json',new Blob([JSON.stringify(S,null,1)],{type:'application/json'}));
$('bimp').onclick=()=>$('fimp').click();
$('fimp').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const n=JSON.parse(await f.text());if(!valido(n))throw 0;comDesfazer(`${n.l.length} currículo(s) trazido(s) da cópia.`,()=>{const ids=new Set(S.l.map(c=>c.id));n.l.forEach(c=>{if(ids.has(c.id))c.id=uid();c.nao||=[];c.vaga||='';S.l.push(c)});S.a=n.l[0].id;sel=cur().rec})}catch{avisar('Esse arquivo não é uma cópia feita por esta página.')}};

/* ---------- prova ---------- */
const topicos=c=>c.b.filter(b=>b.it).flatMap(b=>b.it.flatMap(i=>linhas(i.t).map(t=>({t,b,i}))));
const habs=c=>c.b.filter(b=>b.tipo==='habilidades').flatMap(b=>linhas(b.t).flatMap(l=>l.replace(/^[^:]*:/,'').split(/[,;]/)).map(x=>x.trim()).filter(Boolean));
const EFEITO=/\d|reduz|aument|melhor|evit|elimin|econom|dobr|cresc|resultand|permiti|passou|venc|aprovad|reduc|increas|improv|saved|cutting|enabl/;
const tem=(t,x)=>new RegExp('(^|[^a-z0-9])'+rx(norm(x))+'($|[^a-z0-9])').test(t);
function analisa(c){
 const A=[],add=(n,m,d,b,f)=>A.push({n,m,d,b,f}),r=R(c.rec),tp=topicos(c),tudoT=[c.c.titulo,...c.b.flatMap(b=>b.it?b.it.flatMap(i=>[i.a,i.b,i.t]):[b.t])].join('\n'),N=norm(tudoT);
 const falta=[['nome','nome'],['tel','telefone'],['email','e-mail']].filter(([k])=>!c.c[k]?.trim()).map(x=>x[1]);
 if(falta.length)add('c','Falta '+falta.join(', '),'Sem contato completo, ninguém consegue chamar você.',null,'pucrio');
 else if(!/^\S+@\S+\.\S{2,}$/.test(c.c.email.trim()))add('c','E-mail parece incompleto',c.c.email,null,'pucrio');
 if(/\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/.test(tudoT)||/\b(cpf|rg|estado civil|casad[oa]|solteir[oa]|data de nascimento)\b/.test(N))add('c','Tire documento ou dado pessoal','CPF, RG, estado civil e nascimento só entram se a vaga pedir.',null,'gupyc');
 CLICHES.forEach(([re,n])=>{const m=N.match(new RegExp('\\b(?:'+re+')\\b'));if(m){const b=c.b.find(b=>norm(b.it?b.it.map(i=>i.a+i.b+'\n'+i.t).join('\n'):b.t).includes(m[0]));add('c',`Enchimento: “${n}”`,'Troque a qualidade por um fato que a mostre, ou corte.',b,'rh10')}});
 const resp=tp.filter(o=>/^(responsavel (por|pel[oa]s?)|encarregad|atividades? (como|de)|trabalhei com|responsible for|in charge of)/.test(norm(o.t)));
 if(resp.length)add('a','Comece pelo que você fez',`“${resp[0].t}” descreve o cargo. Use um verbo de ação, como criei, organizei ou reduzi.`,resp[0].b,'ufpr');
 const secos=c.b.filter(b=>b.it&&b.tipo!=='formacao'&&b.tipo!=='pesquisa').flatMap(b=>b.it.filter(i=>linhas(i.t).length&&!linhas(i.t).some(t=>EFEITO.test(norm(t)))).map(i=>({b,i})));
 secos.forEach(o=>add('a',`Sem prova visível: ${o.i.a||o.i.b||'item sem nome'}`,'Nenhum tópico traz número, escala ou efeito. O que mudou por sua causa?',o.b,'pucrio'));
 c.b.filter(b=>b.tipo==='experiencia').flatMap(b=>b.it.filter(i=>(i.a||i.b)&&!linhas(i.t).length).map(i=>({b,i}))).forEach(o=>add('a',`Cargo sem tópicos: ${o.i.a||o.i.b}`,'Conte uma ou duas coisas que você fez ali.',o.b,'askm'));
 c.b.filter(b=>b.it).flatMap(b=>b.it.filter(i=>(i.a||i.b)&&!i.p.trim()).map(i=>({b,i}))).forEach(o=>add('a',`Falta o período: ${o.i.a||o.i.b}`,'Use mês e ano, ou só o ano.',o.b,'gupyb'));
 const longo=tp.find(o=>o.t.length>210);if(longo)add('a','Tópico comprido demais',`“${longo.t.slice(0,70)}…” passa de duas linhas. Divida ou corte.`,longo.b,'~askm');
 c.b.filter(b=>b.it).forEach(b=>b.it.forEach(i=>{if(linhas(i.t).length>6)add('a',`Muitos tópicos: ${i.a||i.b}`,'Fique com os que mais conversam com esta vaga.',b,'~askm')}));
 const ev=norm(c.b.filter(b=>b.it||b.tipo==='cursos').map(b=>b.it?b.it.map(i=>i.a+' '+i.b+' '+i.t).join('\n'):b.t).join('\n')),sem=habs(c).filter(h=>!norm(h).split(/\s+/).filter(w=>w.length>2||norm(h).length<4).some(w=>ev.includes(w.length>6?w.slice(0,-2):w)));
 if(sem.length)add('a','Habilidade sem prova: '+sem.slice(0,5).join(', '),'Ela não aparece em nenhum cargo, projeto ou curso. Mostre onde usou, ou avalie se precisa estar aqui.',c.b.find(b=>b.tipo==='habilidades'),'nace');
 if(habs(c).length>15)add('a',`${habs(c).length} habilidades é muita coisa`,'As que importam para a vaga somem no meio. Fora do cadastro da Gupy, corte.',c.b.find(b=>b.tipo==='habilidades'),'~askm');
  const nom=tp.filter(o=>!['formacao','pesquisa'].includes(o.b.tipo)&&/^[a-z]+(mento|cao|agem|encia|estao) (de|do|da|dos|das|em|no|na) /.test(norm(o.t)));if(nom.length)add('a','Tópico sem verbo',`“${nom[0].t.slice(0,60)}…” nomeia uma área. Diga o que você fez: planejei, criei, conduzi.`,nom[0].b,'ufpr');
 const gig=tp.find(o=>(o.t.match(/\d[\d.,]*(?= ?%)/g)||[]).some(n=>+n.replace(/[.,](?=\d{3})/g,'').replace(',','.')>=1000));if(gig)add('a','Porcentagem gigante','Acima de 1.000%, parece base minúscula. Escreva de quanto para quanto.',gig.b,'~forum2');
 const pct=tp.reduce((n,o)=>n+(o.t.match(/\d ?%/g)||[]).length,0);if(pct>10)add('a',`${pct} porcentagens na folha`,'Quando tudo é número, nenhum se destaca. Fique com os que mudaram algo.',null,'~forum2');
 const bas=c.b.filter(b=>b.tipo==='habilidades').flatMap(b=>norm(b.t).match(/\b(basico|basic|iniciante|beginner)\b/g)||[]).length;if(bas>2)add('a',`${bas} habilidades em nível básico`,'Deixe só as que a vaga pede. As outras enfraquecem o que você domina.',c.b.find(b=>b.tipo==='habilidades'),'~pucrio');
 const ter=c.b.find(b=>/referencias?\b|references/.test(norm(b.nome))||/\(?\d{2}\)? ?9?\d{4}[- ]\d{4}\b/.test(b.it?b.it.map(i=>i.a+' '+i.b+' '+i.t).join('\n'):b.t));if(ter)add('c','Contato de outra pessoa','Referências ficam fora da folha. Envie só quando pedirem e com autorização.',ter,'pucrio');
 const abs=tp.find(o=>/erro zero|zero erros?|100 ?%|integridade total|sem nenhum erro|zero errors?/.test(norm(o.t)));if(abs)add('a','Promessa absoluta',`“${abs.t.slice(0,80)}” pede a pergunta “como você mediu?”. Conte o método e o período.`,abs.b,'~pucsp');
 if(c.lang==='pt'){const v=tp.map(o=>norm(o.t).split(/\s/)[0]),el=v.find(x=>/(ou|eu|iu)$/.test(x)),eu=v.find(x=>/(ei|[^e]i)$/.test(x))||(norm(c.b.find(b=>b.tipo==='resumo')?.t).match(/\b(possuo|tenho|atuo|busco|sou)\b/)||[])[0];if(el&&eu)add('a','Mistura de pessoa',`“${el}” fala de você em terceira pessoa; “${eu}”, em primeira. Escolha uma e siga até o fim.`,null,'~ufpr')}
 const par={};tp.forEach((o,k)=>{const w=norm(o.t).match(/[a-z]{5,}/g)||[];w.slice(1).forEach((x,j)=>(par[w[j]+' … '+x]??=new Set).add(k))});const rep=Object.entries(par).find(([,s])=>s.size>1);if(rep)add('a','Expressão repetida',`“${rep[0]}” aparece em ${rep[1].size} tópicos. Troque uma delas por um fato novo.`,tp[[...rep[1]][1]].b,'~askm');
 const res=c.b.find(b=>b.tipo==='resumo');if(res&&res.t.split(/\s+/).length>65)add('a','Resumo comprido','Duas ou três frases bastam.',res,'~askm');
 if(ultima.pg.length>r.pag)add('c',`${ultima.pg.length} páginas; a receita pede até ${r.pag}`,'Corte o que menos ajuda nesta vaga antes de diminuir a letra.',null,'pucrio');
 const est=foraPDF(tudoT+Object.values(c.c).join(''));if(est.length)add('c','O PDF não desenha: '+est.slice(0,6).join(' '),'Troque esses caracteres ou baixe em DOCX.',null,'green');
 return{A,tp}}
function prova(){const c=cur(),{A,tp}=analisa(c),com=tp.filter(o=>EFEITO.test(norm(o.t))).length;$('nprova').textContent=A.length;
 $('p-prova').innerHTML=`<h3>${A.length?`${A.length} ${A.length>1?'pontos':'ponto'} para olhar`:'Nada a apontar por aqui'}</h3><p>${tp.length?`${com} de ${tp.length} tópicos têm número ou efeito. `:''}São regras simples, não uma nota. Elas não entendem contexto nem conferem português.</p>`+A.map(a=>`<div class="av ${a.n}"><b>${esc(a.m)}</b><p>${esc(a.d)}</p><div class="mini">${a.b?`<button data-ir="${esc(a.b.id)}">Ir para ${esc(a.b.nome)}</button>`:''}<a class="sm" style="padding:10px 0" href="${F(a.f.replace('~',''))[5]}" target="_blank" rel="noopener">${a.f[0]==='~'?'Critério da Cozinha, inspirado em':'Fonte:'} ${esc(F(a.f.replace('~',''))[4])}</a></div></div>`).join('')+`<div class="av"><b>O que só você confere</b><p>Leia em voz alta, peça uma revisão e fale dois minutos sobre cada linha. ${esc(F('rhment')[2])}</p></div>`}
$('p-prova').onclick=e=>{const id=e.target.dataset.ir;if(!id)return;abertos.add(id);mostrar('preencher');editor();const d=document.querySelector(`[data-b="${id}"]`);d.scrollIntoView({block:'center'});d.querySelector('textarea,input')?.focus({preventScroll:true})};

/* ---------- vaga ---------- */
const PARE=new Set('para como mais pela pelo pelas pelos com uma uns das dos que não nao ser ter são sao sua seu suas seus nossa nosso você voce vaga empresa trabalho área area conhecimento conhecimentos experiência experiencia experiencias requisitos diferenciais responsabilidades atividades beneficios benefícios auxílio auxilio vale equipe equipes profissional pessoas nossos nossas sobre entre além alem também tambem estar deve será sera cada todos todas onde quando muito forma através atraves este esta esse essa desejável desejavel necessário necessario obrigatório superior ensino completo cursando disponibilidade horário horario segunda sexta mercado buscamos oferecemos trabalhar atuar realizar junto dentro habilidade habilidades capacidade local contratação refeição alimentação saúde plano odontológico with your will have this that from their work team experience skills about our you and the for are other'.split(' ').map(norm));
function termos(t){const N=norm(t),ach=TERMOS.filter(x=>tem(N,x)),fin=ach.filter(x=>!ach.some(y=>y!==x&&tem(norm(y),x))),q={},orig={};
 (t.match(/[\p{L}][\p{L}\d+#-]{4,}/gu)||[]).forEach(w=>{const n=norm(w);if(PARE.has(n))return;q[n]=(q[n]||0)+1;orig[n]??=w.toLowerCase()});
 const rep=Object.keys(q).filter(w=>q[w]>1&&!fin.some(f=>norm(f).includes(w)||w.includes(norm(f)))).sort((a,b)=>q[b]-q[a]).slice(0,8).map(w=>orig[w]);return[...fin,...rep].slice(0,26)}
// Mantém a grafia do anúncio (SQL, Power BI).
function comoNaVaga(v,t){const n=v.normalize('NFC'),i=n.toLowerCase().indexOf(t.toLowerCase());const x=i<0?t:n.slice(i,i+t.length);return x[0].toUpperCase()+x.slice(1)}
function vaga(){const c=cur();if(document.activeElement!==$('vaga'))$('vaga').value=c.vaga;const o=$('cmp');if(c.vaga.trim().length<40){o.innerHTML='<p class="sm">A comparação aparece aqui depois que você colar o anúncio.</p>';return}
 const N=norm(texto()),tt=termos(c.vaga),ok=tt.filter(x=>tem(N,x)),fa=tt.filter(x=>!tem(N,x)&&!c.nao.includes(x)),nt=tt.filter(x=>!tem(N,x)&&c.nao.includes(x));
 const el=c.vaga.split(/\n|(?<=[.;])\s+/).map(x=>x.trim()).filter(x=>x.length>6&&/obrigator|imprescind|necessari[oa]|cnh|disponibilidade|cursando|superior completo|ensino medio|formacao em|fluente|avancado|required|must have|degree/.test(norm(x))).slice(0,8);
 o.innerHTML=(el.length?`<h3>Confira primeiro: podem ser eliminatórias</h3><ul>${el.map(x=>`<li>${esc(x.slice(0,180))}</li>`).join('')}</ul>`:'')+
 `<h3>Já está no currículo</h3><div class="chips">${ok.map(x=>`<span class="ok">${esc(x)}</span>`).join('')||'<p class="sm">Nenhum termo em comum ainda.</p>'}</div><h3>Está na vaga e falta na folha</h3><p class="sm" style="margin-top:4px">Só adicione o que você sabe fazer. Depois mostre a prova num tópico.</p>${fa.map(x=>`<div class="falta"><b>${esc(x)}</b><div class="mini"><button data-tenho="${esc(x)}">Eu tenho</button><button data-nao="${esc(x)}">Não tenho</button></div></div>`).join('')||'<p>Nada pendente.</p>'}`+(nt.length?`<p class="sm" style="margin-top:14px">Você marcou que não tem: ${nt.map(esc).join(', ')}. <button data-limpa="1" style="font-size:14px">Rever</button></p>`:'')}
$('vaga').oninput=e=>{cur().vaga=e.target.value;cur().nao=[];mudou()};
$('cmp').onclick=e=>{const d=e.target.dataset,c=cur();if(d.nao)c.nao.push(d.nao);else if(d.limpa)c.nao=[];else if(d.tenho){let b=c.b.find(b=>b.tipo==='habilidades');if(!b)c.b.push(b=bloco('habilidades',null,c.lang));b.t=(b.t.trim()?b.t.trimEnd()+'\n':'')+comoNaVaga(c.vaga,d.tenho);avisar('Entrou em Habilidades. Agora mostre onde você usou.')}else return;tudo()};

/* ---------- painéis e seções ---------- */
function mostrar(a){aba=a;$('bancada').dataset.aba=a;document.querySelectorAll('.abas button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.aba===a));['preencher','vaga','prova'].forEach(p=>$('p-'+p).hidden=p!==a);if(a==='vaga')vaga()}
document.querySelector('.abas').onclick=e=>{const b=e.target.closest('button');if(b)mostrar(b.dataset.aba)};
function tudo(){salvar();trilho();barra();editor();folha();prova();vaga();destinos()}
function rota(){const h=location.hash.slice(1),rec=h.startsWith('receita-'),v=rec?'receitas':['receitas','tecnicas','fontes'].includes(h)?h:'cozinha';['cozinha','receitas','tecnicas','fontes'].forEach(x=>$('v-'+x).hidden=x!==v);document.querySelectorAll('.topo a').forEach(a=>a.getAttribute('href')==='#'+v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));if(rec)$(h)?.scrollIntoView();else scrollTo(0,0)}
addEventListener('hashchange',rota);
const largo=matchMedia('(min-width:941px)');largo.addEventListener('change',()=>{if(largo.matches&&aba==='folha')mostrar('preencher')});

/* ---------- receitas, tutorial e fontes ---------- */
$('idx').innerHTML=RECEITAS.map(r=>`<a href="#receita-${r.id}">${esc(r.n)}</a>`).join('');
$('recs').innerHTML=RECEITAS.map(r=>`<article class="rec" id="receita-${r.id}"><div>${pote(r,'r-')}<div><h2>${esc(r.n)}</h2><p style="margin-top:8px">${esc(r.para)}</p><p><strong>Tamanho:</strong> até ${r.pag} ${r.pag>1?'páginas':'página'}</p><button class="pri" data-ex="${r.id}">Abrir exemplo</button></div></div><div><h4>Ordem dos blocos</h4><ol class="ord">${r.ordem.map(t=>`<li>${cor(t)}${esc(BLOCOS[t].n)}</li>`).join('')}</ol><h4>Prova que convence</h4><p>${esc(r.prova)}</p><h4>O que cortar</h4><p>${esc(r.corta)}</p><p class="sm">Base: ${r.base.map(f=>`<a href="${F(f)[5]}" target="_blank" rel="noopener">${esc(F(f)[4])}</a>`).join('; ')}. A ordem exata, os cortes e o exemplo são critério da Cozinha.</p></div></article>`).join('');
$('recs').onclick=e=>{const id=e.target.dataset.ex;if(id){location.hash='cozinha';abrirExemplo(id);mostrar('preencher')}};
const barras=(id,l,max,cl)=>$(id).innerHTML=l.map(([n,v,t])=>`<div class="bar ${cl}"><span>${n}</span><i style="width:${v/max*100}%"></i><b>${t}</b></div>`).join('');
barras('wef',[['Pensamento analítico',70,'70%'],['Resiliência e flexibilidade',67,'67%'],['Curiosidade e aprendizado',50,'50%']],100,'');barras('erros',[['Dois erros',7.3,'−7,3'],['Cinco erros',18.5,'−18,5']],18.5,'r');
$('ad').innerHTML=TROCAS.map(([a,b])=>`<li><del>${esc(a)}</del><b>${esc(b)}</b></li>`).join('');
const lk=f=>`<a href="${F(f)[5]}" target="_blank" rel="noopener">${esc(F(f)[4])}</a>`;
$('fos').innerHTML=[['uni','Universidades e pesquisa do Brasil'],['lei','Leis brasileiras'],['emp','Recrutamento e carreira no Brasil'],['fora','Fora do Brasil']].map(([g,n])=>{const l=FONTES.filter(f=>f[6]===g).sort((a,b)=>b[1]-a[1]);return`<h2 class="gr">${n} <span class="sm">${l.length} fontes</span></h2>`+l.map(f=>`<div class="fo"><b class="f${f[1]}">${['','Fraca','Média','Boa'][f[1]]}</b><p>${esc(f[2])}<br>${lk(f[0])}${f[7]?`<br><span class="sm">Para conferir, procure na página: “${esc(f[7])}”</span>`:''}</p><p class="sm">${esc(f[3])}</p></div>`).join('')}).join('');
$('casos').innerHTML=CASOS.map(([t,b,m,l])=>`<div class="fac"><h3>${esc(t)}</h3><div><p><strong>Funciona:</strong> ${esc(b)}</p><p style="margin-top:10px"><strong>Eu mudaria:</strong></p><ul>${m.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><p><strong>Lição:</strong> ${esc(l)}</p></div>`).join('');
$('facs').innerHTML=FACULDADES.map(([t,x,f,d])=>`<div class="fac"><h3>${esc(t)}</h3><p>${esc(x)}${d?' <span class="sl dv">há divergência</span>':''}</p><p class="sm">${f.map(lk).join('; ')}</p></div>`).join('');
function quiz(resp){const q=EXERCICIO[quizN],nm={fica:'Fica',reescreve:'Reescreve',sai:'Sai'},o=$('ex');
 if(!q){o.innerHTML=`<h3>${quizA} de ${EXERCICIO.length} iguais ao gabarito</h3><p style="margin-top:12px">Agora faça o mesmo com uma linha do seu currículo.</p><button class="pri" data-q="de-novo">Refazer</button>`;return}
 o.innerHTML=`<span>Frase ${quizN+1} de ${EXERCICIO.length}</span><blockquote>${esc(q[0])}</blockquote>`+(resp?`<h3>${resp===q[1]?'Isso.':'Eu escolheria outra.'} ${nm[q[1]]}.</h3><p style="margin-top:8px">${esc(q[2])}</p><button class="pri" data-q="prox">${quizN<EXERCICIO.length-1?'Próxima frase':'Ver resultado'}</button>`:`<div class="mini">${Object.entries(nm).map(([k,v])=>`<button data-q="${k}">${v}</button>`).join('')}</div>`)}
$('ex').onclick=e=>{const a=e.target.dataset.q;if(!a)return;if(a==='de-novo'){quizN=quizA=0;quiz()}else if(a==='prox'){quizN++;quiz()}else{if(a===EXERCICIO[quizN][1])quizA++;quiz(a)}$('ex').querySelector('button')?.focus({preventScroll:true})};
quiz();
function destinos(){const c=cur(),v=$('f-v').value,d=$('f-d').value;$('f-v').innerHTML=VERBOS[c.lang].map(x=>`<option>${x}</option>`).join('');if(VERBOS[c.lang].includes(v))$('f-v').value=v;
 $('f-d').innerHTML=c.b.filter(b=>b.it&&b.tipo!=='formacao').flatMap(b=>b.it.map(i=>`<option value="${esc(i.id)}">${esc(b.nome)}: ${esc(i.a||'item sem nome')}</option>`)).join('')||'<option value="">Adicione um bloco de experiência ou projeto</option>';if([...$('f-d').options].some(o=>o.value===d))$('f-d').value=d;frase()}
const frase=()=>{const g=['v','o','c'].map(k=>$('f-'+k).value.trim()).filter(Boolean).join(' '),r=$('f-r').value.trim();return $('f-out').textContent=g+(r?', '+r:'')+'.'};
$('frase').oninput=frase;$('frase').onsubmit=e=>{e.preventDefault();const c=cur(),b=c.b.find(b=>b.it?.some(i=>i.id===$('f-d').value)),i=b?.it.find(i=>i.id===$('f-d').value);if(!i)return avisar('Adicione antes um bloco de experiência ou projeto.');comDesfazer(`Tópico adicionado em ${i.a||b.nome}.`,()=>{i.t=(i.t.trim()?i.t.trimEnd()+'\n':'')+frase()})};

/* ---------- início ---------- */
function iniciar(d){let s=d?.S;if(!valido(s)){try{s=JSON.parse(localStorage.getItem(CHAVE))}catch{}}if(!valido(s)){const c=criar('estagio',true);s={a:c.id,l:[c]}}S=s;sel=cur().rec;(d?.abertos||[cur().b[1]?.id]).forEach(x=>abertos.add(x));quizN=d?.quizN||0;quizA=d?.quizA||0;quiz();mostrar(d?.aba&&!(largo.matches&&d.aba==='folha')?d.aba:'preencher');tudo();rota()}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({S,aba,quizN,quizA,abertos:[...abertos]}));
hot?.ready?hot.ready(iniciar):iniciar(hot?.data);
window.claude?.use?.('downloads').then(x=>dl=x).catch(()=>{});
}

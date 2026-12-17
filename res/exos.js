// Exercices pratiques — générateurs aléatoires (calculs) + exercices rédigés (corrigés)
{
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pickOne=a=>a[Math.floor(Math.random()*a.length)];
const ip2n=s=>s.split('.').reduce((a,x)=>a*256+(+x),0);
const n2ip=n=>[24,16,8,0].map(s=>Math.floor(n/2**s)%256).join('.');
const maskN=p=>p===0?0:(2**32-2**(32-p));
const wildN=p=>2**(32-p)-1;
const isIP=s=>/^\d{1,3}(\.\d{1,3}){3}$/.test(s)&&s.split('.').every(x=>+x<256);
const normIP=s=>{s=String(s).trim();return isIP(s)?n2ip(ip2n(s)):null};
const num=s=>{const v=parseFloat(String(s).replace(/\s/g,'').replace(',','.'));return isNaN(v)?null:v};
const hex4=n=>n.toString(16).toUpperCase().padStart(4,'0');
// IPv6
function v6exp(s){s=String(s).trim().toLowerCase();if(!/^[0-9a-f:]+$/.test(s))return null;
 const parts=s.split('::');if(parts.length>2)return null;
 const seg=x=>x===''?[]:x.split(':');const a=seg(parts[0]),b=parts.length===2?seg(parts[1]):[];
 if([...a,...b].some(x=>x.length<1||x.length>4))return null;
 const miss=8-a.length-b.length;if(parts.length===1&&miss!==0)return null;if(parts.length===2&&miss<1)return null;
 return [...a,...Array(parts.length===2?miss:0).fill('0'),...b].map(x=>parseInt(x,16))}
function v6comp(arr){let bs=-1,bl=0;for(let i=0;i<8;){if(arr[i]===0){let j=i;while(j<8&&arr[j]===0)j++;if(j-i>bl&&j-i>=2){bs=i;bl=j-i}i=j}else i++}
 const h=arr.map(x=>x.toString(16).toUpperCase());
 if(bs<0)return h.join(':');
 return h.slice(0,bs).join(':')+'::'+h.slice(bs+bl).join(':')}
const v6full=arr=>arr.map(hex4).join(':');
function v6check(user,arr){const e=v6exp(user);if(!e||e.join()!==arr.join())return false;
 // forme compacte exigée : pas de zéros en tête, :: sur la plus longue suite
 const u=String(user).trim().toUpperCase();if(u.split(/:+/).some(x=>x.length>1&&x[0]==='0'))return false;
 return u.length===v6comp(arr).length}
function randV6(){const a=[0x2001,R(0,1)?0x0DB8:R(0x1000,0xFFFF)];for(let i=2;i<8;i++)a.push(pickOne([0,0,0,R(1,0xF),R(0x10,0xFFF),R(0x1000,0xFFFF)]));
 if(!a.slice(2).includes(0)){a[R(3,5)]=0;}return a}
const fmtN=(x,d=0)=>Number(x).toLocaleString('fr-FR',{maximumFractionDigits:d});

// ── générateurs : chacun renvoie {q (HTML), f:[{l:libellé, ok:fn(réponse)->bool, a:réponse attendue}], s (HTML correction)}
window.GENS=[
{id:'sub',t:'Adresse réseau / broadcast / plage',c:'adr',g(){
 const p=pickOne([18,19,20,21,22,23,24,25,26,26,27,27,28,28,29,30]);
 const base=pickOne([[10,R(0,255),R(0,255),R(0,255)],[172,R(16,31),R(0,255),R(0,255)],[192,168,R(0,255),R(0,255)]]).join('.');
 const n=ip2n(base),m=maskN(p),net=Math.floor(n/2**(32-p))*2**(32-p),bc=net+wildN(p);
 const oct=Math.floor((p-1)/8),blk=2**(8-((p-1)%8+1));
 return {q:`Adresse : <code>${base}/${p}</code>`,
 f:[{l:'Masque (décimal pointé)',a:n2ip(m),ok:v=>normIP(v)===n2ip(m)},
    {l:'Adresse réseau',a:n2ip(net),ok:v=>normIP(v)===n2ip(net)},
    {l:'Adresse de broadcast',a:n2ip(bc),ok:v=>normIP(v)===n2ip(bc)},
    {l:'Première adresse utilisable',a:n2ip(net+1),ok:v=>normIP(v)===n2ip(net+1)},
    {l:'Dernière adresse utilisable',a:n2ip(bc-1),ok:v=>normIP(v)===n2ip(bc-1)},
    {l:"Nombre d'hôtes utilisables",a:String(2**(32-p)-2),ok:v=>num(v)===2**(32-p)-2}],
 s:`/${p} → masque ${n2ip(m)}. Octet intéressant : n°${oct+1}, pas (bloc) = 256 − ${Math.floor(m/2**(8*(3-oct)))%256} = ${blk}. L'octet ${base.split('.')[oct]} tombe dans le bloc qui commence à ${n2ip(net).split('.')[oct]} → réseau ${n2ip(net)}, broadcast ${n2ip(bc)} (bloc suivant − 1). Hôtes : 2^${32-p} − 2 = ${2**(32-p)-2}.`}}},
{id:'dec',t:'Découpage en N sous-réseaux',c:'adr',g(){
 const [base,p0]=pickOne([['10.0.0.0',8],['172.16.0.0',16],['192.168.'+R(0,254)+'.0',24],['172.'+R(16,31)+'.0.0',16]]);
 const N=pickOne([3,4,5,6,8,9,10,12,16]);const b=Math.ceil(Math.log2(N)),p=p0+b,step=2**(32-p),n0=ip2n(base);
 const k=R(2,Math.min(4,2**b));const net=n0+(k-1)*step;
 return {q:`Découper <code>${base}/${p0}</code> en <b>${N}</b> sous-réseaux de même taille (le plus grand possible).`,
 f:[{l:'Nombre de bits empruntés',a:String(b),ok:v=>num(v)===b},
    {l:'Nouveau masque (décimal pointé)',a:n2ip(maskN(p)),ok:v=>normIP(v)===n2ip(maskN(p))},
    {l:`Adresse du ${k}ᵉ sous-réseau`,a:n2ip(net),ok:v=>normIP(v)===n2ip(net)},
    {l:`Broadcast du ${k}ᵉ sous-réseau`,a:n2ip(net+step-1),ok:v=>normIP(v)===n2ip(net+step-1)},
    {l:"Hôtes utilisables par sous-réseau",a:String(step-2),ok:v=>num(v)===step-2}],
 s:`2^n ≥ ${N} → n = ${b} bits (${2**b} sous-réseaux) → /${p} = ${n2ip(maskN(p))}. Pas = ${step>=65536?step/65536+' sur le 2ᵉ octet':step>=256?step/256+' sur le 3ᵉ octet':step+' sur le 4ᵉ octet'}. Sous-réseaux : ${Array.from({length:Math.min(2**b,5)},(_,i)=>n2ip(n0+i*step)).join(', ')}${2**b>5?' …':''}. Le ${k}ᵉ : ${n2ip(net)} → broadcast ${n2ip(net+step-1)}, plage ${n2ip(net+1)} – ${n2ip(net+step-2)}.`}}},
{id:'vlsm',t:'VLSM (besoins en hôtes)',c:'adr',g(){
 const base='192.168.'+R(1,254)+'.0';const n0=ip2n(base);
 let needs=[];const names=['MOBILES','FIXES','SERVEURS','WIFI','ADMIN','IMPRIMANTES'];
 const sizes=[[100,60,15],[50,25,10,5],[120,60,30],[60,28,12,2],[90,40,20,6]][R(0,4)];
 sizes.forEach((h,i)=>needs.push({n:names[i],h:h+R(-2,2)<1?h:h+R(-2,0)}));
 needs.sort((a,b)=>b.h-a.h);let cur=n0;const sol=needs.map(x=>{let hb=1;while(2**hb-2<x.h)hb++;const p=32-hb;const r={...x,p,net:cur,bc:cur+2**hb-1};cur+=2**hb;return r});
 return {q:`Réseau <code>${base}/24</code>. Besoins : ${needs.map(x=>`<b>${x.n}</b> ${x.h} hôtes`).join(', ')}. Attribuez en VLSM, du plus grand au plus petit, en partant de ${base}. Réponse sous la forme <code>réseau/préfixe</code>.`,
 f:sol.map(x=>({l:x.n+' ('+x.h+' hôtes)',a:n2ip(x.net)+'/'+x.p,ok:v=>{const [a,b]=String(v).trim().split('/');return normIP(a)===n2ip(x.net)&&+b===x.p}})),
 s:sol.map(x=>`${x.n} : ${x.h}+2 ≤ 2^${32-x.p}=${2**(32-x.p)} → /${x.p} = ${n2ip(maskN(x.p))} → ${n2ip(x.net)} – ${n2ip(x.bc)}`).join('<br>')+`<br>Reste libre à partir de ${n2ip(cur)}.`}}},
{id:'wild',t:'Masque ↔ préfixe ↔ wildcard',c:'nat',g(){
 const p=R(8,30);
 const ipb=pickOne(['10.'+R(0,255)+'.'+R(0,255)+'.0','172.'+R(16,31)+'.'+R(0,255)+'.0','192.168.'+R(0,255)+'.'+R(0,255)]);
 const nn=Math.floor(ip2n(ipb)/2**(32-p))*2**(32-p);
 return {q:`Réseau <code>${n2ip(nn)}/${p}</code>.`,
 f:[{l:'Masque',a:n2ip(maskN(p)),ok:v=>normIP(v)===n2ip(maskN(p))},
    {l:'Wildcard',a:n2ip(wildN(p)),ok:v=>normIP(v)===n2ip(wildN(p))},
    {l:'Commande OSPF (area 0)',a:`network ${n2ip(nn)} ${n2ip(wildN(p))} area 0`,ok:v=>String(v).trim().replace(/\s+/g,' ').toLowerCase()===`network ${n2ip(nn)} ${n2ip(wildN(p))} area 0`}],
 s:`wildcard = 255.255.255.255 − ${n2ip(maskN(p))} = ${n2ip(wildN(p))}. Sous router ospf 1 : <code>network ${n2ip(nn)} ${n2ip(wildN(p))} area 0</code>. En ACL : <code>access-list 1 permit ${n2ip(nn)} ${n2ip(wildN(p))}</code>.`}}},
{id:'v6c',t:'IPv6 : simplifier une adresse',c:'ipv6',g(){const a=randV6();
 return {q:`Écrire sous forme la plus compacte : <code>${v6full(a)}</code>`,
 f:[{l:'Forme compacte',a:v6comp(a),ok:v=>v6check(v,a)}],
 s:`1) on retire les zéros en tête de chaque bloc ; 2) on remplace la plus longue suite de blocs nuls par :: (une seule fois) → <code>${v6comp(a)}</code>`}}},
{id:'v6e',t:'IPv6 : développer (ou détecter une adresse invalide)',c:'ipv6',g(){
 if(Math.random()<0.25){const s=pickOne(['2001::25DE::CADE','FE80::1::4F','2001:DB8::A::1','::1::']);
  return {q:`Forme complète de <code>${s}</code> (écrire <b>impossible</b> si l'adresse est mal formée)`,f:[{l:'Forme complète',a:'impossible',ok:v=>/imposs|invalid|mal/i.test(v)}],s:`:: apparaît deux fois → on ne sait pas combien de blocs nuls placer de chaque côté → adresse mal formée, « impossible » (04 [0:24:16]).`}}
 const a=randV6();const c=v6comp(a);
 return {q:`Forme complète (8 blocs de 4 chiffres) de <code>${c}</code>`,
 f:[{l:'Forme complète',a:v6full(a),ok:v=>String(v).trim().toUpperCase()===v6full(a)}],
 s:`${c.split(':').filter(x=>x).length} blocs présents → :: remplace ${8-c.split(':').filter(x=>x).length} blocs 0000 → <code>${v6full(a)}</code>`}}},
{id:'v6p',t:'IPv6 : extraire un préfixe',c:'ipv6',g(){const a=randV6();a[3]=R(0x100,0xFFF);const p=pickOne([32,40,48,52,56,60,64]);
 const full=v6full(a).replace(/:/g,'');const keep=p/4;const pre=full.slice(0,keep)+'0'.repeat(32-keep);
 const arr=pre.match(/.{4}/g).map(x=>parseInt(x,16));
 return {q:`Adresse <code>${v6comp(a)}/${p}</code>. Donner le préfixe réseau (forme compacte, sans le /).`,
 f:[{l:'Préfixe',a:v6comp(arr),ok:v=>{const e=v6exp(String(v).split('/')[0]);return e&&e.join()===arr.join()}}],
 s:`Forme complète : ${v6full(a)}. /${p} = ${keep} chiffres hexadécimaux conservés, le reste à 0 → ${v6full(arr)} → <code>${v6comp(arr)}/${p}</code>. Attention aux zéros cachés par la compression (piège 0B2C du cours).`}}},
{id:'eui',t:'IPv6 : EUI-64 à partir de la MAC',c:'ipv6',g(){
 const mac=Array.from({length:6},()=>R(0,255));mac[0]&=0xFC;const pre=[0x2001,0x0DB8,R(1,0xFFFF),R(0,0xFF)];
 const id=[mac[0]^2,mac[1],mac[2],0xFF,0xFE,mac[3],mac[4],mac[5]];const g=[(id[0]<<8)|id[1],(id[2]<<8)|id[3],(id[4]<<8)|id[5],(id[6]<<8)|id[7]];
 const full=[...pre,...g];const macS=mac.map(x=>x.toString(16).toUpperCase().padStart(2,'0')).join(':');
 return {q:`Préfixe annoncé par le routeur : <code>${v6comp([...pre,0,0,0,0])}/64</code>. MAC de l'interface : <code>${macS}</code>. Adresse globale par EUI-64 ?`,
 f:[{l:"Identifiant d'interface (4 blocs)",a:g.map(x=>x.toString(16).toUpperCase()).join(':'),ok:v=>{const p=String(v).trim().split(':');return p.length===4&&p.map(x=>parseInt(x,16)).join()===g.join()}},
    {l:'Adresse complète (compacte ou non)',a:v6comp(full),ok:v=>{const e=v6exp(v);return e&&e.join()===full.join()}}],
 s:`MAC ${macS} → on coupe au milieu et on insère FF:FE → ${macS.slice(0,8)}:FF:FE:${macS.slice(9)} → 1er octet ${macS.slice(0,2)} = ${mac[0].toString(2).padStart(8,'0')} ; on inverse le 7ᵉ bit (U/L) → ${(mac[0]^2).toString(2).padStart(8,'0')} = ${(mac[0]^2).toString(16).toUpperCase().padStart(2,'0')} → ID = ${g.map(hex4).join(':')} → <code>${v6comp(full)}</code>`}}},
{id:'v6n',t:'IPv6 : combien de sous-réseaux ?',c:'ipv6',g(){const a=pickOne([32,40,44,48,52,56]),b=pickOne([56,60,64].filter(x=>x>a));
 return {q:`Un opérateur reçoit un préfixe /${a} et attribue des /${b} à ses clients. Combien de sous-réseaux /${b} ? (écrire 2^n)`,
 f:[{l:'Nombre',a:'2^'+(b-a),ok:v=>{v=String(v).replace(/\s/g,'');return v==='2^'+(b-a)||num(v)===2**(b-a)}}],
 s:`${b} − ${a} = ${b-a} bits → 2^${b-a} = ${fmtN(2**(b-a))}. (Pas de calculatrice à l'examen : 2^${b-a} suffit.)`}}},
{id:'perf',t:'Performance : cycle, débit utile, fenêtre',c:'perf',g(){
 const sat=Math.random()<0.6;const C=pickOne([64000,128000,256000,512000,1e6]);
 const dist=sat?72000:pickOne([2000,4000,6000]);const v=sat?300000:200000;const E=dist/v;
 const util=pickOne([500,1000,1500]);const hdr=pickOne([12,20,40]);const F=(util+hdr)*8;const ack=pickOne([10,20,40])*8;
 const T=F/C+E+ack/C+E;const D=util*8/T;const W=T/(F/C);const Wint=Math.ceil(W);const Dmax=C*util/(util+hdr);const Wq=pickOne([2,3,Math.max(2,Math.floor(W)-1),Wint+R(2,10)]);
 const Dq=Wq>=W?Dmax:Wq*D;
 return {q:`Liaison ${sat?'satellite géostationnaire (36 000 km, aller sol→satellite→sol = 72 000 km), v = 300 000 km/s':dist+' km de fibre, v = 200 000 km/s'}. Débit C = ${fmtN(C)} bit/s, sans erreur. Trame = ${util} octets utiles + ${hdr} octets d'en-tête ; ACK = ${ack/8} octets ; traitements négligés. Une trame, puis on attend l'ACK.`,
 f:[{l:'Temps de propagation E (s)',a:fmtN(E,5),ok:x=>{x=num(x);return x!=null&&Math.abs(x-E)<=E*0.02}},
    {l:"Durée d'un cycle T (s)",a:fmtN(T,5),ok:x=>{x=num(x);return x!=null&&Math.abs(x-T)<=T*0.02}},
    {l:'Débit utile (bit/s)',a:fmtN(D),ok:x=>{x=num(x);return x!=null&&Math.abs(x-D)<=D*0.02}},
    {l:'Nombre de trames à anticiper pour fermer la fenêtre (entier)',a:String(Wint),ok:x=>num(x)===Wint},
    {l:`Débit utile avec W = ${Wq} (bit/s)`,a:fmtN(Dq),ok:x=>{x=num(x);return x!=null&&Math.abs(x-Dq)<=Dq*0.02}}],
 s:`E = ${dist} / ${v} = ${fmtN(E,5)} s. F = ${util+hdr}×8 = ${F} bits → F/C = ${fmtN(F/C,5)} s ; ACK/C = ${fmtN(ack/C,6)} s.<br>T = F/C + E + ACK/C + E = ${fmtN(T,5)} s.<br>Débit utile = ${util*8} / T = ${fmtN(D)} bit/s.<br>W = T / (F/C) = ${fmtN(W,2)} → ${Wint} trames.<br>Avec W = ${Wq} : ${Wq>=W?`W ≥ ${fmtN(W,2)} → la fenêtre est fermée, débit plafonné à C × ${util}/${util+hdr} = ${fmtN(Dmax)} bit/s (piège du cours : la formule W × D n'est plus valable).`:`${Wq} × ${fmtN(D)} = ${fmtN(Dq)} bit/s.`}`}}},
{id:'tcp',t:'TCP : numéros de séquence / ACK (hexa)',c:'transp',g(){
 const s0=R(0x100,0xF00);const l1=R(1,20),l2=R(5,60);
 return {q:`Le client envoie un segment Seq = <code>0x${s0.toString(16).toUpperCase()}</code> de ${l1} octets, puis le suivant de ${l2} octets.`,
 f:[{l:'Seq du 2ᵉ segment (hexa)',a:(s0+l1).toString(16).toUpperCase(),ok:v=>parseInt(String(v).replace(/^0x/i,''),16)===s0+l1},
    {l:'ACK du serveur après les deux segments (hexa)',a:(s0+l1+l2).toString(16).toUpperCase(),ok:v=>parseInt(String(v).replace(/^0x/i,''),16)===s0+l1+l2}],
 s:`ACK = prochain octet attendu = Seq + longueur. 0x${s0.toString(16).toUpperCase()} + ${l1} = 0x${(s0+l1).toString(16).toUpperCase()} ; + ${l2} = 0x${(s0+l1+l2).toString(16).toUpperCase()}. Un seul ACK cumulatif suffit pour les deux segments.`}}},
{id:'hex',t:'Hexadécimal → adresse IP (sans calculatrice)',c:'proto',g(){const b=[pickOne([192,172,10,193,194]),R(0,255),R(0,255),R(1,254)];
 const h=b.map(x=>x.toString(16).toUpperCase().padStart(2,'0')).join(' ');
 return {q:`Champ capturé : <code>${h}</code>. Adresse IP ?`,f:[{l:'Adresse',a:b.join('.'),ok:v=>normIP(v)===b.join('.')}],
 s:b.map((x,i)=>`${h.split(' ')[i]} = ${Math.floor(x/16)}×16 + ${x%16} = ${x}`).join(' ; ')}}},
{id:'cls',t:'Réseau, broadcast ou hôte ?',c:'adr',g(){
 const p=pickOne([22,23,25,26,27,28,29]);const bs=2**(32-p);const net=Math.floor(ip2n('192.168.'+R(0,255)+'.0')/bs)*bs+bs*R(0,3);
 const kind=pickOne(['réseau','broadcast','hôte','hôte']);const a=kind==='réseau'?net:kind==='broadcast'?net+bs-1:net+(p<=23?pickOne([255,256,bs-257>0?bs-257:1]):R(1,bs-2));
 const k=a===net?'réseau':a===net+bs-1?'broadcast':'hôte';
 return {q:`<code>${n2ip(a)}/${p}</code> est-elle une adresse de <b>réseau</b>, de <b>broadcast</b> ou d'<b>hôte</b> ?`,
 f:[{l:'réseau / broadcast / hôte',a:k,ok:v=>String(v).trim().toLowerCase().replace('ô','o').startsWith(k.replace('ô','o').slice(0,4))}],
 s:`/${p} → bloc de ${bs} adresses. Le bloc qui contient ${n2ip(a)} : ${n2ip(net)} – ${n2ip(net+bs-1)} → ${k}. (Les host bits : tous à 0 = réseau, tous à 1 = broadcast.)`}}}
];

// ── exercices rédigés (type examen) — corrigés détaillés
window.REDAC=[
{id:'r_rt',c:'rout',t:'Tables de routage (sujet 2 du test noté, /20)',q:`<p>Topologie : PC1 — R1 — R2 — R3 — PC2, SRV1 sur R2, SRV2 sur le LAN de R3.</p>
<table><tr><th>Équipement</th><th>Interfaces</th></tr>
<tr><td>R1</td><td>Eth1 192.168.254.1/24 (LAN PC1) · Eth2 172.31.0.1/16</td></tr>
<tr><td>R2</td><td>Eth1 172.31.0.3/16 · Eth2 192.168.200.1/24 (LAN SRV1) · Eth3 172.30.0.1/16</td></tr>
<tr><td>R3</td><td>Eth1 192.168.20.1/24 (LAN PC2/SRV2) · Eth2 172.30.0.2/16</td></tr>
<tr><td>Hôtes</td><td>PC1 192.168.254.10 · PC2 192.168.20.10 · SRV1 192.168.200.10 · SRV2 192.168.20.200</td></tr></table>
<p>PC1 et PC2 doivent accéder à SRV1 et SRV2, et SRV1 à SRV2. Remplir les tables de R1, R2, R3, PC1, PC2 (Adresse réseau | Masque | Passerelle | Interface | Métrique).</p>`,
a:`<p><b>R1</b></p><table><tr><th>Réseau</th><th>Masque</th><th>Passerelle</th><th>Interface</th></tr>
<tr><td>192.168.254.0</td><td>255.255.255.0</td><td>192.168.254.1</td><td>192.168.254.1</td></tr>
<tr><td>172.31.0.0</td><td>255.255.0.0</td><td>172.31.0.1</td><td>172.31.0.1</td></tr>
<tr><td>192.168.200.0</td><td>255.255.255.0</td><td>172.31.0.3</td><td>172.31.0.1</td></tr>
<tr><td>192.168.20.0</td><td>255.255.255.0</td><td>172.31.0.3</td><td>172.31.0.1</td></tr></table>
<p><b>R2</b></p><table><tr><th>Réseau</th><th>Masque</th><th>Passerelle</th><th>Interface</th></tr>
<tr><td>172.31.0.0</td><td>255.255.0.0</td><td>172.31.0.3</td><td>172.31.0.3</td></tr>
<tr><td>192.168.200.0</td><td>255.255.255.0</td><td>192.168.200.1</td><td>192.168.200.1</td></tr>
<tr><td>172.30.0.0</td><td>255.255.0.0</td><td>172.30.0.1</td><td>172.30.0.1</td></tr>
<tr><td>192.168.254.0</td><td>255.255.255.0</td><td>172.31.0.1</td><td>172.31.0.3</td></tr>
<tr><td>192.168.20.0</td><td>255.255.255.0</td><td>172.30.0.2</td><td>172.30.0.1</td></tr></table>
<p><b>R3</b></p><table><tr><th>Réseau</th><th>Masque</th><th>Passerelle</th><th>Interface</th></tr>
<tr><td>192.168.20.0</td><td>255.255.255.0</td><td>192.168.20.1</td><td>192.168.20.1</td></tr>
<tr><td>172.30.0.0</td><td>255.255.0.0</td><td>172.30.0.2</td><td>172.30.0.2</td></tr>
<tr><td>192.168.200.0</td><td>255.255.255.0</td><td>172.30.0.1</td><td>172.30.0.2</td></tr>
<tr><td>192.168.254.0</td><td>255.255.255.0</td><td>172.30.0.1</td><td>172.30.0.2</td></tr></table>
<p><b>PC1</b> : 192.168.254.0/255.255.255.0 → 192.168.254.10 (direct) ; 0.0.0.0/0.0.0.0 → passerelle 192.168.254.1, interface 192.168.254.10.<br><b>PC2</b> : 192.168.20.0/24 direct (192.168.20.10) ; 0.0.0.0/0.0.0.0 → 192.168.20.1. (SRV1 et SRV2 : même principe, passerelle par défaut 192.168.200.1 / 192.168.20.1.)</p>
<p>Règles : réseau connecté → passerelle = interface = sa propre adresse ; réseau distant → passerelle = adresse du routeur voisin <b>sur le réseau commun</b>, interface = sa propre adresse sur ce réseau. Dans le corrigé du prof la colonne métrique porte 2 pour les connectés et 25 pour les autres (convention Windows ; c'est la logique passerelle/interface qui est notée). Pas besoin de route vers 172.30 sur R1 ni vers 172.31 sur R3 : aucun hôte ne s'y adresse.</p>`},
{id:'r_arp3',c:'proto',t:'Analyse d\'un protocole — page 3 (DNS dans le LAN)',q:`<p>Poste 192.168.2.10/24, passerelle 192.168.2.254, DNS1 192.168.2.20, DNS2 193.1.2.3. Caches vides. L'utilisateur ouvre http://www.debian.org (194.109.137.218). Remplir les trames 1 à 9 (MAC src, MAC dst, IP src, IP dst, protocole, info). Noter MAC_PC, MAC_DNS, MAC_GW.</p>`,
a:`<table><tr><th>N°</th><th>MAC src</th><th>MAC dst</th><th>IP src</th><th>IP dst</th><th>Proto</th><th>Info</th></tr>
<tr><td>1</td><td>MAC_PC</td><td>FF:FF:FF:FF:FF:FF</td><td>192.168.2.10</td><td>192.168.2.20</td><td>ARP</td><td>Who has 192.168.2.20 ? Tell 192.168.2.10</td></tr>
<tr><td>2</td><td>MAC_DNS</td><td>MAC_PC</td><td>192.168.2.20</td><td>192.168.2.10</td><td>ARP</td><td>192.168.2.20 is at MAC_DNS</td></tr>
<tr><td>3</td><td>MAC_PC</td><td>MAC_DNS</td><td>192.168.2.10</td><td>192.168.2.20</td><td>DNS</td><td>Standard query A www.debian.org</td></tr>
<tr><td>4</td><td>MAC_DNS</td><td>MAC_PC</td><td>192.168.2.20</td><td>192.168.2.10</td><td>DNS</td><td>Standard query response A 194.109.137.218</td></tr>
<tr><td>5</td><td>MAC_PC</td><td>FF:FF:FF:FF:FF:FF</td><td>192.168.2.10</td><td>192.168.2.254</td><td>ARP</td><td>Who has 192.168.2.254 ? Tell 192.168.2.10</td></tr>
<tr><td>6</td><td>MAC_GW</td><td>MAC_PC</td><td>192.168.2.254</td><td>192.168.2.10</td><td>ARP</td><td>192.168.2.254 is at MAC_GW</td></tr>
<tr><td>7</td><td>MAC_PC</td><td>MAC_GW</td><td>192.168.2.10</td><td>194.109.137.218</td><td>TCP</td><td>1442 → 80 [SYN] Seq=0 Len=0</td></tr>
<tr><td>8</td><td>MAC_GW</td><td>MAC_PC</td><td>194.109.137.218</td><td>192.168.2.10</td><td>TCP</td><td>80 → 1442 [SYN, ACK] Seq=0 Ack=1</td></tr>
<tr><td>9</td><td>MAC_PC</td><td>MAC_GW</td><td>192.168.2.10</td><td>194.109.137.218</td><td>TCP</td><td>1442 → 80 [ACK] Seq=1 Ack=1</td></tr></table>
<p>Justifications à écrire : le DNS est dans le même réseau (même /24) → ARP sur le DNS, pas sur la passerelle (erreur fréquente). Pas de connexion avant DNS car DNS = UDP 53. Le serveur web est hors réseau → il faut la MAC de la passerelle (ARP 5-6), et toutes les trames vers le web ont MAC dst = passerelle mais IP dst = serveur. Ensuite GET puis ACK (Ack = 1 + longueur du GET).</p>`},
{id:'r_arp4',c:'proto',t:'Analyse d\'un protocole — page 4 (DNS1 en panne)',q:`<p>Même situation mais DNS1 (192.168.2.20) est en panne. Remplir les trames et expliquer le comportement.</p>`,
a:`<table><tr><th>N°</th><th>MAC src</th><th>MAC dst</th><th>IP src</th><th>IP dst</th><th>Proto</th><th>Info</th></tr>
<tr><td>1</td><td>MAC_PC</td><td>FF:FF:FF:FF:FF:FF</td><td>192.168.2.10</td><td>192.168.2.20</td><td>ARP</td><td>Who has 192.168.2.20 ? (pas de réponse)</td></tr>
<tr><td>2</td><td>MAC_PC</td><td>FF:FF:FF:FF:FF:FF</td><td>192.168.2.10</td><td>192.168.2.20</td><td>ARP</td><td>Who has 192.168.2.20 ? (nouvel essai, toujours sans réponse → expiration du temporisateur)</td></tr>
<tr><td>3</td><td>MAC_PC</td><td>FF:FF:FF:FF:FF:FF</td><td>192.168.2.10</td><td>192.168.2.254</td><td>ARP</td><td>Who has 192.168.2.254 ? (DNS2 est externe → il faut la passerelle)</td></tr>
<tr><td>4</td><td>MAC_GW</td><td>MAC_PC</td><td>192.168.2.254</td><td>192.168.2.10</td><td>ARP</td><td>192.168.2.254 is at MAC_GW</td></tr>
<tr><td>5</td><td>MAC_PC</td><td>MAC_GW</td><td>192.168.2.10</td><td>193.1.2.3</td><td>DNS</td><td>Standard query A www.debian.org</td></tr>
<tr><td>6</td><td>MAC_GW</td><td>MAC_PC</td><td>193.1.2.3</td><td>192.168.2.10</td><td>DNS</td><td>Response A 194.109.137.218</td></tr>
<tr><td>7-9</td><td colspan="6">SYN / SYN-ACK / ACK avec le serveur web, MAC dst = MAC_GW (déjà en cache, pas de nouvel ARP)</td></tr></table>
<p>Explication : le poste interroge d'abord DNS1 ; sans réponse, le temporisateur expire et il passe à DNS2 (d'où l'intérêt d'avoir au moins deux DNS configurés). Si DNS1 répond plus tard, sa réponse est ignorée. Variante si la machine DNS1 est allumée mais que le service est arrêté : l'ARP réussit, la requête DNS part vers 192.168.2.20 et revient un ICMP type 3 (port inaccessible) ou rien, puis bascule sur DNS2. La fin (connexion TCP) est identique à la page 2 ; seul le début change (03 [1:23]).</p>`},
{id:'r_icmp',c:'proto',t:'Étude ICMP — les 4 configurations (questions à justifier)',q:`<p>Réseau : P2 (192.168.100.10) sur 192.168.100.0/24 avec R1 (192.168.100.1, vers 192.168.0.0/24) et R2 (192.168.100.2, vers 192.168.200.0/24). Cible 192.168.0.10.</p><ol>
<li>Pas de passerelle sur P2 : ping → « Impossible de joindre l'hôte de destination », aucune trame capturée. Justifier.</li>
<li>Passerelle 192.168.100.2 : « Réponse de 192.168.100.2 : impossible de joindre l'hôte de destination ». Justifier les MAC de la trame 1, dire quelle trame porte le message, justifier.</li>
<li>On ajoute à R2 : 192.168.0.0 255.255.255.0 → 192.168.100.1. Ping OK, TTL=127, 40 ms puis 10 ms. Trame 2 : 05 01 80 F8 C0 A8 64 01. Valeurs décimales des octets 1, 2, 5-8 ? Rôle de la trame 2 ? Pourquoi 40 ms puis 10 ms ?</li>
<li>Table de P2 après le test : première ligne 192.168.0.10 255.255.255.255 → 192.168.100.1. Justifier la ligne, le masque, et la dernière ligne 0.0.0.0.</li></ol>`,
a:`<ol><li>La destination 192.168.0.10 n'est pas dans le réseau de P2 (192.168.100.0/24, comparaison avec le masque) → il faut passer par une passerelle ; aucune n'est configurée → P2 ne sait pas où envoyer le paquet, il génère lui-même le message d'erreur et n'émet rien sur le réseau, donc rien à capturer (même pas d'ARP).</li>
<li>Trame 1 : MAC source = P2, MAC destination = R2 (la passerelle) ; IP src P2, IP dst 192.168.0.10 (l'IP reste de bout en bout, la MAC est celle du saut suivant). C'est la trame 2 (ICMP type 03 code 01 = destination inaccessible / hôte inaccessible, IP source 192.168.100.2) qui porte le message : R2 n'a pas de route vers 192.168.0.0/24 ni de route par défaut, il détruit le paquet et prévient l'émetteur ; le message ICMP contient l'en-tête et les 64 premiers bits du paquet en cause (08 00 3A 5C…).</li>
<li>Octet 1 = 05 = 5 → type Redirect ; octet 2 = 01 → code 1 (redirection pour un hôte) ; octets 5-8 = C0 A8 64 01 = 192.168.100.1 = adresse de la meilleure passerelle (R1). Rôle : R2 constate que le prochain saut (R1) est sur le même réseau que l'émetteur → il transmet quand même le paquet (trame 3) et indique à P2 d'utiliser directement R1. 40 ms : premier échange avec un saut de plus via R2 (+ ARP éventuel) ; ensuite P2 envoie directement à R1 (trames 5-6, MAC dst = R1) → 10 ms. TTL=127 : 128 − 1 routeur traversé.</li>
<li>Ligne 1 : route d'hôte créée dynamiquement par la redirection ICMP : pour joindre 192.168.0.10 passer par 192.168.100.1. Masque 255.255.255.255 (/32) car la redirection (code 1) ne concerne que cet hôte, pas tout le réseau. Dernière ligne : route par défaut vers la passerelle configurée 192.168.100.2. Les deux premières trames de l'échange suivant : MAC P2 → MAC R1, IP 192.168.100.10 → 192.168.0.10 (Echo request type 8) puis MAC R1 → MAC P2, IP 192.168.0.10 → 192.168.100.10 (Echo reply type 0).</li></ol>`},
{id:'r_rip',c:'dyn',t:'RIP : convergence sur 3 routeurs',q:`<p>LAN1 — R1 — LAN2 — R2 — LAN3 — R3 — LAN4. Interfaces : R1 a (LAN1) et b (LAN2) ; R2 c (LAN2) et d (LAN3) ; R3 e (LAN3) et f (LAN4). Tous démarrent en même temps avec RIP. Donner les tables (réseau, passerelle, interface, coût) après chaque tour de diffusion jusqu'à la convergence.</p>`,
a:`<p><b>Départ</b> : R1 {LAN1 a 0, LAN2 b 0} ; R2 {LAN2 c 0, LAN3 d 0} ; R3 {LAN3 e 0, LAN4 f 0}.</p>
<p><b>Tour 1</b> (chacun envoie sa table de départ à ses voisins) : R2 apprend LAN1 via b (interface c) coût 1, et LAN4 via e (interface d) coût 1. R1 apprend LAN3 via c (interface b) coût 1. R3 apprend LAN2 via d (interface e) coût 1.</p>
<p><b>Tour 2</b> (seuls les routeurs dont la table a changé rediffusent) : R1 reçoit de R2 LAN4 coût 1 → LAN4 via c, coût 2. R3 reçoit LAN1 coût 1 → LAN1 via d, coût 2. Les autres annonces sont égales ou moins bonnes → ignorées.</p>
<p><b>Tour 3</b> : les nouvelles annonces n'apportent rien → plus de changement → <b>convergence</b> (3 tours ici ; plus la chaîne est longue, plus c'est lent).</p>
<p>Règles à citer : route inconnue → ajout (coût voisin + 1, passerelle = l'émetteur) ; meilleure → remplacement ; égale ou pire → rien ; table modifiée → nouvelle diffusion. Diffusions périodiques ensuite ; si un lien tombe, la route passe à 16 (infini) et les voisins sont notifiés.</p>
<pre>R1(config)# router rip
R1(config-router)# version 2
R1(config-router)# network &lt;LAN1&gt;
R1(config-router)# network &lt;LAN2&gt;</pre>`},
{id:'r_ospf',c:'dyn',t:'OSPF : configuration et élection du DR',q:`<p>R1 : G0/0 192.168.1.254/24 (LAN), S0/0 10.0.12.1/30. R2 : S0/0 10.0.12.2/30, S0/1 10.0.23.1/30. R3 : S0/0 10.0.23.2/30, G0/0 192.168.3.254/24. 1) Configurer OSPF aire 0 sur les trois routeurs avec une seule ligne network pour les liaisons 10.x. 2) On veut que R2 soit DR sur un réseau multi-accès : que faire ? 3) Commandes de vérification. 4) Pourquoi OSPF plutôt que RIP ?</p>`,
a:`<pre>R1(config)# router ospf 1
R1(config-router)# router-id 1.1.1.1
R1(config-router)# network 192.168.1.0 0.0.0.255 area 0
R1(config-router)# network 10.0.0.0 0.255.255.255 area 0
R2(config)# router ospf 1
R2(config-router)# router-id 2.2.2.2
R2(config-router)# network 10.0.0.0 0.255.255.255 area 0
R3(config)# router ospf 1
R3(config-router)# network 10.0.0.0 0.255.255.255 area 0
R3(config-router)# network 192.168.3.0 0.0.0.255 area 0</pre>
<p>2) DR = plus haute priorité OSPF d'interface (<code>ip ospf priority 255</code> sur l'interface de R2), à égalité plus haut router-id (router-id 9.9.9.9 ou loopback haute). Priorité 0 sur les autres = jamais DR. Pas de préemption : il faut relancer l'élection (clear ip ospf process) si un DR est déjà élu.</p>
<p>3) <code>show ip ospf neighbor</code> (état FULL), <code>show ip route ospf</code> (routes O), <code>show ip protocols</code>.</p>
<p>4) État de liens : chaque routeur a toute la topologie (LSDB) et calcule Dijkstra → convergence rapide, pas de boucles de comptage à l'infini, métrique = coût fonction du débit (référence/débit), passage à l'échelle par aires (aire 0 backbone). RIP : nombre de sauts, max 15, convergence lente → petits réseaux uniquement. Le process-id (1) est local, il peut différer d'un routeur à l'autre.</p>`},
{id:'r_nat',c:'nat',t:'NAT/PAT + redirection de port',q:`<p>Routeur d'entreprise : G0/0/0 192.168.1.254/24 (LAN), G0/0/1 13.1.1.1/8 (Internet). 1) Tous les postes du LAN doivent sortir sur Internet avec l'adresse publique. 2) Le serveur web 192.168.1.100 et le DNS 192.168.1.200 doivent être joignables depuis Internet via 13.1.1.1. 3) Deux inconvénients du NAT.</p>`,
a:`<pre>interface GigabitEthernet0/0/0
 ip address 192.168.1.254 255.255.255.0
 ip nat inside
 no shutdown
interface GigabitEthernet0/0/1
 ip address 13.1.1.1 255.0.0.0
 ip nat outside
 no shutdown
access-list 1 permit 192.168.1.0 0.0.0.255
ip nat inside source list 1 interface GigabitEthernet0/0/1 overload
ip nat inside source static tcp 192.168.1.100 80 13.1.1.1 80
ip nat inside source static udp 192.168.1.200 53 13.1.1.1 53</pre>
<p>overload = PAT : les connexions sont distinguées par le port source traduit. Vérification : <code>show ip nat translations</code>. Inconvénients : consommation de ressources (recalcul des checksums IP et TCP), incompatibilité avec IPsec / certains protocoles qui transportent des adresses, traçabilité. Utilisations : pénurie IPv4, masquage, réseaux qui se chevauchent (TP fusion), port forwarding.</p>`},
{id:'r_hsrp',c:'lan',t:'HSRP : redondance de passerelle',q:`<p>LAN 192.168.10.0/24 avec deux routeurs R1 (192.168.10.2) et R2 (192.168.10.3). Les postes doivent garder leur passerelle si R1 tombe. 1) Configurer HSRP (groupe 1, R1 actif). 2) Quelle passerelle sur les postes ? 3) Expliquer ce qui se passe quand R1 tombe. 4) Pourquoi DHCP ne suffit pas ?</p>`,
a:`<pre>R1(config)# interface g0/0
R1(config-if)# ip address 192.168.10.2 255.255.255.0
R1(config-if)# standby 1 ip 192.168.10.254
R1(config-if)# standby 1 priority 110
R1(config-if)# standby 1 preempt
R2(config)# interface g0/0
R2(config-if)# ip address 192.168.10.3 255.255.255.0
R2(config-if)# standby 1 ip 192.168.10.254
R2(config-if)# standby 1 priority 100</pre>
<p>2) Passerelle = IP virtuelle 192.168.10.254 (associée à la MAC virtuelle 0000.0C07.AC01, choisie par le protocole, pas configurée). 3) R1 (actif) envoie des Hello périodiques ; R2 (standby) ne les reçoit plus pendant le hold time → il devient actif et prend l'IP et la MAC virtuelles ; les postes ne voient rien (même passerelle, même MAC dans leur cache ARP). Avec preempt, R1 redevient actif à son retour. 4) DHCP ne redonne des paramètres qu'au renouvellement du bail (vers la moitié de sa durée) → la panne durerait des heures/jours.</p>`},
{id:'r_vlan',c:'lan',t:'VLAN, trunk et router-on-a-stick',q:`<p>Deux switchs S1 et S2 reliés par leurs ports G0/1. VLAN 10 (COMPTA, 192.168.10.0/24) et VLAN 20 (RH, 192.168.20.0/24) sur les deux. Le routeur R est relié au port G0/2 de S1. 1) Configurer les VLAN, un port access par VLAN, le trunk. 2) Configurer R pour router entre VLAN. 3) Quels ports sont en trunk ?</p>`,
a:`<pre>S1(config)# vlan 10
S1(config-vlan)# name COMPTA
S1(config)# vlan 20
S1(config-vlan)# name RH
S1(config)# interface f0/1
S1(config-if)# switchport mode access
S1(config-if)# switchport access vlan 10
S1(config)# interface f0/11
S1(config-if)# switchport mode access
S1(config-if)# switchport access vlan 20
S1(config)# interface range g0/1 - 2
S1(config-if-range)# switchport mode trunk
R(config)# interface g0/0
R(config-if)# no shutdown
R(config)# interface g0/0.10
R(config-subif)# encapsulation dot1Q 10
R(config-subif)# ip address 192.168.10.254 255.255.255.0
R(config)# interface g0/0.20
R(config-subif)# encapsulation dot1Q 20
R(config-subif)# ip address 192.168.20.254 255.255.255.0</pre>
<p>3) Trunk : S1 G0/1, S2 G0/1 (entre switchs), S1 G0/2 et l'interface de R (ils transportent plusieurs VLAN, étiquetage 802.1Q). Les ports vers les PC sont en access (un seul VLAN). C'est la question 11 du QCM du 2 octobre.</p>`},
{id:'r_perf',c:'perf',t:'Étude de performance (satellite) complète',q:`<p>Liaison 64 kbit/s par satellite géostationnaire (36 000 km), v = 300 000 km/s, parfaite. Trames de 512 octets dont 12 d'en-tête, ACK de 10 octets, une trame puis attente de l'ACK. 1) Où se perd le débit ? 2) Débit vu par les applications. 3) Combien de trames anticiper ? 4) Débit avec W = 7, 9, 20. 5) Effet d'un passage à 640 kbit/s. Conclusion.</p>`,
a:`<p>1) En-têtes (12/512), ACK, et surtout attente : propagation aller E = 72 000/300 000 = 0,24 s et autant pour l'ACK.<br>
2) F = 4096 bits, F/C = 0,064 s ; ACK/C = 0,00125 s ; T = 0,064 + 0,24 + 0,00125 + 0,24 ≈ 0,545 s ; débit utile = 4000/0,545 ≈ 7 336 bit/s (≈ 8,7 fois moins que 64 kbit/s).<br>
3) W ≥ T/(F/C) = 0,545/0,064 ≈ 8,52 → 9 trames.<br>
4) W = 7 → 7 × 7 336 ≈ 51 350 bit/s ; W = 9 et W = 20 → plafond 64 000 × 4000/4096 = 62 500 bit/s (fenêtre fermée : la formule W × D n'est plus valable).<br>
5) F/C devient 0,0064 s mais E ne change pas (distance et vitesse de la lumière) → T ≈ 0,4865 s, débit sans anticipation ≈ 8 222 bit/s seulement ; il faudrait W ≈ 76 → beaucoup de retransmissions en cas d'erreur. Grandes trames : mieux pour le débit mais pénalisent l'interactif (VoIP, SSH) et coûtent cher en retransmission.<br>
Conclusion : le choix du protocole (acquittement par trame, taille d'en-tête) a un coût ; l'anticipation le masque au prix de la complexité et des retransmissions → compromis performance / fiabilité.</p>`},
{id:'r_tcp',c:'transp',t:'TCP sur un lien avec pertes (lecture de capture)',q:`<p>B ouvre une connexion vers A : SYN Seq=0x5E00. Le SYN-ACK de A (Seq=0x1200) est perdu. Ensuite B envoie 3 octets puis 9 octets. 1) Comment la perte est-elle détectée et corrigée ? 2) Donner tous les Seq/Ack (hexa). 3) Que se passe-t-il si une copie retardée du segment de 9 octets arrive après sa retransmission ? 4) Pourquoi un temporisateur adaptatif ?</p>`,
a:`<p>1) Personne ne signale la perte : c'est le temporisateur de retransmission de A (qui attend l'ACK de son SYN-ACK) — ou de B qui n'a pas reçu de réponse à son SYN — qui expire ; le segment est renvoyé avec le même numéro de séquence (nouveau paquet IP).<br>
2) SYN B Seq=5E00 → SYN-ACK A Seq=1200 Ack=5E01 → ACK B Seq=5E01 Ack=1201 → données B Seq=5E01 (3 octets) → Ack 5E04 → données B Seq=5E04 (9 octets) → Ack 5E0D (4+9 = 13 = D).<br>
3) Elle est reconnue comme doublon (numéros déjà acquittés) et détruite ; seule conséquence : de la bande passante gaspillée.<br>
4) Trop long → réaction lente aux pertes ; trop court → retransmissions inutiles (doublons, débit divisé). RTO calculé à partir du RTT mesuré : moyenne + 4 × écart (a = 1/8, b = 1/4), doublé à chaque retransmission (Karn).</p>`},
{id:'r_v6',c:'ipv6',t:'Série IPv6 (comme le TD du 16/10)',q:`<ol><li>Simplifier : FE80:0000:0000:0000:0202:B3FF:FE1E:8329 ; 2001:0DB8:0000:0000:0001:0000:0000:0001.</li>
<li>Développer : FEC0:0:0:4::1 ; 2001::25DE::CADE.</li>
<li>Préfixes : 2001:AB76:7B78:B2C::/64, /56, /48.</li>
<li>Un FAI a 2001:DB8::/48 et donne des /64 : combien de clients ?</li>
<li>Préfixe 2B01:D41:C04:604::/64, MAC 00:02:20:4D:AB:CD : adresse EUI-64.</li></ol>`,
a:`<ol><li>FE80::202:B3FF:FE1E:8329 ; 2001:DB8::1:0:0:1 (on compresse la première suite de deux blocs nuls ; écrire 2001:DB8:0:0:1::1 est aussi valide, une seule fois ::).</li>
<li>FEC0:0000:0000:0004:0000:0000:0000:0001 ; 2001::25DE::CADE → <b>impossible</b> (:: deux fois, ambiguïté).</li>
<li>/64 → 2001:AB76:7B78:0B2C::/64 ; /56 → 2001:AB76:7B78:0B00::/56 (piège : B2C = 0B2C) ; /48 → 2001:AB76:7B78::/48.</li>
<li>64 − 48 = 16 bits → 2^16 = 65 536 sous-réseaux /64.</li>
<li>00:02:20 | FF:FE | 4D:AB:CD → 0002:20FF:FE4D:ABCD → 7ᵉ bit inversé : 00 → 02 → 0202:20FF:FE4D:ABCD → 2B01:D41:C04:604:202:20FF:FE4D:ABCD.</li></ol>`},
{id:'r_dhcp',c:'adr',t:'Adresse fixe dans un réseau DHCP (cours p.24)',q:`<p>Masque 255.255.254.0. Serveur DHCP 192.168.4.10. Étendue 192.168.5.10 à 192.168.5.240, passerelle 192.168.5.254, DNS 192.168.4.1 et 192.168.6.2, WINS 192.168.5.9. Pour un nouveau serveur à adresse fixe, chaque adresse est-elle correcte ? 192.168.2.1, 192.168.4.0, 192.168.4.1, 192.168.5.0, 192.168.5.255, 192.168.4.10, 192.168.6.1, 192.168.4.255</p>`,
a:`<p>Réseau : 192.168.4.0/23 → 192.168.4.0 (réseau) à 192.168.5.255 (broadcast).</p><table><tr><th>Adresse</th><th>OK ?</th><th>Justification</th></tr>
<tr><td>192.168.2.1</td><td>Non</td><td>Hors du réseau 192.168.4.0/23</td></tr>
<tr><td>192.168.4.0</td><td>Non</td><td>Adresse du réseau</td></tr>
<tr><td>192.168.4.1</td><td>Non</td><td>Déjà prise (DNS1)</td></tr>
<tr><td>192.168.5.0</td><td>Oui</td><td>Hôte valide dans un /23 (bits d'hôte pas tous à 0), hors étendue DHCP</td></tr>
<tr><td>192.168.5.255</td><td>Non</td><td>Broadcast du /23</td></tr>
<tr><td>192.168.4.10</td><td>Non</td><td>Déjà prise (serveur DHCP)</td></tr>
<tr><td>192.168.6.1</td><td>Non</td><td>Autre réseau (192.168.6.0/23)</td></tr>
<tr><td>192.168.4.255</td><td>Oui</td><td>Hôte valide dans le /23, hors étendue DHCP</td></tr></table>
<p>À noter : 192.168.6.2 (DNS2) est dans un autre réseau → joignable via la passerelle.</p>`},
{id:'r_cours',c:'dns',t:'Questions de cours (réponses rédigées courtes)',q:`<ol><li>Pourquoi une organisation hiérarchique pour le DNS ?</li><li>À quoi sert la résolution inverse ? Donner deux usages.</li><li>Intérêt d'un CNAME par rapport à plusieurs enregistrements A ?</li><li>Pourquoi le cache DNS peut-il gêner lors d'une configuration, et que faire ?</li><li>Différence routage statique / dynamique ; quand préférer une route statique ?</li><li>Distance administrative : définition et utilité.</li><li>Pourquoi STP ? Pourquoi HSRP ?</li><li>UDP ou TCP pour DNS ? Pourquoi ?</li><li>Pourquoi une erreur ICMP ne génère-t-elle pas d'ICMP ?</li><li>Rôle du switch vs routeur.</li></ol>`,
a:`<ol><li>Extensibilité (on délègue des sous-domaines sans toucher au reste), recherche rapide (on ne parcourt qu'une branche), gestion répartie entre autorités (.com, .fr ont leurs règles).</li>
<li>Retrouver le nom à partir de l'IP (PTR) : identifier les machines vues avec netstat (antivirus ? intrus ?), filtrer par nom de domaine sur un proxy, journaux lisibles.</li>
<li>Une seule information à maintenir : si le serveur change d'adresse, on modifie seulement son A ; les alias suivent → pas d'incohérence.</li>
<li>Le poste réutilise la réponse en cache (durée = TTL) et ne voit pas les changements → ipconfig /flushdns (et vider le cache du serveur).</li>
<li>Statique : routes manuelles, ne s'adaptent pas aux pannes ; dynamique : échanges entre routeurs, adaptation automatique. Statique pour un réseau d'extrémité à une seule sortie (pas de surcharge, pas d'alternative de toute façon).</li>
<li>Fiabilité attribuée à la source d'une route (connecté 0, statique 1, OSPF 110, RIP 120) ; sert à choisir entre routes de protocoles différents dont les métriques ne sont pas comparables.</li>
<li>STP : supprimer les boucles d'un réseau commuté redondant (tempêtes de broadcast). HSRP : tolérance aux pannes de la passerelle par défaut via IP/MAC virtuelles.</li>
<li>UDP (53) : requête/réponse courte, pas besoin de connexion, plus rapide ; TCP pour les grosses réponses et transferts de zone.</li>
<li>Pour éviter des boucles infinies de messages d'erreur.</li>
<li>Switch (niveau 2) : commute les trames selon la MAC, apprend les MAC sources, un domaine de diffusion par VLAN. Routeur (niveau 3) : route les paquets entre réseaux selon l'IP et sa table de routage, sépare les domaines de diffusion.</li></ol>`}
];
}

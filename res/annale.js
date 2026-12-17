// Annale « SUJET 2025 » (Moodle ITR29 → sujet d'évaluation) — corrigés détaillés
// 解题思路用中文，术语和答卷写法保留法语。图片来自原卷（img/）。
{
const IMG=(f,alt)=>'<p><img src="img/'+f+'.png" alt="'+alt+'" style="max-width:100%;border:1px solid #ccc;border-radius:6px"></p>';
const SRC='<p class="meta">来源：Moodle ITR29 → « sujet d\'évaluation »（SUJET 2025，16 页：QCM 18 题 + Exercice 2/3/4 + Étude de cas Armatis-LC）。卷面没写时长和分值。</p>';

window.REDAC.unshift(
// ─────────────────────────── QCM corrigé
{id:'s25_qcm',c:'adr',t:'★ Sujet 2025 — QCM (18 questions, plusieurs réponses possibles)',q:SRC+`<p>卷面 QCM 是<b>多选</b>（« lesquelles »，可能有多个正确选项）。先自己在纸上写字母，再点「Voir le corrigé」对答案。选项已整理成 a/b/c… 方便对照；第 9 题和第 18 题看上方固定的图。</p><ol><li><b>Modèle OSI : quelles affirmations sont vraies ?</b><br>a) Il comporte 7 couches<br>b) La couche N corrige les erreurs de la couche N+1<br>c) La couche N fournit des services à la couche N+1<br>d) Une couche = un seul protocole<br>e) La couche N utilise les services de la couche N+1</li><li><b>Quels protocoles appartiennent à la couche 4 ?</b><br>a) STP<br>b) ICMP<br>c) UDP<br>d) ARP<br>e) TCP</li><li><b>Que contient l'en-tête UDP ?</b><br>a) Les numéros de ports source et destination<br>b) Les adresses IP<br>c) Les accusés de réception (ACK)<br>d) Les adresses physiques (MAC)<br>e) Le numéro de séquence</li><li><b>Quel protocole évite les tempêtes de diffusion (broadcast storms) ?</b><br>a) HSRP<br>b) RIP<br>c) SFTP<br>d) STP<br>e) NOBROADCAST</li><li><b>Quel protocole assure la tolérance de panne de la passerelle ?</b><br>a) HSRP<br>b) RIP<br>c) BGP<br>d) OSPF<br>e) TCP</li><li><b>Lesquelles sont des adresses de diffusion (broadcast) ?</b><br>a) 192.168.1.255/24<br>b) 192.168.0.255/23<br>c) 192.168.0.31/27<br>d) 192.168.0.63/26</li><li><b>Lesquelles sont des adresses réseau ?</b><br>a) 192.168.1.0/24<br>b) 192.168.1.128/25<br>c) 192.168.1.128/26<br>d) 192.168.1.128/24</li><li><b>Quelle est l'adresse réseau de la machine 192.168.1.66/26 ?</b><br>a) 192.168.1.0/26<br>b) 192.168.1.64/26<br>c) 192.168.1.128/26<br>d) 192.168.1.0/24</li><li><b>HostA (réseau de RouterA) envoie un message à SWITCH_B (réseau de RouterB, voir la figure). Quelles adresses de destination HostA met-il dans le paquet / la trame ?</b><br>a) IP destination = RouterA<br>b) IP destination = SWITCH_B<br>c) MAC destination = SWITCH_B<br>d) MAC destination = RouterA</li><li><b>Quels protocoles permettent un routage dynamique ?</b><br>a) OSPF<br>b) RIP<br>c) HSRP<br>d) TCP</li><li><b>(Même question que la 4) Quel protocole évite les tempêtes de diffusion ?</b><br>a) HSRP<br>b) RIP<br>c) STP<br>d) OSPF</li><li><b>Lesquelles sont des adresses de diffusion ?</b><br>a) 192.168.1.255/24<br>b) 192.168.1.255/16<br>c) 192.168.255.254/16<br>d) 192.168.255.255/16</li><li><b>Lesquelles sont des adresses de diffusion ?</b><br>a) 192.168.0.0/24<br>b) 192.168.1.255/23<br>c) 192.168.0.31/27<br>d) 192.168.255.5/24</li><li><b>Lesquelles sont des adresses réseau ?</b><br>a) 192.168.1.0/24<br>b) 192.168.1.128/24<br>c) 192.168.1.128/26<br>d) 192.168.1.128/8</li><li><b>Lesquelles sont des adresses réseau ?</b><br>a) 192.168.1.0/16<br>b) 192.168.0.0/16<br>c) 10.1.0.0/8<br>d) 10.0.1.0/24</li><li><b>Quelle est l'adresse réseau de la machine 192.168.1.5/23 ?</b><br>a) 192.168.0.0/23<br>b) 192.168.1.0/23<br>c) 192.168.0.0/24<br>d) 192.168.1.0/24</li><li><b>Les caches (ARP, DNS) sont vides. Vous tapez <code>ping www.univ-lille.fr</code>. Quels protocoles votre machine utilise-t-elle ?</b><br>a) ARP<br>b) ICMP<br>c) IP<br>d) DNS<br>e) TCP</li><li><b>Réseau VLAN (voir la figure) : quels ports doivent être configurés en trunk ?</b><br>a) Ports P1 et P2 de SW1<br>b) Port P24 de SW1 (et P24 de SW2)<br>c) Port G0/0 de R1<br>d) Port G0/1 de R1 et G0/1 de R2</li></ol>`+IMG('s25_q9','Q9 HostA SwitchB')+IMG('s25_q18','Q18 VLAN'),
a:`<table><tr><th>Q</th><th>Réponse</th><th>为什么</th></tr><tr><td>1</td><td><b>a, c</b><br><span class="meta">a) Il comporte 7 couches ; c) La couche N fournit des services à la couche N+1</span></td><td>7 层；N 层<b>向 N+1 提供服务</b>，<b>使用 N−1 的服务</b>（e 方向反了）。纠错不是“纠上一层的错”；一层可以有多个协议（TCP 和 UDP 都在第 4 层）。</td></tr><tr><td>2</td><td><b>c, e</b><br><span class="meta">c) UDP ; e) TCP</span></td><td>STP、ARP 是第 2 层（ARP 介于 2/3）；ICMP 是第 3 层（封装在 IP 里）。</td></tr><tr><td>3</td><td><b>a</b><br><span class="meta">a) Les numéros de ports source et destination</span></td><td>UDP 头只有 4 个字段：port src、port dst、longueur、checksum（8 字节）。IP 地址在第 3 层头，ACK/séquence 只有 TCP 有，MAC 在第 2 层。</td></tr><tr><td>4</td><td><b>d</b><br><span class="meta">d) STP</span></td><td>Spanning Tree 阻塞冗余链路，消除二层环路，所以不会有 tempête de diffusion。</td></tr><tr><td>5</td><td><b>a</b><br><span class="meta">a) HSRP</span></td><td>HSRP：虚拟 IP + 虚拟 MAC，主网关挂了由备用接管。RIP/OSPF/BGP 是路由协议。</td></tr><tr><td>6</td><td><b>a, c, d</b><br><span class="meta">a) 192.168.1.255/24 ; c) 192.168.0.31/27 ; d) 192.168.0.63/26</span></td><td>/23 的网络是 192.168.0.0，广播是 192.168.<b>1</b>.255，所以 0.255/23 只是普通主机。/27 块 32：0–31 ✓；/26 块 64：0–63 ✓。</td></tr><tr><td>7</td><td><b>a, b, c</b><br><span class="meta">a) 192.168.1.0/24 ; b) 192.168.1.128/25 ; c) 192.168.1.128/26</span></td><td>128 是 128（/25）和 64（/26）的倍数 ✓；/24 的网络地址第 4 字节必须是 0。</td></tr><tr><td>8</td><td><b>b</b><br><span class="meta">b) 192.168.1.64/26</span></td><td>/26 块 64：0, 64, 128… 66 落在 64–127。</td></tr><tr><td>9</td><td><b>b, d</b><br><span class="meta">b) IP destination = SWITCH_B ; d) MAC destination = RouterA</span></td><td><b>IP 目的 = SWITCH_B</b>（端到端不变），<b>MAC 目的 = RouterA</b>（网关，因为目标在别的网络）。MAC 每跳都换，IP 不换。</td></tr><tr><td>10</td><td><b>a, b</b><br><span class="meta">a) OSPF ; b) RIP</span></td><td>HSRP 是网关冗余，TCP 是传输层。</td></tr><tr><td>11</td><td><b>c</b><br><span class="meta">c) STP</span></td><td>同第 4 题：STP。</td></tr><tr><td>12</td><td><b>a, d</b><br><span class="meta">a) 192.168.1.255/24 ; d) 192.168.255.255/16</span></td><td>/16 的广播是 192.168.255.255；1.255/16 和 255.254/16 都是主机。</td></tr><tr><td>13</td><td><b>b, c</b><br><span class="meta">b) 192.168.1.255/23 ; c) 192.168.0.31/27</span></td><td>1.255/23 = 网络 0.0/23 的广播 ✓；0.31/27 ✓；0.0/24 是网络地址；255.5/24 是主机。</td></tr><tr><td>14</td><td><b>a, c</b><br><span class="meta">a) 192.168.1.0/24 ; c) 192.168.1.128/26</span></td><td>1.128/24 ✗（第 4 字节应为 0）；1.128/8 ✗（/8 的网络应为 192.0.0.0）。</td></tr><tr><td>15</td><td><b>b, d</b><br><span class="meta">b) 192.168.0.0/16 ; d) 10.0.1.0/24</span></td><td>192.168.1.0/16 ✗（应为 192.168.0.0）；10.1.0.0/8 ✗（应为 10.0.0.0）。</td></tr><tr><td>16</td><td><b>a</b><br><span class="meta">a) 192.168.0.0/23</span></td><td>/23：第 3 字节块大小 2，0–1 → 网络 192.168.0.0，广播 192.168.1.255。</td></tr><tr><td>17</td><td><b>a, b, c, d</b><br><span class="meta">a) ARP ; b) ICMP ; c) IP ; d) DNS</span></td><td>先 ARP 找网关的 MAC，再 DNS 解析域名（走 UDP/53），再发 ICMP Echo Request（封装在 IP 里）。<b>没有 TCP</b>。</td></tr><tr><td>18</td><td><b>b, c</b><br><span class="meta">b) Port P24 de SW1 (et P24 de SW2) ; c) Port G0/0 de R1</span></td><td>承载多个 VLAN 的链路才需要 tag：SW1 P24 ↔ SW2 P24（VLAN 10+20），SW1 ↔ <b>R1 G0/0</b>（router-on-a-stick，子接口 802.1Q）。P1/P2/P10/P11 是 access；R1 G0/1–R2 G0/1 是路由链路；R2 G0/0 只有 VLAN 30。</td></tr></table><p class="warn">易错：Q6/Q13 的 /23（广播在 x.1.255）、Q9（MAC 指网关）、Q17（没有 TCP）、Q18（路由器口也要 trunk）。</p>`},

// ─────────────────────────── Ex2 Q1 DHCP
{id:'s25_dhcp',c:'adr',t:'★ Sujet 2025 — Ex.2 Q1 : réservation DHCP (/22)',q:SRC+`<p>Masque <b>255.255.252.0</b>. Toutes les machines en DHCP sauf le serveur DHCP (192.168.4.10). Étendue 192.168.4.100 à 192.168.4.200 · masque 255.255.252.0 · passerelle 192.168.4.254 · DNS1 192.168.4.1 · DNS2 192.168.8.2 · WINS 192.168.4.9.</p>
<p>Pour un serveur SGBD à adresse fixe (réservation), chaque adresse peut-elle être utilisée ? <b>Justifier.</b> 192.168.4.0 · 192.168.4.10 · 192.168.4.100 · 192.168.4.230 · 192.168.4.255 · 192.168.5.0 · 192.168.5.255 · 192.168.8.1</p>`,
a:`<p><b>第一步永远是算出网络范围</b>：/22 → 第 3 字节掩码 252，块 = 4 → 4,5,6,7 属于同一个网络。<br>Réseau <b>192.168.4.0/22</b>，broadcast <b>192.168.7.255</b>，主机 192.168.4.1 → 192.168.7.254。</p>
<table><tr><th>Adresse</th><th>Oui/Non</th><th>Justification（答卷写法）</th></tr>
<tr><td>192.168.4.0</td><td>Non</td><td>Adresse du réseau 192.168.4.0/22.</td></tr>
<tr><td>192.168.4.10</td><td>Non</td><td>Déjà utilisée par le serveur DHCP (conflit d'adresse).</td></tr>
<tr><td>192.168.4.100</td><td>Non</td><td>Dans l'étendue 4.100–4.200 : peut déjà être distribuée à un client → risque de conflit (il faudrait l'exclure de l'étendue).</td></tr>
<tr><td>192.168.4.230</td><td>Oui</td><td>Hôte du réseau, hors étendue, non utilisée.</td></tr>
<tr><td>192.168.4.255</td><td>Oui</td><td>En /22 ce n'est <b>pas</b> le broadcast (bc = 7.255) : hôte valide, hors étendue.</td></tr>
<tr><td>192.168.5.0</td><td>Oui</td><td>Hôte valide en /22 (bits d'hôte pas tous à 0), hors étendue.</td></tr>
<tr><td>192.168.5.255</td><td>Oui</td><td>Hôte valide en /22 (pas tous les bits à 1), hors étendue.</td></tr>
<tr><td>192.168.8.1</td><td>Non</td><td>Autre réseau (192.168.8.0/22) : le serveur ne serait pas dans le réseau des clients.</td></tr></table>
<p>注意：DNS2 = 192.168.8.2 在另一个网络，可以，经网关访问。和课件 p.24（/23 版本）是同一个套路：<b>réseau / broadcast / déjà prise / dans l'étendue / autre réseau</b> 五种"不行"的理由。</p>
<p class="meta">细节：如果老师说的是 Windows DHCP 里真正的"réservation"（MAC→IP 绑定），这个 IP 必须<b>在</b>étendue 内。考试按课件逻辑答"hors étendue"，可以加一句：« ou bien une réservation dans l'étendue liée à l'adresse MAC du serveur ».</p>`},

// ─────────────────────────── Ex2 Q2 VLSM
{id:'s25_vlsm',c:'adr',t:'★ Sujet 2025 — Ex.2 Q2 : plan d\'adressage VLSM 172.32.32.0/24',q:SRC+IMG('s25_ex2','Topologie R1-R6')+`<p>Adresse du site <b>172.32.32.0/24</b>. Besoins (nombre total d'adresses par sous-réseau) : Réseau1 19 · Réseau2 30 · Réseau3 5 · Réseau4 120 · Réseau5 12 · Réseau6 10. Donner pour chaque sous-réseau : adresse, masque, première et dernière adresse. (Le tableau du sujet a <b>12 lignes</b>.)</p>`,
a:`<p><b>关键</b>：表格有 12 行 = 6 个 LAN + <b>6 条路由器之间的链路</b>（R1–R2、R1–R4、R4–R5、R2–R3、R3–R6、R5–R6，虚线）。链路用 /30。R5–ISP 的 195.2.2.0/30 已经给了，不用分。</p>
<p>从大到小：120 → /25（126）；30 → /27（30，刚好）；19 → /27；12 → /28（14）；10 → /28；5 → /29（6）；链路 /30（2）。<br>总量：128+32+32+16+16+8+6×4 = <b>256</b> → 正好填满 /24，说明思路对。</p>
<table><tr><th>Réseau</th><th>Adresse</th><th>Masque</th><th>Première</th><th>Dernière</th><th>(bc)</th></tr>
<tr><td>Réseau4 (120)</td><td>172.32.32.0</td><td>255.255.255.128 (/25)</td><td>.1</td><td>.126</td><td>.127</td></tr>
<tr><td>Réseau2 (30)</td><td>172.32.32.128</td><td>255.255.255.224 (/27)</td><td>.129</td><td>.158</td><td>.159</td></tr>
<tr><td>Réseau1 (19)</td><td>172.32.32.160</td><td>255.255.255.224 (/27)</td><td>.161</td><td>.190</td><td>.191</td></tr>
<tr><td>Réseau5 (12)</td><td>172.32.32.192</td><td>255.255.255.240 (/28)</td><td>.193</td><td>.206</td><td>.207</td></tr>
<tr><td>Réseau6 (10)</td><td>172.32.32.208</td><td>255.255.255.240 (/28)</td><td>.209</td><td>.222</td><td>.223</td></tr>
<tr><td>Réseau3 (5)</td><td>172.32.32.224</td><td>255.255.255.248 (/29)</td><td>.225</td><td>.230</td><td>.231</td></tr>
<tr><td>Lien R1–R2</td><td>172.32.32.232</td><td>255.255.255.252 (/30)</td><td>.233</td><td>.234</td><td>.235</td></tr>
<tr><td>Lien R1–R4</td><td>172.32.32.236</td><td>/30</td><td>.237</td><td>.238</td><td>.239</td></tr>
<tr><td>Lien R4–R5</td><td>172.32.32.240</td><td>/30</td><td>.241</td><td>.242</td><td>.243</td></tr>
<tr><td>Lien R2–R3</td><td>172.32.32.244</td><td>/30</td><td>.245</td><td>.246</td><td>.247</td></tr>
<tr><td>Lien R3–R6</td><td>172.32.32.248</td><td>/30</td><td>.249</td><td>.250</td><td>.251</td></tr>
<tr><td>Lien R5–R6</td><td>172.32.32.252</td><td>/30</td><td>.253</td><td>.254</td><td>.255</td></tr></table>
<p>注意：« nombre total d'adresses » 已经包含网关，所以 30 → /27 刚好够。如果有人把 30 当成"30 台主机+网关"就会要 /26，整个 /24 就放不下了 —— 这也是判断题意的线索。</p>`},

// ─────────────────────────── Ex2 Q3-Q4 IPv6
{id:'s25_v6',c:'ipv6',t:'★ Sujet 2025 — Ex.2 Q3/Q4 : IPv6 compacter / développer',q:SRC+`<p><b>Q3</b> Forme compactée : FC80:0000:0000:0000:00B1:0000:0000:0001 · 2001:0000:0000:0000:0000:0000:0000:0001</p><p><b>Q4</b> Forme expansée : FC80:0B1:0:A1 · 2001:0:0:A01::1</p>`,
a:`<p><b>Q3</b></p><ul><li>FC80:0000:0000:0000:00B1:0000:0000:0001 → <b>FC80::B1:0:0:1</b>（最长的 0 串是第 2–4 块（3 块），用 ::；后面两块 0 写成 0:0；00B1 → B1）</li>
<li>2001:0000:…:0001 → <b>2001::1</b></li></ul>
<p><b>Q4</b></p><ul><li>FC80:0B1:0:A1 → 只有 <b>4 块且没有 ::</b> → <b>adresse incorrecte / impossible à développer</b>（一定要写出理由：IPv6 = 8 blocs，sans « :: » on ne peut pas savoir où placer les zéros）。这是老师故意设的陷阱（课上原话：« vous dites que ça, c'est impossible »）。</li>
<li>2001:0:0:A01::1 → 有 5 块，:: 补 8−5 = 3 块 → <b>2001:0000:0000:0A01:0000:0000:0000:0001</b></li></ul>
<p>另外：FC80 开头属于 FC00::/7 = ULA（adresse unique locale，类似 IPv4 私有地址）。</p>`},

// ─────────────────────────── Ex2 Q5 IPv4 vs IPv6
{id:'s25_v4v6',c:'ipv6',t:'★ Sujet 2025 — Ex.2 Q5 : comparaison IPv4 / IPv6',q:SRC+`<p>Réaliser une comparaison entre les versions 4 et 6 du protocole IP.</p>`,
a:`<p>答卷用表格最清楚（6–8 行足够）：</p>
<table><tr><th>Critère</th><th>IPv4</th><th>IPv6</th></tr>
<tr><td>Taille d'adresse</td><td>32 bits (≈ 4,3 milliards) — pénurie → NAT</td><td>128 bits (2¹²⁸) — plus besoin de NAT</td></tr>
<tr><td>Notation</td><td>décimal pointé, 4 octets</td><td>hexadécimal, 8 blocs de 16 bits, simplification (0 de tête, ::)</td></tr>
<tr><td>Masque</td><td>masque décimal ou /n</td><td>préfixe /n uniquement (souvent /64 pour un LAN, /48 pour un site)</td></tr>
<tr><td>Diffusion</td><td>broadcast</td><td><b>pas de broadcast</b> : multicast (FF02::1 tous les nœuds, FF02::2 routeurs) et anycast</td></tr>
<tr><td>Résolution MAC</td><td>ARP (broadcast)</td><td>NDP / ICMPv6 : NS / NA vers multicast solicited-node</td></tr>
<tr><td>Configuration auto</td><td>DHCP (ou APIPA 169.254)</td><td>SLAAC (RS/RA + EUI-64 ou aléatoire) et/ou DHCPv6 ; lien-local FE80::/10 toujours présente</td></tr>
<tr><td>En-tête</td><td>20 à 60 octets, checksum, fragmentation par les routeurs, options</td><td>40 octets fixes, simplifié, pas de checksum, fragmentation par la source seulement, en-têtes d'extension ; Hop Limit (= TTL), Flow Label</td></tr>
<tr><td>Sécurité</td><td>IPsec optionnel</td><td>IPsec prévu dans la norme</td></tr>
<tr><td>Types d'adresses</td><td>publiques / privées (RFC 1918), 127/8</td><td>global unicast 2000::/3, ULA FC00::/7, lien-local FE80::/10, ::1, FF00::/8</td></tr>
<tr><td>DNS</td><td>enregistrement A</td><td>enregistrement AAAA</td></tr></table>
<p>结论句：IPv6 résout la pénurie d'adresses, simplifie l'en-tête (routage plus rapide) et l'autoconfiguration ; IPv4 reste majoritaire → cohabitation (double pile, tunnels).</p>`},

// ─────────────────────────── Ex3 routing tables
{id:'s25_rt',c:'rout',t:'★ Sujet 2025 — Ex.3 : tables de routage PIX-Firewall et commutateur niveau 3',q:SRC+IMG('s25_ex3','Exercice 3')+`<p>Donner les tables de routage du « Routeur PIX-FireWall » (relie l'entreprise à Internet) et du routeur central « Commutateur niveau 3 ».</p>
<p>Lecture du schéma : PIX : 213.30.180.97 (réseau public 213.30.180.96/28, vers modem/Internet), 10.50.1.1 (DMZ 10.50.1.0/24), 172.16.0.1 (VLAN 6 172.16.0.0/24). Commutateur N3 : 172.16.0.254 (VLAN 6), 192.168.4.30 (VLAN 4 192.168.4.0/27), 192.168.5.62 (VLAN 5 192.168.5.0/26), 192.168.1.30 (VLAN 1 192.168.1.0/27), 192.168.7.14 (VLAN 7 192.168.7.0/28), 192.168.3.126 (VLAN 3 192.168.3.0/25), 192.168.2.30 (VLAN 2 192.168.2.0/27).</p>`,
a:`<p><b>思路</b>：① 每台设备先写直连网络；② 远程网络 → 下一跳 = 邻居在<b>共同网络</b>上的地址；③ 去 Internet 的用默认路由。commutateur N3 只有一个出口 → 除了直连全部默认路由给 PIX。</p>
<p><b>Routeur PIX-Firewall</b></p>
<table><tr><th>Réseau</th><th>Masque</th><th>Passerelle (next hop)</th><th>Interface</th></tr>
<tr><td>213.30.180.96</td><td>255.255.255.240</td><td>directement connecté</td><td>213.30.180.97 (outside)</td></tr>
<tr><td>10.50.1.0</td><td>255.255.255.0</td><td>directement connecté</td><td>10.50.1.1 (DMZ)</td></tr>
<tr><td>172.16.0.0</td><td>255.255.255.0</td><td>directement connecté</td><td>172.16.0.1 (inside)</td></tr>
<tr><td>192.168.1.0</td><td>255.255.255.224</td><td>172.16.0.254</td><td>172.16.0.1</td></tr>
<tr><td>192.168.2.0</td><td>255.255.255.224</td><td>172.16.0.254</td><td>172.16.0.1</td></tr>
<tr><td>192.168.3.0</td><td>255.255.255.128</td><td>172.16.0.254</td><td>172.16.0.1</td></tr>
<tr><td>192.168.4.0</td><td>255.255.255.224</td><td>172.16.0.254</td><td>172.16.0.1</td></tr>
<tr><td>192.168.5.0</td><td>255.255.255.192</td><td>172.16.0.254</td><td>172.16.0.1</td></tr>
<tr><td>192.168.7.0</td><td>255.255.255.240</td><td>172.16.0.254</td><td>172.16.0.1</td></tr>
<tr><td>0.0.0.0</td><td>0.0.0.0</td><td>routeur/modem du FAI (adresse dans 213.30.180.96/28, non indiquée)</td><td>213.30.180.97</td></tr></table>
<p>加分写法：6 条 192.168.x 路由可以<b>汇总</b>成一条 <b>192.168.0.0 / 255.255.248.0 (/21) via 172.16.0.254</b>（覆盖 192.168.0.0–7.255）。</p>
<p><b>Commutateur niveau 3</b></p>
<table><tr><th>Réseau</th><th>Masque</th><th>Passerelle</th><th>Interface</th></tr>
<tr><td>172.16.0.0</td><td>255.255.255.0</td><td>connecté</td><td>172.16.0.254 (VLAN 6)</td></tr>
<tr><td>192.168.1.0</td><td>255.255.255.224</td><td>connecté</td><td>192.168.1.30 (VLAN 1)</td></tr>
<tr><td>192.168.2.0</td><td>255.255.255.224</td><td>connecté</td><td>192.168.2.30 (VLAN 2)</td></tr>
<tr><td>192.168.3.0</td><td>255.255.255.128</td><td>connecté</td><td>192.168.3.126 (VLAN 3)</td></tr>
<tr><td>192.168.4.0</td><td>255.255.255.224</td><td>connecté</td><td>192.168.4.30 (VLAN 4)</td></tr>
<tr><td>192.168.5.0</td><td>255.255.255.192</td><td>connecté</td><td>192.168.5.62 (VLAN 5)</td></tr>
<tr><td>192.168.7.0</td><td>255.255.255.240</td><td>connecté</td><td>192.168.7.14 (VLAN 7)</td></tr>
<tr><td>10.50.1.0 (DMZ)</td><td>255.255.255.0</td><td>172.16.0.1</td><td>172.16.0.254</td></tr>
<tr><td>0.0.0.0</td><td>0.0.0.0</td><td>172.16.0.1</td><td>172.16.0.254</td></tr></table>
<p>DMZ 那行可省（默认路由已覆盖），写上更清楚。注意每个 VLAN 的网关都是该网段的<b>最后一个可用地址</b>（.30 = /27 的最后，.62 = /26，.14 = /28，.126 = /25）—— 可以用来反推掩码。</p>`},

// ─────────────────────────── Ex4 Q1 OSPF
{id:'s25_ospf',c:'dyn',t:'★ Sujet 2025 — Ex.4 Q1 : routage adaptatif avec liaisons de secours',q:SRC+IMG('s25_ex4q1','Exercice 4')+`<p>Deux liaisons de secours (LS, 4 Mbps : R1–R3 et R3–R6) ; les autres liaisons (LP) à 128 Mbps. L'administrateur veut un routage <b>adaptatif</b>. Proposer une solution et la justifier (pas de configuration demandée).</p>`,
a:`<p><b>Réponse : OSPF</b>（routage dynamique à état de liens）。</p>
<ul><li><b>为什么不是 RIP</b>：RIP 的 métrique = nombre de sauts，不看带宽。R1→R3 直接走 LS 是 1 跳，走 R1→R2→R3（LP）是 2 跳 → RIP 会选<b>慢的 4 Mbps 备用链路</b>，正好违背设计。另外 RIP 收敛慢（30 s 更新、holddown），最多 15 跳。</li>
<li><b>OSPF</b> : métrique = <b>coût = bande passante de référence / débit</b> → LP（128 Mbps）成本低，LS（4 Mbps）成本高 → 正常时走 LP；LP 断了，OSPF 自动重新计算（SPF / Dijkstra），流量切到 LS = 真正的 adaptatif。收敛快（hello 10 s、只发变化 LSA），支持 VLSM/CIDR，按 area 分层可扩展。</li>
<li>细节加分：默认参考带宽 100 Mbps → 128 Mbps 和 1 Gbps 都算 cost 1，建议在所有路由器上改 <code>auto-cost reference-bandwidth</code>（如 1000 → LP≈7，LS=250），或用 <code>ip ospf cost</code> 手动给 LS 一个大成本；串口要设 <code>bandwidth</code>。</li></ul>
<p>答卷一句话：« Je propose OSPF : protocole à état de liens dont la métrique (coût) dépend du débit ; les LP à 128 Mbps seront préférées, les LS à 4 Mbps ne seront utilisées qu'en cas de panne, avec une convergence rapide. RIP compte les sauts et choisirait la LS R1–R3 (1 saut). »</p>`},

// ─────────────────────────── Ex4 Q2 VLAN
{id:'s25_vlan',c:'lan',t:'★ Sujet 2025 — Ex.4 Q2 : nouveau bâtiment, deux réseaux répartis → VLAN',q:SRC+IMG('s25_ex4q2','Nouveau bâtiment')+`<p>Nouveau réseau 192.168.6.0/24 (production). Administratif et serveurs restent en 192.168.3.0/24. Les deux catégories sont réparties dans les deux bâtiments (1 switch par bâtiment, liaison FO entre eux, R4 relié au switch de l'ancien bâtiment par un seul câble). Modifications à apporter aux <b>commutateurs</b> et au <b>routeur R4</b> (description, pas de commandes).</p>`,
a:`<p><b>思路</b>：两个 IP 网络混在两栋楼的同一组交换机上 → 必须用 <b>VLAN</b> 隔离；R4 只有一根线 → <b>router-on-a-stick</b>。</p>
<p><b>Commutateurs (les deux)</b></p><ul>
<li>Créer les mêmes VLAN sur les deux switchs : ex. <b>VLAN 10 ADMIN</b> (192.168.3.0/24) et <b>VLAN 20 PROD</b> (192.168.6.0/24).</li>
<li>Ports des postes en <b>mode access</b> dans le VLAN de leur service (serveurs → VLAN 10).</li>
<li>Lien entre les deux bâtiments (FO) en <b>trunk 802.1Q</b> (transporte VLAN 10 et 20).</li>
<li>Port du switch de l'ancien bâtiment vers R4 en <b>trunk 802.1Q</b>.</li>
<li>(Option) VTP pour propager les VLAN, VLAN natif, adresse de gestion.</li></ul>
<p><b>Routeur R4</b></p><ul>
<li>Interface LAN : supprimer l'adresse IP de l'interface physique, créer <b>deux sous-interfaces</b> encapsulées 802.1Q : .10 (VLAN 10) = <b>192.168.3.1/24</b> (passerelle actuelle gardée), .20 (VLAN 20) = <b>192.168.6.1/24</b>.</li>
<li>Annoncer 192.168.6.0/24 dans le protocole de routage (OSPF : ajouter le réseau) pour que les autres sites le connaissent ; adapter ACL/NAT éventuels.</li>
<li>Relais DHCP sur la sous-interface 20 (voir Q3).</li></ul>`},

// ─────────────────────────── Ex4 Q3 DHCP + relais
{id:'s25_relay',c:'lan',t:'★ Sujet 2025 — Ex.4 Q3 : DHCP après restructuration (+ relais)',q:SRC+`<p>Serveurs 192.168.3.3 à 192.168.3.8. Avant : DHCP 192.168.3.3, pool 192.168.3.100–199, masque 255.255.255.0, passerelle 192.168.3.1, DNS 192.168.3.4.</p><p>1. Modifications de la configuration DHCP pour la nouvelle organisation. 2. Faut-il des services supplémentaires pour l'attribution automatique ?</p>`,
a:`<p><b>1.</b> 保留原有 étendue（VLAN ADMIN 192.168.3.0/24 不变），<b>新增一个 étendue</b> 给 production：</p>
<table><tr><th></th><th>Étendue ADMIN (inchangée)</th><th>Nouvelle étendue PROD</th></tr>
<tr><td>Pool</td><td>192.168.3.100 – 192.168.3.199</td><td>192.168.6.100 – 192.168.6.199 (par ex.)</td></tr>
<tr><td>Masque</td><td>255.255.255.0</td><td>255.255.255.0</td></tr>
<tr><td>Passerelle</td><td>192.168.3.1</td><td><b>192.168.6.1</b> (sous-interface R4)</td></tr>
<tr><td>DNS</td><td>192.168.3.4</td><td>192.168.3.4 (même serveur, joignable via R4)</td></tr></table>
<p>可以顺便把原 pool 缩小（admin 人少了），但不是必须。</p>
<p><b>2. Oui : un agent relais DHCP</b>（relais DHCP / <code>ip helper-address 192.168.3.3</code>）sur la sous-interface VLAN 20 de R4. Raison : le DHCPDISCOVER est un <b>broadcast</b> (255.255.255.255) qui ne traverse pas le routeur ; le serveur est dans l'autre VLAN. Le relais transforme le broadcast en unicast vers 192.168.3.3 et indique le réseau d'origine (giaddr = 192.168.6.1) pour que le serveur choisisse la bonne étendue.<br>(Alternative : carte du serveur en trunk avec une IP dans chaque VLAN.)</p>`},

// ─────────────────────────── Ex4 Q4 HSRP
{id:'s25_hsrp',c:'lan',t:'★ Sujet 2025 — Ex.4 Q4 : second routeur d\'accès → HSRP',q:SRC+IMG('s25_ex4q4','Second routeur')+`<p>Un second routeur (192.168.3.2 et 192.168.6.2) est connecté à la seconde liaison. Configurations à mettre en place et modifications des autres services (pas de commandes).</p>`,
a:`<p><b>Sur les deux routeurs : HSRP</b>（一个 VLAN 一个组）</p><ul>
<li>Nouveau routeur : port vers le switch en trunk, sous-interfaces 802.1Q .10 = 192.168.3.2/24, .20 = 192.168.6.2/24 ; routage (OSPF) sur sa liaison WAN ; relais DHCP (<code>ip helper-address 192.168.3.3</code>) sur la sous-interface 20 aussi.</li>
<li>Groupe HSRP VLAN 10 et groupe HSRP VLAN 20 avec une <b>adresse IP virtuelle</b> par VLAN（+ MAC virtuelle automatique）。</li>
<li>Ancien routeur = <b>actif</b> (priorité plus haute, ex. 110) avec <b>preempt</b> ; nouveau = standby (100). <b>Track</b> de l'interface WAN : si la liaison tombe, la priorité baisse et le standby devient actif.</li></ul>
<p><b>IP virtuelle — deux façons</b>（写一种并说明后果）：</p><ul>
<li>(a) Virtuelle = <b>192.168.3.1 / 192.168.6.1</b>（客户端网关不用改），ancien routeur reçoit une nouvelle adresse réelle (ex. .252) ;</li>
<li>(b) Virtuelle = nouvelle adresse (ex. <b>192.168.3.254 / 192.168.6.254</b>) → <b>modifier l'option passerelle (003) des deux étendues DHCP</b> et la passerelle des serveurs à IP fixe (3.3 à 3.8).</li></ul>
<p>Autres services : DHCP (passerelle si cas b), routage dynamique sur le nouveau routeur, switch (port trunk), éventuels NAT/ACL identiques sur les deux routeurs.</p>`},

// ─────────────────────────── Étude de cas M1-M2
{id:'s25_cas1',c:'dns',t:'★ Sujet 2025 — Étude de cas Armatis-LC : Missions 1 (IPv6) et 2 (DNS AAAA)',q:SRC+IMG('s25_a1','Document A1')+`<p>Serveurs (Document A2) : ns1 94.125.168.129/25, 2001:52d9:1000:510::1/64, fe80::ca0a:a9ff:fec8:e8b4/64, ::1/128 · ns2 .130, 510::2, fe80::…:e8b5 · Web1 .131, 510::3 · Web2 .132, 510::4. Firewall : 94.125.168.126/30 et 2001:52d9:1000:500::ffff/64 côté R1 (R1 = .125/30, 500::1/64) ; VLAN 50 : 94.125.168.254/25 et 2001:52d9:1000:510::7e/64.</p>
<p><b>M1.1</b> Adresse IPv4 du réseau Firewall BDN – BDN R1. <b>M1.2</b> a) adresses IPv6 expansées du serveur DNS ; b) adresse réseau globale IPv6 du DNS ; c) les deux interfaces IPv6 du firewall sont-elles dans le même réseau ?</p>
<p><b>M2</b> Zone db.armatis-lc.com (SOA serial 2017060101 ; www IN A 94.125.168.131 et .132 en round-robin ; extranet IN CNAME www). Les deux serveurs web doivent répondre en IPv6 par leur FQDN : quelles entrées ajouter ?</p>`,
a:`<p><b>M1.1</b> .125/30 和 .126/30：/30 块 4 → 124–127 → <b>94.125.168.124/30</b>（masque 255.255.255.252）。</p>
<p><b>M1.2 a)</b>（ns1，maître）</p><ul>
<li>Global : <code>2001:52d9:1000:0510:0000:0000:0000:0001</code></li>
<li>Lien-local : <code>fe80:0000:0000:0000:ca0a:a9ff:fec8:e8b4</code></li>
<li>Bouclage : <code>0000:0000:0000:0000:0000:0000:0000:0001</code></li></ul>
<p>（ns2 同理：…:0510:0000:0000:0000:0002 和 fe80:…:fec8:e8b5。注意 510 要补成 <b>0510</b>。lien-local 里的 ff:fe 说明是 EUI-64 生成的。）</p>
<p><b>b)</b> /64 → 保留前 4 块 → <b>2001:52d9:1000:510::/64</b>。</p>
<p><b>c) Non.</b> 两个 /64 前缀：2001:52d9:1000:<b>0500</b>::/64 和 2001:52d9:1000:<b>0510</b>::/64，第 4 块不同 → 两个不同的网络（正常：防火墙是路由器，每个接口一个网络）。</p>
<p><b>M2</b> 加 <b>AAAA</b> 记录（IPv6 对应 A）：</p>
<pre>www.armatis-lc.com.   IN  AAAA  2001:52d9:1000:510::3
www.armatis-lc.com.   IN  AAAA  2001:52d9:1000:510::4</pre>
<p>两条 AAAA 同名 → IPv6 下也是 round-robin。extranet 是 CNAME 指向 www → <b>自动</b>继承 AAAA，不用改。加分：ns1/ns2 也加 AAAA（510::1、510::2）；<b>修改后 Serial 加 1</b>（2017060101 → 2017060102），否则 secondaire（ns2）不会做 transfert de zone。</p>
<p class="meta">卷面第一段示例写成 « www IN CNAME www » 是笔误：CNAME 不能指向自己，也不能和同名的 A 记录共存。</p>`},

// ─────────────────────────── Étude de cas M3-M5
{id:'s25_cas2',c:'rout',t:'★ Sujet 2025 — Étude de cas Armatis-LC : Missions 3 (routes), 4 (tolérance), 5 (VLAN + DHCP)',q:SRC+IMG('s25_a1bis','Document A1-bis')+`<p><b>M3</b> OSPF peut tomber : donner la table de routage statique du Firewall BDN (Document A1 : R1 .125/30 vers Internet ; Firewall .126/30 et .254/25 dans le VLAN 50 DMZ 94.125.168.128/25 ; routeur MPLS BDN R2 94.125.168.253/25 vers le WAN MPLS 172.16.0.0/16).</p>
<p><b>M4</b> Un second routeur « BDN R1-bis » est relié à la liaison de secours Internet. Actions (sans commandes) pour tolérer la panne de R1 ou R1-bis.</p>
<p><b>M5</b> Nouveau réseau « Plateau technique » (35 postes dans le texte, 30 sur le schéma) relié au switch de la DMZ (A1-bis). a) Ports à tagger (802.1Q). b) DHCP sur 94.125.168.129 : réseau 192.168.1.0/24, adressage suffisant pour 30 postes, passerelle = dernière adresse possible, DNS internes. Proposer la configuration et les services supplémentaires.</p>`,
a:`<p><b>M3 — Table du Firewall BDN</b></p>
<table><tr><th>Réseau</th><th>Masque</th><th>Passerelle</th><th>Interface</th></tr>
<tr><td>94.125.168.124</td><td>255.255.255.252</td><td>connecté</td><td>94.125.168.126</td></tr>
<tr><td>94.125.168.128</td><td>255.255.255.128</td><td>connecté</td><td>94.125.168.254 (VLAN 50)</td></tr>
<tr><td>172.16.0.0</td><td>255.255.0.0</td><td>94.125.168.253 (BDN R2)</td><td>94.125.168.254</td></tr>
<tr><td>0.0.0.0</td><td>0.0.0.0</td><td>94.125.168.125 (BDN R1)</td><td>94.125.168.126</td></tr></table>
<p>IPv6（加分）：2001:52d9:1000:500::/64 et 510::/64 connectés ; ::/0 via 2001:52d9:1000:500::1。</p>
<p><b>M4 — Tolérance de panne (R1 / R1-bis)</b></p><ul>
<li>Relier R1, R1-bis et le firewall par un <b>commutateur</b> sur le segment firewall–routeurs.</li>
<li>Le /30 n'a que 2 adresses : il en faut 4 (R1, R1-bis, IP virtuelle, firewall) → <b>réadresser en /29</b>, ex. 94.125.168.120/29 (et un /64 IPv6 existe déjà).</li>
<li>Configurer <b>HSRP</b> (ou VRRP) sur R1 et R1-bis : même groupe, <b>adresse IP virtuelle</b> (IPv4 + IPv6), R1 priorité haute + preempt, <b>track</b> de l'interface Internet (fibre principale / secours).</li>
<li>Firewall : route par défaut vers l'<b>IP virtuelle</b> (plus vers .125). Routes de retour vers 94.125.168.128/25 et 172.16/16 sur R1-bis comme sur R1 ; NAT/ACL identiques.</li></ul>
<p><b>M5 a) Ports à tagger</b> : le lien switch DMZ ↔ switch Plateau technique (aux <b>deux extrémités</b>), car le switch DMZ transporte maintenant VLAN 50 + nouveau VLAN (ex. VLAN 60) ; et le port du switch DMZ vers le <b>firewall</b> (le firewall route le nouveau VLAN par une sous-interface 802.1Q). Ports des postes et des serveurs = access.</p>
<p><b>M5 b) DHCP</b> — 选掩码：30 postes + 1 passerelle = 31 adresses &gt; 30 (/27) → <b>/26</b>（62 主机，也覆盖文字里的 35 postes）。</p>
<table><tr><th>Paramètre</th><th>Valeur</th></tr>
<tr><td>Réseau / masque</td><td>192.168.1.0 / 255.255.255.192 (/26)</td></tr>
<tr><td>Étendue</td><td>192.168.1.1 – 192.168.1.61 (ou .10–.61 en gardant des fixes)</td></tr>
<tr><td>Passerelle (003)</td><td><b>192.168.1.62</b> (dernière adresse utilisable ; bc = .63)</td></tr>
<tr><td>DNS (006)</td><td>94.125.168.129 et 94.125.168.130 (ns1/ns2 internes)</td></tr>
<tr><td>Domaine / bail</td><td>armatis-lc.com · ex. 8 jours</td></tr></table>
<p>（如果坚持 /27：pool .1–.29 + passerelle .30 只有 29 个可分配地址 &lt; 30 postes → 不够，所以要说明为什么选 /26。）</p>
<p><b>Services supplémentaires</b> : le serveur DHCP (94.125.168.129) est dans un autre réseau → <b>agent relais DHCP</b> (ip helper-address 94.125.168.129) sur l'interface passerelle 192.168.1.62 (sous-interface du firewall), et autoriser DHCP (UDP 67/68) dans les règles du firewall ; créer le VLAN et la sous-interface ; (option) NAT pour l'accès Internet de 192.168.1.0/26.</p>`}
);

// ─────────────────────────── QCM du sujet → banque QCM (o[0] = bonne réponse)
const T='[Sujet 2025] ';
window.QUESTIONS.push(
{c:'proto',q:T+"Modèle OSI — affirmations vraies ? (1) 7 couches (2) N corrige les erreurs de N+1 (3) N fournit des services à N+1 (4) une couche = un seul protocole (5) N utilise les services de N+1",o:["1 et 3","1, 3 et 5","1 seulement","1, 2 et 3"],e:"N 层向 N+1 提供服务，使用 N−1 的服务（5 方向反了）。一层可以有多个协议。"},
{c:'transp',q:T+"Protocoles de la couche 4 parmi STP, ICMP, UDP, ARP, TCP :",o:["UDP et TCP","ICMP, UDP et TCP","UDP seulement","TCP, ARP et UDP"],e:"ICMP 是 3 层（封装在 IP 里），ARP/STP 是 2 层。"},
{c:'transp',q:T+"Que contient l'en-tête UDP (couche 4) ?",o:["Les numéros de ports source et destination","Les ports et les adresses IP","Les ports, les ACK et le n° de séquence","Les adresses physiques"],e:"UDP 头 8 字节：port src、port dst、longueur、checksum。ACK/séquence 是 TCP 的。"},
{c:'lan',q:T+"Quel protocole évite les tempêtes de diffusion dans un réseau commuté ?",o:["STP","HSRP","RIP","NOBROADCAST"],e:"STP 阻塞冗余端口，消除二层环路。"},
{c:'lan',q:T+"Quel protocole assure la tolérance aux pannes de la passerelle dans un LAN ?",o:["HSRP","OSPF","BGP","RIP"],e:"HSRP：IP/MAC 虚拟，Active/Standby。"},
{c:'adr',q:T+"Adresses de diffusion parmi : 192.168.1.255/24 · 192.168.0.255/23 · 192.168.0.31/27 · 192.168.0.63/26",o:["192.168.1.255/24, 192.168.0.31/27 et 192.168.0.63/26","Les quatre","192.168.1.255/24 et 192.168.0.255/23","192.168.0.31/27 seulement"],e:"0.255/23 是主机（/23 的 bc 是 1.255）。"},
{c:'adr',q:T+"Adresses réseau parmi : 192.168.1.0/24 · 192.168.1.128/25 · 192.168.1.128/26 · 192.168.1.128/24",o:["Les trois premières","Les quatre","192.168.1.0/24 et 192.168.1.128/25","192.168.1.0/24 seulement"],e:"128 是 /25、/26 块的倍数；/24 时第 4 字节必须为 0。"},
{c:'adr',q:T+"Adresse réseau de la machine 192.168.1.66/26 ?",o:["192.168.1.64/26","192.168.1.0/26","192.168.1.128/26","192.168.1.0/24"],e:"/26 块 64 → 64–127。"},
{c:'proto',q:T+"HostA (LAN de RouterA) envoie un message à SWITCH_B (LAN distant de RouterB). Adressage généré par HostA ?",o:["IP destination = SWITCH_B, MAC destination = RouterA","IP destination = RouterA, MAC destination = SWITCH_B","IP et MAC destination = SWITCH_B","IP et MAC destination = RouterA"],e:"IP 端到端不变；MAC 是下一跳（网关）。"},
{c:'dyn',q:T+"Protocoles utilisables pour un routage dynamique : OSPF, RIP, HSRP, TCP ?",o:["OSPF et RIP","OSPF, RIP et HSRP","OSPF seulement","RIP et TCP"],e:"HSRP = redondance de passerelle, TCP = transport。"},
{c:'adr',q:T+"Adresses de diffusion : 192.168.1.255/24 · 192.168.1.255/16 · 192.168.255.254/16 · 192.168.255.255/16",o:["192.168.1.255/24 et 192.168.255.255/16","192.168.1.255/24 et 192.168.1.255/16","Les quatre","192.168.255.255/16 seulement"],e:"/16 的 bc = 192.168.255.255。"},
{c:'adr',q:T+"Adresses de diffusion : 192.168.0.0/24 · 192.168.1.255/23 · 192.168.0.31/27 · 192.168.255.5/24",o:["192.168.1.255/23 et 192.168.0.31/27","192.168.0.31/27 seulement","192.168.1.255/23 seulement","192.168.0.0/24 et 192.168.0.31/27"],e:"192.168.0.0/23 → bc 192.168.1.255 ✓；0.31/27 ✓。"},
{c:'adr',q:T+"Adresses réseau : 192.168.1.0/24 · 192.168.1.128/24 · 192.168.1.128/26 · 192.168.1.128/8",o:["192.168.1.0/24 et 192.168.1.128/26","192.168.1.0/24 seulement","Les quatre","192.168.1.128/24 et 192.168.1.128/26"],e:"/8 的网络是 192.0.0.0；/24 的是 1.0。"},
{c:'adr',q:T+"Adresses réseau : 192.168.1.0/16 · 192.168.0.0/16 · 10.1.0.0/8 · 10.0.1.0/24",o:["192.168.0.0/16 et 10.0.1.0/24","192.168.1.0/16 et 10.1.0.0/8","Les quatre","192.168.0.0/16 seulement"],e:"192.168.1.0/16 → 应为 192.168.0.0；10.1.0.0/8 → 应为 10.0.0.0。"},
{c:'adr',q:T+"Adresse réseau de la machine 192.168.1.5/23 ?",o:["192.168.0.0/23","192.168.1.0/23","192.168.0.0/24","192.168.1.0/24"],e:"/23 块 2（第 3 字节）→ 0–1。"},
{c:'proto',q:T+"Caches vides, ping www.univ-lille.fr : quelles trames/paquets votre machine émet-elle ?",o:["ARP, ICMP, IP et DNS (pas de TCP)","ICMP et IP seulement","ARP, ICMP, IP, DNS et TCP","DNS et ICMP seulement"],e:"DNS 走 UDP，ping 走 ICMP；先 ARP 找网关/DNS 的 MAC。"},
{c:'lan',q:T+"Schéma VLAN (SW1 : P1,P2 VLAN10, P10 VLAN20, P24 vers SW2, lien vers R1 G0/0 ; SW2 : P10 VLAN20, P11 VLAN10 ; R1 G0/1–R2 G0/1 ; R2 G0/0 vers VLAN 30). Ports à mettre en trunk parmi les propositions ?",o:["Port 24 de SW1 et G0/0 de R1","Ports 1 et 2 de SW1","Port 24 de SW1 seulement","G0/0 de R1, G0/1 de R1 et G0/0 de R2"],e:"多 VLAN 经过的链路才 tag：SW1–SW2、SW1–R1（router-on-a-stick）。"},
{c:'ipv6',q:T+"Forme compactée de FC80:0000:0000:0000:00B1:0000:0000:0001 ?",o:["FC80::B1:0:0:1","FC80::B1::1","FC80:0:0:0:B1::1","FC8::B1:0:0:1"],e:"最长 0 串（3 块）用 ::；只能一次。"},
{c:'ipv6',q:T+"Forme expansée de FC80:0B1:0:A1 ?",o:["Impossible : 4 blocs sans « :: », adresse mal formée","FC80:00B1:0000:00A1:0000:0000:0000:0000","FC80:0000:0000:0000:0000:00B1:0000:00A1","FC80:0B10:0000:A100"],e:"IPv6 必须 8 块，没有 :: 就不知道 0 补在哪。"},
{c:'dns',q:T+"Pour que www.armatis-lc.com réponde en IPv6 (Web1 2001:52d9:1000:510::3, Web2 …::4), on ajoute dans la zone :",o:["Deux enregistrements AAAA pour www (un par serveur) et on incrémente le Serial du SOA","Deux enregistrements A6 et un PTR","Un CNAME www6 vers www","Un enregistrement MX pour chaque serveur"],e:"AAAA = IPv6；同名两条 = round-robin；extranet（CNAME）自动继承；Serial +1 让 secondaire 同步。"},
{c:'ipv6',q:T+"Les interfaces 2001:52d9:1000:500::ffff/64 et 2001:52d9:1000:510::7e/64 du firewall sont-elles dans le même réseau ?",o:["Non : préfixes /64 différents (…:0500:: et …:0510::)","Oui : les 48 premiers bits sont identiques","Oui : même firewall donc même réseau","Non : ::ffff est une adresse de diffusion"],e:"/64 比较前 4 块，第 4 块 0500 ≠ 0510。"},
{c:'rout',q:T+"Pourquoi OSPF plutôt que RIP quand des liaisons de secours lentes (4 Mbps) coexistent avec des liaisons à 128 Mbps ?",o:["La métrique OSPF (coût) dépend du débit ; RIP compte les sauts et pourrait préférer la liaison lente","RIP ne supporte pas les liaisons série","OSPF n'utilise jamais les liaisons de secours","RIP est un protocole à état de liens"],e:"RIP：R1→R3 走 LS = 1 跳 < 走 LP 的 2 跳 → 选错。"},
{c:'lan',q:T+"Un poste du VLAN production (192.168.6.0/24) n'obtient pas d'adresse alors que le serveur DHCP (192.168.3.3) a bien une étendue pour 192.168.6.0. Il manque :",o:["Un relais DHCP (ip helper-address 192.168.3.3) sur la sous-interface VLAN 20 du routeur","Une route par défaut sur le poste","Un enregistrement PTR","Le protocole STP"],e:"DISCOVER 是广播，过不了路由器。"},
{c:'adr',q:T+"DHCP pour un nouveau réseau 192.168.1.0/24 : 30 postes, passerelle = dernière adresse possible. Masque et passerelle ?",o:["255.255.255.192 et 192.168.1.62","255.255.255.224 et 192.168.1.30","255.255.255.224 et 192.168.1.31","255.255.255.0 et 192.168.1.254"],e:"30 postes + passerelle = 31 > 30 → /26 ；.63 是 bc，最后可用 .62。"},
{c:'rout',q:T+"Réseau du lien Firewall (94.125.168.126/30) – routeur R1 (94.125.168.125/30) ?",o:["94.125.168.124/30","94.125.168.125/30","94.125.168.120/30","94.125.168.128/30"],e:"/30 块 4：124–127。"}
);
}

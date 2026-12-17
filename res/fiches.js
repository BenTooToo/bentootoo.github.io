// Fiches de révision Réseaux — 中文讲解，术语保留法语
window.FICHES = {
adr:`
<p class="lead">必考计算题。xlsx 里那份打过分的测验（Sujet 1：10.0.0.0 切 16 个子网，192.168.254.0 切 4 个子网）每行给 1 分：réseau、masque、début、fin、broadcast 各 0.25 分。<b>考试不能用计算器</b>（04 [0:33:09]），所以要会心算。</p>
<h4>方法：块大小（pas / nombre magique）</h4>
<ol>
<li>找到“有意思的字节”（掩码不是 255 也不是 0 的那个字节）。</li>
<li>块大小 = 256 − 该字节的掩码值。例：/20 → 255.255.<b>240</b>.0 → 块 = 16。</li>
<li>réseau = 该字节向下取到块大小的倍数；broadcast = 下一个块 − 1（后面的字节全 255）。</li>
<li>第一可用 = réseau + 1；最后可用 = broadcast − 1；可用主机数 = 2<sup>h</sup> − 2（h = host 位数）。</li>
</ol>
<table><tr><th>/</th><th>掩码最后字节</th><th>块</th><th>主机</th><th>wildcard</th></tr>
<tr><td>/24</td><td>0 (255.255.255.0)</td><td>256</td><td>254</td><td>0.0.0.255</td></tr>
<tr><td>/25</td><td>128</td><td>128</td><td>126</td><td>0.0.0.127</td></tr>
<tr><td>/26</td><td>192</td><td>64</td><td>62</td><td>0.0.0.63</td></tr>
<tr><td>/27</td><td>224</td><td>32</td><td>30</td><td>0.0.0.31</td></tr>
<tr><td>/28</td><td>240</td><td>16</td><td>14</td><td>0.0.0.15</td></tr>
<tr><td>/29</td><td>248</td><td>8</td><td>6</td><td>0.0.0.7</td></tr>
<tr><td>/30</td><td>252</td><td>4</td><td>2</td><td>0.0.0.3</td></tr>
</table>
<p>第三字节同理：/23 = 255.255.254.0（块 2）、/22 = 252（块 4）、/21 = 248（8）、/20 = 240（16）、/19 = 224（32）、/18 = 192（64）、/17 = 128。第二字节：/12 = 255.240.0.0。</p>
<h4>陷阱：跨字节的 /23、/22</h4>
<p>192.168.4.255/23 <b>不是</b> broadcast（broadcast 是 5.255）；192.168.5.0/23 <b>不是</b> réseau。判断时把 host 位写成二进制：全 0 = réseau，全 1 = broadcast，其他 = 主机（01 QCM 第 7/8 题）。</p>
<h4>découpage（按子网个数）</h4>
<p>需要 N 个子网 → 借 n 位，2<sup>n</sup> ≥ N。再检查剩下的 host 位够不够每个子网的主机数（还要考虑以后的扩展，课件 p.13、p.18）。</p>
<p>例（课件 Situation 3）：172.16.0.0，9 个子网，每个 300 地址 → 借 4 位（16 个）→ /20，host 12 位 = 4094 ✓。子网：172.16.0.0, .16.0, .32.0 …</p>
<h4>VLSM（按主机数）</h4>
<p>从需求最大的开始分配，每个需求取最小的够用块：主机数 + 2 ≤ 2<sup>h</sup>（如果要算网关，网关也占一个）。</p>
<p>课件 Situation 4：192.168.59.0/24，MOBILES 100 → /25 = .0–.127；FIXES 60 → /26 = .128–.191；SERVEURS 15 → /27 = .192–.223；剩下 .224/27 留作以后用。</p>
<h4>地址分类（课件 p.5–6）</h4>
<ul><li>127.0.0.0/8 boucle locale；224–239 classe D multicast；240–255 classe E 保留；255.255.255.255 diffusion générale。</li>
<li>私有地址：10/8、172.16/12、192.168/16 → 上网要经过 NAT。</li></ul>
`,
ipv6:`
<p class="lead">04 那节课的练习：1) 简写、2) 展开、3) 提取前缀、4) 前缀分配、5) EUI-64。老师说：« à l'examen vous allez avoir des adresses normalisées »，« les préfixes sont des multiples de 4 »。</p>
<h4>结构</h4>
<p>128 位 = 8 块 × 16 位，每块 4 个 hex 字符。1 个 hex 字符 = 4 位 → /64 = 16 个字符 = 前 4 块。</p>
<h4>简写两条规则</h4>
<ol><li>每块去掉<b>前导</b> 0（0DB8 → DB8，0000 → 0）。块后面的 0 <b>不能</b>去（B00 ≠ B）。</li>
<li>一串连续的全 0 块 → <code>::</code>，<b>只能用一次</b>（选最长的那串）。</li></ol>
<h4>展开</h4>
<p>数现有块数 k，:: 处补 8 − k 个 0000，每块补满 4 位。有两个 :: → <b>adresse mal formée / impossible</b>（考试原话：« vous dites que ça, c'est impossible »）。</p>
<h4>提取前缀 /n</h4>
<p>先写成完整形式（防止压缩陷阱：B2C 实际是 0B2C），保留前 n/4 个 hex 字符，其余置 0，再简写。例：2001:AB76:7B78:0B2C::/56 → 前 14 个字符 → 2001:AB76:7B78:0B00::/56。</p>
<h4>前缀分配</h4>
<p>FAI 拿到 /48，客户得 /64 → 中间 64 − 48 = 16 位 → 2<sup>16</sup> = 65 536 个子网（写 2<sup>16</sup> 即可）。</p>
<h4>地址类型</h4>
<ul><li>lien global（全球单播）2000::/3 = 公网地址；lien local FE80::/10，不路由；::1 loopback；FF00::/8 multicast（IPv6 没有 broadcast）。</li></ul>
<h4>自动配置（SLAAC）与 EUI-64</h4>
<p>路由器通告前缀（Router Advertisement），主机自己补 interface ID（后 64 位）：</p>
<ul><li><b>随机</b>（Windows）→ 建议做 DAD（détection des doublons）。</li>
<li><b>EUI-64</b>：MAC 00:02:20:4D:AB:CD → ① 中间插 FFFE：0002:20<b>FF:FE</b>4D:ABCD ② 第一个字节的第 7 位（bit U/L）取反：00 = 0000 00<b>0</b>0 → 0000 00<b>1</b>0 = 02 → interface ID = <b>0202:20FF:FE4D:ABCD</b>。最终地址 = 前缀 + 这个 ID。</li></ul>
<p>第 7 位取反速查：第一个字节的第二个 hex 字符 +2 或 −2：0↔2、1↔3、4↔6、5↔7、8↔A、9↔B、C↔E、D↔F。</p>
<h4>Sujet 2025 · 新课件（« Les nouveaux besoins et IPv6 »）补充</h4>
<table><tr><th>类型</th><th>前缀</th><th>说明</th></tr>
<tr><td>Global unicast</td><td>2000::/3（2000–3FFF）</td><td>公网可路由；préfixe global /48 + subnet 16 位 + interface ID 64 位</td></tr>
<tr><td>ULA (Unique Local)</td><td>FC00::/7（实际 FD00::/8）</td><td>≈ IPv4 私有地址，不在 Internet 路由（sujet 里的 FC80:… 就是这类）</td></tr>
<tr><td>Link-local</td><td>FE80::/10</td><td>每个接口必有、唯一一个；路由协议的 next hop；ping 时要指定接口</td></tr>
<tr><td>Loopback / non spécifiée</td><td>::1 / ::</td><td>:: 用作还没有地址时的源地址</td></tr>
<tr><td>Multicast</td><td>FF00::/8</td><td>FF02::1 所有节点（≈ broadcast）· FF02::2 所有路由器 · FF02::1:2 所有 DHCPv6 服务器 · FF02::1:FFxx:xxxx solicited-node（单播地址的后 24 位）</td></tr>
<tr><td>Anycast</td><td>—</td><td>同一地址给多台设备，送到"最近"的那台（IPv4 没有；DNS 根服务器就用这个）</td></tr></table>
<p><b>没有 broadcast</b> → 全部换成 multicast；全 1 的主机地址在 IPv6 可以分配。</p>
<h4>ICMPv6 / NDP（取代 ARP）</h4>
<ul><li><b>RS</b> Router Solicitation：主机 → FF02::2，"谁是路由器、前缀是什么？"</li>
<li><b>RA</b> Router Advertisement：路由器回复 + 周期发送（默认 200 s）到 FF02::1，带前缀 → SLAAC 用。</li>
<li><b>NS / NA</b> Neighbor Solicitation / Advertisement：① 地址解析（IP → MAC，发到 solicited-node multicast，不是广播）② <b>DAD</b>（détection d'adresse dupliquée：发 NS 问自己的地址，有回复 = 冲突）。</li>
<li>所以 IPv6 里<b>不能完全屏蔽 ICMPv6</b>，否则 IPv6 不工作（IPv4 没 ICMP 还能跑）。</li></ul>
<h4>地址自动配置三种方式</h4>
<ul><li><b>SLAAC 单独</b>：RS/RA 拿前缀 + EUI-64（或随机）生成后 64 位 → 无状态，没有服务器记录。</li>
<li><b>DHCPv6 单独</b>（stateful）：UDP <b>546（client）/547（serveur）</b>；Solicit（→ FF02::1:2）→ Advertise → Request → Reply（≈ DHCPv4 的 DORA）。可下发 DNS 等。</li>
<li><b>SLAAC + DHCPv6</b>（stateless DHCPv6）：地址用 SLAAC，DNS 等参数用 DHCPv6。</li></ul>
<p>Cisco：<code>ipv6 unicast-routing</code>（开启 IPv6 路由，接口加入 FF02::2）、<code>ipv6 address 2001::1/64</code>、<code>ipv6 address FE80::1 link-local</code>、<code>ipv6 address 2001::/64 eui-64</code>。一个接口可以有多个 global/ULA 地址，但只有一个 link-local。</p>
<h4>IPv4 vs IPv6（Sujet 2025 Ex.2 Q5 原题）</h4>
<table><tr><th></th><th>IPv4</th><th>IPv6</th></tr>
<tr><td>地址</td><td>32 bits 点分十进制</td><td>128 bits，8×16 bits 十六进制</td></tr>
<tr><td>广播</td><td>有</td><td>无（multicast/anycast）</td></tr>
<tr><td>MAC 解析</td><td>ARP</td><td>NDP（ICMPv6 NS/NA）</td></tr>
<tr><td>自动配置</td><td>DHCP</td><td>SLAAC / DHCPv6，link-local 自带</td></tr>
<tr><td>头部</td><td>20–60 o，checksum，路由器分片</td><td>40 o 固定，无 checksum，只在源端分片，扩展头，Hop Limit、Flow Label</td></tr>
<tr><td>NAT</td><td>普遍（地址短缺）</td><td>不需要</td></tr>
<tr><td>DNS</td><td>A</td><td>AAAA</td></tr></table>
`,
lan:`
<p class="lead">10 月 2 日复习 QCM 的内容（11 道题），9 月学的（HSRP.pkt、TP-TAP.pkt、SC1.pkt）。</p>
<h4>交换机</h4>
<ul><li>收到帧：<b>学习源 MAC</b> ↔ 端口（table MAC / CAM），按目的 MAC 转发；未知 → inondation（除了入口的所有端口）。</li>
<li>MAC 只在本地网段（domaine de diffusion）有效；IP 端到端。每过一台路由器，MAC 源/目的都重写，IP 不变（无 NAT 时）。</li></ul>
<h4>VLAN</h4>
<ul><li>1 个 VLAN = 1 个广播域 ≈ 1 个 IP 子网。VLAN 之间的通信要经过路由（router-on-a-stick 或 L3 交换机）。</li>
<li>端口模式：<b>access</b>（只属于一个 VLAN，接终端）；<b>trunk</b>（多个 VLAN，802.1Q 打 tag，交换机之间、交换机到路由器）。</li></ul>
<pre>Switch(config)# vlan 10
Switch(config-vlan)# name COMPTA
Switch(config)# interface f0/1
Switch(config-if)# switchport mode access
Switch(config-if)# switchport access vlan 10
Switch(config)# interface g0/1
Switch(config-if)# switchport mode trunk
Router(config)# interface g0/0.10
Router(config-subif)# encapsulation dot1Q 10
Router(config-subif)# ip address 192.168.10.254 255.255.255.0</pre>
<h4>STP</h4>
<p>交换机之间有冗余链路 → 环路 → tempête de broadcast + MAC 表抖动。STP 选根桥，阻塞部分端口，形成无环的树；链路故障时重新计算。STP <b>不做</b>流量控制、<b>不</b>减轻一般负载。</p>
<h4>HSRP（网关冗余，Cisco）</h4>
<ul><li>两台路由器组成一个组，对外呈现一个 <b>IP virtuelle</b> + <b>MAC virtuelle</b>（自动生成 0000.0C07.ACxx）。主机网关 = IP virtuelle。</li>
<li>要配：同一个 IP virtuelle、同一个 groupe、priorité（默认 100，高者 active）；preempt 让高优先级的恢复后抢回。</li>
<li>Active 定期发 <b>Hello</b>（默认 3 s，holdtime 10 s）；收不到 → standby 接管 IP 和 MAC，对主机透明。</li></ul>
<pre>R1(config)# interface g0/0
R1(config-if)# ip address 192.168.1.2 255.255.255.0
R1(config-if)# standby 1 ip 192.168.1.254
R1(config-if)# standby 1 priority 110
R1(config-if)# standby 1 preempt
R1# show standby brief</pre>
<p>为什么不是 DHCP：DHCP 只在续租（通常租期过半）时才会拿到新网关。</p>
`,
rout:`
<p class="lead">xlsx Sujet 2（总分 20）：给出拓扑和地址，填 R1、R2、R3、PC1、PC2 的路由表（Adresse réseau | Masque | Passerelle | Interface | Métrique）。练习页有完整的这道题。</p>
<h4>路由原则</h4>
<ul><li>逐跳（saut par saut / next hop）转发，每台路由器只知道下一跳；best effort。</li>
<li>查表：最长前缀匹配；没有匹配就走默认路由 0.0.0.0/0；连默认路由都没有 → 丢包 + ICMP type 3。</li>
<li>静态：手工配置，不随拓扑变化，适合小网络或末端网络。动态：RIP、OSPF、EIGRP、BGP。</li></ul>
<h4>填路由表（Windows / 课件格式）的规则</h4>
<ol><li><b>直连网络</b>：Passerelle = Interface = 本机在这个网络的地址，métrique 小（xlsx 里写 2… 照题目的约定）。</li>
<li><b>远程网络</b>：Passerelle = 下一跳路由器<b>在同一个网段</b>的地址；Interface = 本机朝那个方向的接口地址。</li>
<li>只有一个出口的设备（PC、末端路由器）→ 一条 <b>0.0.0.0 0.0.0.0</b> 默认路由就够。</li>
<li>题目要求“只有 PC1、PC2 访问 SRV1/SRV2”时，只加需要的网络，不要多加。</li>
<li>往返两个方向都要有路由！忘记回程路由是最常见的错误（ping 能出去回不来）。</li></ol>
<h4>Cisco</h4>
<pre>R1(config)# ip route 172.16.0.0 255.255.0.0 20.5.5.1
R1(config)# ip route 0.0.0.0 0.0.0.0 20.5.5.1
R1# show ip route        (C connecté, L local, S statique, R RIP, O OSPF)</pre>
<h4>Étude ICMP 的推理（写作题模板）</h4>
<ul><li>无网关 → 本机直接报“impossible de joindre l'hôte”，没有帧发出。</li>
<li>有网关但网关无路由 → 网关回 ICMP type 3（« Réponse de &lt;IP passerelle&gt; »）。</li>
<li>TTL=127 = 经过 1 台路由器（初始 128）。第一次 ping 慢（40 ms vs 10 ms）：要先做 ARP / 有 redirect。</li></ul>
`,
dyn:`
<p class="lead">04（RIP）+ 05（OSPF）两节课。配置题考试会给命令附录（05 [0:47:05]），但<b>原理和行为解释题没有附录</b>，要自己写。</p>
<h4>RIP（vecteur de distance, Bellman-Ford）</h4>
<ul><li>métrique = nombre de sauts，最大 15，16 = ∞。distance administrative 120。RIPv2：无类（支持 VLSM）、组播、可认证；RIPv1 已过时。</li>
<li>算法：每台路由器把自己的表发给邻居。收到后：未知路由 → 加入（coût + 1，网关 = 发送者）；更好 → 替换；相等/更差 → 忽略。表变了就再发。直到没有变化 = <b>convergence</b>。</li>
<li>缺点：收敛慢、可能环路（改进：split horizon、route poisoning、hold-down）、跳数不反映带宽/成本 → 只适合小网络。</li>
<li>链路断开：路由变 16（∞），通知邻居，再找替代路径（04 实验：断开接口后 tracert 改走上面那条路）。</li></ul>
<pre>R(config)# router rip
R(config-router)# version 2
R(config-router)# network 192.168.2.0
R(config-router)# network 10.0.0.0
R(config-router)# no auto-summary
R# show ip route rip</pre>
<p>network 决定哪些直连网络被宣告：不写 LAN1，邻居就永远学不到 LAN1。</p>
<h4>distance administrative（不同协议之间比较）</h4>
<p>connecté 0 · statique 1 · EIGRP 90 · OSPF 110 · RIP 120。<code>[120/1]</code> = [AD/métrique]。</p>
<h4>OSPF（état de liens, Dijkstra/SPF）</h4>
<ul><li>步骤：Hello 发现邻居 → 建立 adjacences → 交换 LSA → 每台路由器有相同的 LSDB（地图）→ 各自跑 Dijkstra → 维护邻居。</li>
<li>coût = bande passante de référence / bande passante du lien；路径 coût = 链路 coût 之和。</li>
<li>DR/BDR：避免 n(n−1) 次交换。priorité 最高（再比 router-id）当 DR；priorité 0 永不参选；无抢占。</li>
<li>router-id：手工指定 &gt; 最高 loopback &gt; 最高接口 IP。</li>
<li>Aires：area 0 = backbone，必需；其他区域必须连到 area 0。ABR（区域边界）、ASBR（AS 出口，对外用 BGP）。</li>
<li>邻居状态：Down → Init → 2-Way → ExStart → Exchange → (Loading) → Full。OSPF 直接跑在 IP 上（protocole 89）。</li>
<li>比 RIP：收敛快、度量合理、可扩展；但更复杂、更耗资源。</li></ul>
<pre>R(config)# router ospf 1              (process-id 本地有效)
R(config-router)# router-id 1.1.1.1
R(config-router)# network 10.0.0.0 0.255.255.255 area 0
R(config-router)# network 192.168.1.0 0.0.0.255 area 0
R# show ip ospf neighbor
R# show ip route ospf
R# show ip protocols</pre>
`,
nat:`
<p class="lead">NAT-PAT-depart.pkt、TP « fusion »（02 [0:08]，两家公司地址重叠）。课件 p.35–42。</p>
<h4>用途 / 缺点</h4>
<ul><li>IPv4 地址不够；隐藏内部地址（安全）；地址重叠的网络互联（合并公司）；port forwarding 把服务映射到内部服务器。</li>
<li>缺点：耗资源（要重算 IP 和 TCP checksum）、和 IPsec 等协议冲突、兼容性问题。</li></ul>
<h4>类型</h4>
<ul><li><b>NAT statique</b>：1 个内部 ↔ 1 个公网（服务器）。</li>
<li><b>NAT dynamique</b>：内部 ↔ 公网地址池。</li>
<li><b>PAT / overload</b>：很多内部 → 1 个公网地址，用<b>端口</b>区分（socket = IP + port）。</li></ul>
<pre>interface GigabitEthernet0/0/0
 ip address 192.168.1.254 255.255.255.0
 ip nat inside
interface GigabitEthernet0/0/1
 ip address 13.1.1.1 255.0.0.0
 ip nat outside
ip nat inside source list 1 interface GigabitEthernet0/0/1 overload
ip nat inside source static tcp 192.168.1.100 80 13.1.1.1 80
ip nat inside source static udp 192.168.1.200 53 13.1.1.1 53
access-list 1 permit 192.168.1.0 0.0.0.255
show ip nat translations</pre>
<h4>Wildcard</h4>
<p>wildcard = 255.255.255.255 − masque。0 = 必须匹配，1 = 忽略。/24 → 0.0.0.255，/30 → 0.0.0.3，单个主机 0.0.0.0（= host x.x.x.x）。</p>
<h4>Cisco 模式</h4>
<p><code>Router&gt;</code> enable → <code>Router#</code>（show、ping、traceroute、copy run start）→ configure terminal → <code>Router(config)#</code>（ip route、router ospf、access-list、ip nat…）→ interface g0/0 → <code>(config-if)#</code>（ip address、no shutdown、ip nat inside、standby…）。</p>
`,
proto:`
<p class="lead">抓包分析是写作题的主力：给出地址、网关、DNS，让你填帧表（N° | MAC source | MAC dest | IP source | IP dest | Protocole | Info）并解释。老师：« la valeur n'a pas d'importance, c'est le scénario qui est important »。</p>
<h4>推理链（照着写就能拿分）</h4>
<ol><li>要访问 URL → 需要 IP → 有 DNS 吗？没有 → 解析失败。</li>
<li>DNS 服务器在本网段吗？在 → ARP 它的 MAC；不在 → 需要网关 → ARP <b>网关</b>的 MAC（缓存里没有才做）。</li>
<li>DNS 请求/应答（UDP 53，无连接）。</li>
<li>Web 服务器在外网 → 帧发给网关的 MAC（缓存里没有要先 ARP 网关）。</li>
<li>TCP 三次握手（SYN / SYN,ACK / ACK，Len=0）→ HTTP GET → 服务器 ACK（Ack = 请求长度 + 1）→ 页面数据。</li></ol>
<h4>帧表的规则</h4>
<ul><li>ARP request：MAC dest = FF:FF:FF:FF:FF:FF；IP 一栏写“Who has X? Tell Y”。ARP reply：单播。</li>
<li>发往外网的包：MAC dest = 网关，IP dest = 最终目的地。回来的包：MAC source = 网关。</li>
<li>DNS 服务器第一个挂了：先发 DNS1，定时器超时 → 发 DNS2（主机至少配 2 个 DNS）。DNS1 迟到的应答被忽略。错误的 DNS 应答也会被相信。</li>
<li>ARP 缓存：arp -a；条目有生存期，通信时延长。ARP 是广播 → 打扰所有主机，有代价。</li></ul>
<h4>ICMP（封装在 IP 里，protocole 1）</h4>
<table><tr><th>type</th><th>含义</th></tr><tr><td>0</td><td>Echo Reply</td></tr><tr><td>3</td><td>Destination Unreachable（code 0 réseau, 1 hôte, 3 port…）</td></tr><tr><td>4</td><td>Source Quench</td></tr><tr><td>5</td><td>Redirect（更好的网关）</td></tr><tr><td>8</td><td>Echo Request</td></tr><tr><td>11</td><td>Time Exceeded（TTL）</td></tr><tr><td>12</td><td>Parameter Problem</td></tr></table>
<p>ICMP 头：TYPE(1 字节) CODE(1) CHECKSUM(2) + 补充数据（echo：identifiant 2 + séquence 2）。错误消息带回原 IP 头 + 前 64 位。ICMP 错误不会再产生 ICMP。</p>
<h4>ICMP Redirect（Étude ICMP 第三配置）</h4>
<p>P2 → 网关 R2 → R2 发现目的地应该走同网段的 R1 → R2 照常转发原包，同时给 P2 发 type 5：« 05 01 80 F8 | C0 A8 64 01 » = type 5, code 1, checksum, 新网关 192.168.100.1。P2 接受后在路由表加一条主机路由 192.168.0.10 255.255.255.255 → 192.168.100.1（第四配置第一行，掩码 /32 因为是针对单个主机的 redirect）。之后的 ping 直接发给 R1 的 MAC，时间从 40 ms 降到 10 ms。很多系统默认拒绝 redirect（安全）。</p>
<h4>十六进制 ↔ 十进制（不能用计算器）</h4>
<p>两位 hex = 16 × 第一位 + 第二位：C0 = 192，A8 = 168，64 = 100，FE = 254，7F = 127，0A = 10，1E = 30。</p>
`,
transp:`
<p class="lead">02 那节课 + 课件 PROTOCOLES RESO ET TRANSPORT p.5–17。</p>
<h4>UDP vs TCP</h4>
<table><tr><th></th><th>UDP</th><th>TCP</th></tr>
<tr><td>连接</td><td>无</td><td>有（三次握手，四次关闭）</td></tr>
<tr><td>可靠性</td><td>无 ACK、不重传、不排序、无流控</td><td>ACK + 重传 + 排序 + 流控（window）+ 拥塞控制</td></tr>
<tr><td>头部</td><td>8 octets</td><td>20 octets（+ options）</td></tr>
<tr><td>例子</td><td>DNS, DHCP, VoIP, RIP</td><td>HTTP, FTP, SMTP, SSH</td></tr></table>
<p>端口 16 位（0–65535）：区分同一台机器上的应用。IP 的 protocole 字段（TCP 6、UDP 17、ICMP 1、OSPF 89）不能区分应用。</p>
<h4>序号与确认</h4>
<ul><li>seq = 本段第一个数据字节的编号；ack = 期望收到的下一个字节 = seq + 长度。</li>
<li>ACK 累积、按字节计；可以捎带。SYN 和 FIN 各占 1 个序号（SYN seq=x → ack=x+1）。</li>
<li>例（02 Wireshark，hex）：seq 201 发 3 字节 → ack 204；seq 204 发 9 字节 → ack 20D；seq 20D 发 0x29 字节 → ack 236。</li></ul>
<h4>丢包与定时器</h4>
<ul><li>PAR：发出后启动定时器，超时重传。SYN-ACK 丢了 → 超时重发（同 TCP 序号，新 IP 包）。迟到的旧段 = 重复，被丢弃。</li>
<li>定时器太长 → 反应慢；太短 → 无用的重传（可能每个包发 3 次，吞吐 ÷3）。→ 自适应：RTO = moyenne + 4 × dérivation（Karn/Jacobson，a = 1/8，b = 1/4），每次重传 RTO × 2。</li></ul>
<h4>流量控制与效率</h4>
<ul><li>window = 接收方还能收多少字节；0 → 暂停。</li>
<li>anticipation：不等 ACK 连续发多个段（滑动窗口）。</li>
<li>Nagle：小包合并（减少负担）。头部开销对 1500 字节的帧可以忽略，对 VoIP/SSH 小包很重要。</li></ul>
`,
perf:`
<p class="lead">01 课的卫星题，老师强调：<b>« pas d'attention au formule, des fois c'est trompeur »</b>。题型：算周期、有效吞吐量、需要的窗口、W 超过上限时的吞吐量。</p>
<h4>公式</h4>
<ul><li>émission = taille / débit（F/C）；propagation E = distance / vitesse（与带宽无关）。</li>
<li>stop-and-wait 周期：<b>T = F/C + E + ACK/C + E</b>（处理时间忽略）。</li>
<li>débit utile = bits utiles / T。</li>
<li>窗口关闭（不再等待）：<b>W ≥ T / (F/C)</b>，取整数向上。</li>
<li>W 小于这个值：débit ≈ W × (bits utiles / T)；W 大于等于：débit = C × utiles / F（<b>上限</b>，再大也不会更快）。</li></ul>
<h4>课堂数值</h4>
<p>C = 64 kbit/s，卫星 36 000 km，v = 300 000 km/s → E = 72 000 / 300 000 = 0,24 s。F = 500 + 12 octets = 4096 bits，ACK = 10 octets = 80 bits。</p>
<p>T = 0,064 + 0,24 + 0,00125 + 0,24 ≈ 0,545 s → débit utile ≈ 4000/0,545 ≈ 7 336 bit/s（只有 64 k 的 1/8）。W = 0,545/0,064 ≈ 8,52 → 9。上限 = 64 000 × 4000/4096 = 62 500 bit/s。W = 7 → ≈ 51,4 kbit/s；W = 9 或 20 → 62 500。</p>
<h4>结论（写作题）</h4>
<p>主要损失来自传播时延 E；ACK 和头部影响小。anticipation 掩盖了等待，但出错要重传；提高带宽对卫星帮助有限（W 要 ×10）；大帧不适合交互应用。性能与可靠性之间永远要权衡。</p>
`,
dns:`
<p class="lead">06 课（10 月 27 日）。Moodle 上有文档 « Le service DNS »（Protocoles de la couche Applications 一节）。</p>
<h4>结构</h4>
<ul><li>树形：racine（.）→ TLD（.com .org .fr，由不同机构管理，规则不同）→ 子域 → 主机。FQDN = 主机.子域….TLD。</li>
<li>优点：易扩展（委托 délégation 子域）、查找快（每层只看一个分支）。</li>
<li>每个域至少 2 台 DNS 服务器（容错）；它们之间的同步不是即时的。</li></ul>
<h4>解析过程</h4>
<ol><li>客户端先查本地缓存（ipconfig /displaydns，清空用 <b>ipconfig /flushdns</b>）。</li>
<li>没有 → 问自己配置的 DNS 服务器（递归请求）。</li>
<li>服务器也有缓存；没有 → 迭代：问根服务器 → 得到 .com 的服务器 → 问它 → 得到 corporate.com 的权威服务器（délégation）→ 问它 → 得到地址。</li>
<li>结果存缓存（时长 = TTL），返回给客户端。</li></ol>
<h4>记录类型</h4>
<table><tr><th>类型</th><th>作用</th></tr>
<tr><td>SOA</td><td>区域的权威参数：主服务器、序列号（每次修改递增）、刷新/重试/过期时间、默认 TTL</td></tr>
<tr><td>NS</td><td>该域的 DNS 服务器列表</td></tr>
<tr><td>A</td><td>名字 → IPv4</td></tr>
<tr><td>AAAA</td><td>名字 → IPv6</td></tr>
<tr><td>PTR</td><td>IP → 名字（résolution inverse，in-addr.arpa）：识别 netstat 里的连接对象、按域名过滤、日志</td></tr>
<tr><td>CNAME</td><td>别名（www、smtp、pop → server1），换 IP 只改一处</td></tr>
<tr><td>MX</td><td>域的邮件服务器 + 优先级（数字越小越优先）；发信服务器查 MX 找到收件服务器</td></tr>
<tr><td>SRV</td><td>服务定位（Active Directory 用它找域控）</td></tr></table>
<pre>example.com.  IN SOA ns1.example.com. admin.example.com. (2026102701 3600 600 604800 86400)
example.com.  IN NS   ns1.example.com.
example.com.  IN NS   ns2.example.com.
ns1           IN A    192.0.2.1
ns2           IN A    192.0.2.2
server1       IN A    192.0.2.10
www           IN CNAME server1
example.com.  IN MX 10 mail.example.com.
example.com.  IN MX 20 mailbis.example.com.
mail          IN A    192.0.2.20</pre>
<p>工具：nslookup www.free.fr、nslookup 192.0.2.10（反向）。Wireshark 过滤 <code>dns</code>：一次查询常常同时有 A 和 AAAA 两个请求。</p>
<h4>Sujet 2025 · 课件 « Le service DNS » 补充</h4>
<ul><li><b>Zone vs domaine</b>：domaine = 树上的一个分支（逻辑概念，互相包含）；zone = 一块"责任区"，对应一个真实数据库文件（互不重叠，可以委托 délégation 子区）。主机 = 树的叶子。</li>
<li>每个标签 ≤ 63 字节，FQDN ≤ 255 字节，不分大小写；完整 FQDN 以 <b>.</b> 结尾（zone 文件里不写点 = 相对名，会自动补上域名）。</li>
<li>TLD：gTLD（.com .org，3 字母以上）和 ccTLD（.fr，2 字母，ISO 3166），由 ICANN 管理。</li>
<li><b>Transport</b>：查询用 <b>UDP 53</b>（短、无连接，失败就问另一台；UDP 消息 ≤ 512 字节，超了置 TC 位）；<b>transfert de zone 用 TCP 53</b>（需要可靠）。</li>
<li><b>Récursif vs itératif</b>：客户端 → 自己的 DNS 是 <b>récursif</b>（RD 位 = 1，要完整答案）；DNS 服务器 → 根/TLD/权威服务器是 <b>itératif</b>（每次只给"下一个该问谁"）。</li>
<li><b>Serveur cache</b>（récursif）：缓存答案，时长 = 记录的 TTL；至少要知道根服务器列表（named.root / cache.dns）。</li>
<li><b>Serveur faisant autorité</b>：保存 zone 数据。<b>Primaire</b>（只有它能改，SOA 里写它）+ <b>secondaires</b>（副本，靠 transfert de zone 同步）。RFC：至少 2 台，物理分散、不同子网、不同线路（sujet 2025 Document A3）。</li>
<li><b>Transfert de zone</b>：secondaire 每 <b>Refresh</b> 秒取一次 SOA，<b>Serial</b> 变大了才传：<b>AXFR</b>（252，整区）或 <b>IXFR</b>（251，增量）；失败每 <b>Retry</b> 重试；超过 <b>Expire</b> 还没成功就不再权威。<b>NOTIFY</b>（RFC 1996）：主服务器主动通知，不用轮询。<b>改了 zone 一定要把 Serial +1</b>（常用格式 AAAAMMJJnn，如 2017060101）。</li>
<li><b>Racine</b>：13 个逻辑根服务器 A–M（root-servers.net），用 <b>anycast</b> 部署成几百个实例（2002 年 DDoS 之后）。</li>
<li><b>Résolution inverse</b>：in-addr.arpa，地址倒写：192.168.2.1 → 1.2.168.192.in-addr.arpa，记录 PTR；IPv6 用 ip6.arpa。</li>
<li><b>Round-robin DNS</b>：同一个 FQDN 配多条 A（或 AAAA）→ 轮流返回 → 负载均衡。优点：不需要专用设备，服务器可在不同网络/不同托管商。缺点：不检测故障（挂掉的服务器照样被返回），修改后要等 TTL 过期客户端缓存才更新。</li></ul>
<pre>$TTL 43200            ; 12 h
armatis-lc.com. IN SOA ns1.armatis-lc.com. postmaster.armatis-lc.com. (
        2017060102 ; Serial (+1 à chaque modif)
        1D ; Refresh   1H ; Retry   1W ; Expire   3H ) ; Negative cache TTL
armatis-lc.com.     IN NS    ns1.armatis-lc.com.
armatis-lc.com.     IN NS    ns2.armatis-lc.com.
ns1.armatis-lc.com. IN A     94.125.168.129
ns2.armatis-lc.com. IN A     94.125.168.130
www.armatis-lc.com. IN A     94.125.168.131
www.armatis-lc.com. IN A     94.125.168.132
www.armatis-lc.com. IN AAAA  2001:52d9:1000:510::3
www.armatis-lc.com. IN AAAA  2001:52d9:1000:510::4
extranet.armatis-lc.com. IN CNAME www.armatis-lc.com.</pre>
<p>SOA 里的邮箱 postmaster.armatis-lc.com. = postmaster@armatis-lc.com（第一个点代替 @）。CNAME 不能和同名其他记录共存，也不能指向自己。</p>
`
};

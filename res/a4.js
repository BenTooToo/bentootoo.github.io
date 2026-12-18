// Fiche A4 recto-verso très dense — Architecture de réseaux (R. Briki, ITR29)
window.A4=`
<h3>RECTO — Adressage · IPv6 · LAN · Routage</h3>
<h4>0. Annale SUJET 2025 (structure + pièges)</h4>
<p><b>Plan</b> : QCM 18 (multi-réponses) → Ex2 DHCP (adresses OK ?) + VLSM + IPv6 compacter/développer + comparaison v4/v6 → Ex3 2 tables de routage → Ex4 OSPF (justifier), VLAN, DHCP+relais, HSRP → Étude de cas (IPv6, DNS AAAA, table firewall, HSRP, 802.1Q + DHCP). <b>Pièges QCM</b> : OSI : N <b>fournit</b> à N+1, <b>utilise</b> N−1. Couche 4 = TCP, UDP (ICMP = 3, ARP/STP = 2). En-tête UDP = ports + longueur + checksum. Hôte → équipement distant : <b>IP dst = finale, MAC dst = passerelle</b>. ping nom (caches vides) = ARP + DNS + IP + ICMP, <b>pas de TCP</b>. Trunk = liens multi-VLAN (switch↔switch, switch↔routeur stick), pas routeur↔routeur ni port d'un seul VLAN. /23 : x.0.255 et x.1.0 = hôtes. /16 : bc = a.b.255.255.</p>
<h4>0b. Modèle OSI (7 couches) ↔ TCP/IP (4)</h4>
<table><tr><th>N</th><th>Couche · rôle</th><th>PDU · adresse · équip.</th><th>Protocoles</th></tr>
<tr><td>7</td><td><b>Application</b> : services pour l'utilisateur</td><td>données</td><td>HTTP, DNS, DHCP, SMTP, FTP, SSH</td></tr>
<tr><td>6</td><td><b>Présentation</b> : format, chiffrement, compression</td><td>données</td><td>ASCII, JPEG, (TLS)</td></tr>
<tr><td>5</td><td><b>Session</b> : ouvrir/gérer/fermer le dialogue</td><td>données</td><td>RPC, NetBIOS</td></tr>
<tr><td>4</td><td><b>Transport</b> : bout en bout entre processus ; TCP fiable</td><td>segment / datagramme · <b>port</b></td><td>TCP, UDP</td></tr>
<tr><td>3</td><td><b>Réseau</b> : adressage logique + routage</td><td>paquet · <b>IP</b> · routeur, L3</td><td>IPv4/6, ICMP, RIP, OSPF</td></tr>
<tr><td>2</td><td><b>Liaison</b> : trame dans le LAN, FCS</td><td>trame · <b>MAC</b> · switch</td><td>Ethernet, 802.1Q, Wi-Fi, STP, PPP, (ARP)</td></tr>
<tr><td>1</td><td><b>Physique</b> : bits → signal</td><td>bit · hub, câble</td><td>RJ45, fibre, radio</td></tr></table>
<p>N <b>fournit</b> à N+1, <b>utilise</b> N−1, dialogue avec la couche N distante ; plusieurs protocoles/couche. <b>Encapsulation</b> : données +en-tête TCP = segment +IP = paquet +MAC/FCS = trame → bits. <b>TCP/IP</b> : Application (5-7) · Transport (4) · Internet (3) · Accès réseau (1-2). Mémo 1→7 « <i>Pour Le Réseau Tout Se Passe Automatiquement</i> ».</p>
<h4>1. Sous-réseaux IPv4 (sans calculatrice)</h4>
<table><tr><th>/</th><th>masque</th><th>bloc</th><th>hôtes</th><th>wildcard</th></tr>
<tr><td>8</td><td>255.0.0.0</td><td>—</td><td>16 M</td><td>0.255.255.255</td></tr>
<tr><td>12</td><td>255.240.0.0</td><td>16 (2ᵉ)</td><td>1 M</td><td>0.15.255.255</td></tr>
<tr><td>16</td><td>255.255.0.0</td><td>—</td><td>65 534</td><td>0.0.255.255</td></tr>
<tr><td>20</td><td>255.255.240.0</td><td>16 (3ᵉ)</td><td>4 094</td><td>0.0.15.255</td></tr>
<tr><td>21</td><td>.248.0</td><td>8 (3ᵉ)</td><td>2 046</td><td>0.0.7.255</td></tr>
<tr><td>22</td><td>.252.0</td><td>4 (3ᵉ)</td><td>1 022</td><td>0.0.3.255</td></tr>
<tr><td>23</td><td>.254.0</td><td>2 (3ᵉ)</td><td>510</td><td>0.0.1.255</td></tr>
<tr><td>24</td><td>.255.0</td><td>256</td><td>254</td><td>0.0.0.255</td></tr>
<tr><td>25</td><td>.128</td><td>128</td><td>126</td><td>.127</td></tr>
<tr><td>26</td><td>.192</td><td>64</td><td>62</td><td>.63</td></tr>
<tr><td>27</td><td>.224</td><td>32</td><td>30</td><td>.31</td></tr>
<tr><td>28</td><td>.240</td><td>16</td><td>14</td><td>.15</td></tr>
<tr><td>29</td><td>.248</td><td>8</td><td>6</td><td>.7</td></tr>
<tr><td>30</td><td>.252</td><td>4</td><td>2</td><td>.3</td></tr></table>
<p><b>Méthode</b> : bloc = 256 − octet du masque ; réseau = plus grand multiple du bloc ≤ octet ; broadcast = réseau + bloc − 1 (octets suivants à 255) ; 1ʳᵉ = réseau+1, dernière = bc−1 ; hôtes = 2^h − 2. wildcard = 255 − masque.</p>
<p><b>Découpage</b> N sous-réseaux : 2^n ≥ N, nouveau préfixe = p+n, vérifier 2^h−2 ≥ hôtes (+ évolution). <b>VLSM</b> : trier du plus grand au plus petit ; h mini tel que 2^h−2 ≥ besoin (+ passerelle) ; allouer à la suite, alignés. 15 hôtes → /27 (pas /28 !), 60 → /26, 100 → /25.</p>
<p><b>Adresse fixe/réservation dans un réseau DHCP</b> — d'abord réseau + bc (/22 : 4.0 → 7.255). Non si : adresse réseau · broadcast · déjà prise (DHCP, DNS, WINS, passerelle) · <b>dans l'étendue</b> (conflit) · autre réseau. Sinon oui (4.255/22, 5.0/22, 5.255/22 = hôtes).</p>
<p><b>VLSM avec routeurs</b> : compter aussi les <b>liens entre routeurs en /30</b> (tableau à 12 lignes = 6 LAN + 6 liens). Vérifier Σ blocs ≤ 256. Sujet : 172.32.32.0/24 : 120→.0/25, 30→.128/27, 19→.160/27, 12→.192/28, 10→.208/28, 5→.224/29, liens .232 .236 .240 .244 .248 .252 /30 → total 256 pile. « 30 postes + passerelle » = 31 → /26 (passerelle = dernière = .62). Passerelle en .30/.62/.14/.126 ⇒ /27 /26 /28 /25.</p>
<p><b>Piège /23</b> : 192.168.4.255/23 et 5.0/23 = hôtes ; réseau 4.0, bc 5.255. Écrire les bits d'hôte : tous 0 = réseau, tous 1 = bc.</p>
<p>2⁷=128 2⁸=256 2⁹=512 2¹⁰=1024 2¹¹=2048 2¹²=4096 2¹⁴=16384 2¹⁶=65536. Bits : 128 64 32 16 8 4 2 1 → 192=11000000, 224=11100000, 240=11110000, 248, 252, 254.</p>
<p><b>Spéciales</b> : privées 10/8, 172.16/12 (16–31), 192.168/16 (→ NAT) ; 127/8 bouclage ; 169.254/16 APIPA ; 224–239 D multicast ; 240+ E ; 255.255.255.255 diffusion. Hexa→déc : C0=192 A8=168 AC=172 0A=10 64=100 7F=127 FE=254 FF=255.</p>
<h4>2. IPv6</h4>
<p>128 b = 8 blocs × 16 b (4 hex). 1 hex = 4 bits. <b>Compresser</b> : zéros de tête (0DB8→DB8, 0000→0, mais B00≠B) ; une seule suite de blocs nuls → :: (la plus longue). <b>Développer</b> : 8 − nb blocs = blocs 0000 à la place de :: ; deux :: → <b>« impossible / mal formée »</b>. <b>Préfixe /n</b> : forme complète d'abord, garder n/4 hex, reste 0 (piège : B2C = 0B2C → /56 = …:0B00::). Préfixes = multiples de 4. /48 → /64 : 2¹⁶ sous-réseaux (écrire 2^16).</p>
<p><b>4 blocs sans ::</b> (FC80:0B1:0:A1) → « adresse incorrecte, impossible à développer ». 2001:0:0:A01::1 → 2001:0000:0000:0A01:0000:0000:0000:0001. FC80:0:0:0:B1:0:0:1 → FC80::B1:0:0:1. Comparer 2 réseaux /64 = comparer les 4 premiers blocs (…:0500:: ≠ …:0510::).</p>
<p>Types : 2000::/3 global (≈ public) ; FE80::/10 lien-local (1 par interface, obligatoire, next hop des protocoles de routage) ; FC00::/7 ULA (≈ privé, FD..) ; ::1 bouclage ; :: non spécifiée ; FF00::/8 multicast : FF02::1 tous nœuds, FF02::2 routeurs, FF02::1:2 DHCPv6, FF02::1:FFxx:xxxx solicited-node (24 derniers bits) ; anycast. <b>Pas de broadcast</b>.</p>
<p><b>NDP (ICMPv6)</b> : RS (→FF02::2) / RA (routeur, préfixe, 200 s) ; NS / NA = résolution MAC (remplace ARP) + <b>DAD</b>. Bloquer ICMPv6 = casser IPv6. <b>DHCPv6</b> UDP 546/547 : Solicit → Advertise → Request → Reply. SLAAC seul / DHCPv6 seul (stateful) / SLAAC + DHCPv6 (DNS). Cisco : <code>ipv6 unicast-routing</code>.</p>
<table><tr><th></th><th>IPv4</th><th>IPv6</th></tr>
<tr><td>adresse</td><td>32 b décimal</td><td>128 b hexa, 8×16 b</td></tr>
<tr><td>diffusion</td><td>broadcast</td><td>multicast, anycast</td></tr>
<tr><td>MAC</td><td>ARP</td><td>NDP (NS/NA)</td></tr>
<tr><td>auto-conf</td><td>DHCP</td><td>SLAAC / DHCPv6, lien-local</td></tr>
<tr><td>en-tête</td><td>20–60 o, checksum, fragm. routeurs</td><td>40 o fixe, sans checksum, fragm. source, ext., Hop Limit, Flow Label</td></tr>
<tr><td>NAT / DNS</td><td>NAT courant / A</td><td>inutile / AAAA ; IPsec intégré</td></tr></table>
<p><b>SLAAC</b> : le routeur annonce le préfixe /64 (RA, ou RS du poste) ; le poste complète l'ID (64 b) : aléatoire (Windows) + <b>DAD</b>, ou <b>EUI-64</b> : MAC aa:bb:cc:dd:ee:ff → aabb:ccFF:FEdd:eeff puis inverser le 7ᵉ bit (U/L) du 1ᵉʳ octet : 2ᵉ hex ±2 (0↔2, 1↔3, 4↔6, 5↔7, 8↔A, 9↔B, C↔E, D↔F). Ex. 00:02:20:4D:AB:CD → 0202:20FF:FE4D:ABCD.</p>
<h4>3. Commutation, VLAN, STP, HSRP</h4>
<p><b>Switch</b> (N2) : apprend MAC source ↔ port ; MAC dst connue → port, inconnue/broadcast → inondation (même VLAN). <b>Routeur</b> (N3) : route selon IP, sépare les domaines de broadcast. MAC = locale au segment (réécrite à chaque routeur) ; IP = bout en bout (sauf NAT).</p>
<p><b>VLAN</b> = domaine de broadcast ≈ sous-réseau ; inter-VLAN = routage. <b>access</b> : 1 VLAN (PC). <b>trunk 802.1Q</b> : plusieurs VLAN étiquetés (switch↔switch, switch↔routeur). Router-on-a-stick : <code>int g0/0.10 / encapsulation dot1Q 10 / ip address …</code> ; switch : <code>switchport mode access</code> + <code>switchport access vlan 10</code> ; <code>switchport mode trunk</code>.</p>
<p><b>STP</b> : liens redondants ⇒ boucles ⇒ tempêtes de broadcast, tables MAC instables. STP élit un pont racine et bloque des ports → arbre sans boucle, recalcul si panne. Ne fait ni contrôle de flux ni répartition.</p>
<p><b>HSRP</b> (Cisco ; VRRP standard) : tolérance de panne de la passerelle. À configurer : même <b>IP virtuelle</b>, même <b>groupe</b>, <b>priorité</b> (défaut 100, + haute = active), preempt. MAC virtuelle auto 0000.0C07.ACxx. Active envoie des <b>Hello</b> (3 s, hold 10 s) ; sinon la standby prend IP + MAC virtuelles. Poste : passerelle = IP virtuelle. DHCP ne suffit pas (nouvelle passerelle seulement au renouvellement du bail ≈ ½ durée). <code>standby 1 ip X / standby 1 priority 110 / standby 1 preempt</code>.</p>
<p><b>Restructuration (2 réseaux répartis sur 2 bâtiments)</b> : mêmes VLAN sur les 2 switchs, ports postes en access, inter-switch + port vers routeur en <b>trunk 802.1Q</b> ; routeur : sous-interfaces .10 = 192.168.3.1, .20 = 192.168.6.1 (dot1Q), annoncer le nouveau réseau (OSPF). <b>DHCP</b> : nouvelle étendue (passerelle 6.1, même DNS) + <b>relais DHCP</b> <code>ip helper-address 192.168.3.3</code> sur la sous-int. (DISCOVER = broadcast, ne passe pas le routeur ; giaddr choisit l'étendue).</p>
<p><b>2ᵉ routeur d'accès → HSRP</b> : 1 groupe/VLAN, IP virtuelle (garder .1 virtuelle, ou nouvelle .254 ⇒ <b>changer option passerelle DHCP</b> + serveurs fixes), priorité + preempt sur le principal, <b>track</b> WAN, relais DHCP + routage sur le 2ᵉ. Lien /30 firewall–routeur : 2 adresses seulement → passer en <b>/29</b> + switch (R1, R1-bis, IP virtuelle, firewall) ; firewall : défaut → IP virtuelle.</p>
<h4>4. Routage statique & tables</h4>
<p>Saut par saut, best effort ; correspondance du <b>préfixe le plus long</b> ; sinon route par défaut 0.0.0.0/0 ; sinon destruction + ICMP 3. <code>ip route 172.16.0.0 255.255.0.0 20.5.5.1</code> · défaut <code>ip route 0.0.0.0 0.0.0.0 X</code>.</p>
<p><b>Table (format TD)</b> Réseau | Masque | Passerelle | Interface | Métrique. Connecté : passerelle = interface = sa propre IP. Distant : passerelle = IP du voisin <b>sur le réseau commun</b>, interface = sa propre IP côté voisin. PC/routeur d'extrémité : une ligne 0.0.0.0 0.0.0.0. Toujours penser au <b>chemin retour</b>. Ne mettre que les réseaux demandés. <b>Agrégation</b> : 192.168.1–7.x via même voisin → 192.168.0.0/21 (255.255.248.0). Commutateur N3 cœur à sortie unique : connectés + 0.0.0.0 → firewall. Firewall : connectés + LAN internes via cœur + 0.0.0.0 → FAI. Ex. cas BDN : 94.125.168.124/30 C, .128/25 C, 172.16.0.0/16 → .253 (R2 MPLS), 0/0 → .125 (R1).</p>
<p>Statique : petits réseaux, extrémité à une sortie (pas d'échanges, pas de charge) ; ne s'adapte pas. Dynamique : protocoles (RIP, OSPF, EIGRP ; BGP entre AS), s'adapte aux pannes.</p>
<p><b>show ip route</b> : C connecté, L local, S statique, R RIP, O OSPF, D EIGRP ; <code>[AD/métrique]</code>. <b>AD</b> : C 0 · S 1 · EIGRP 90 · OSPF 110 · RIP 120 → comparer d'abord l'AD (métriques incomparables), puis la métrique.</p>
<h3 class="pb">VERSO — Dynamique · NAT · Protocoles · Transport · Perf · DNS</h3>
<h4>5. RIP</h4>
<p>IGP, vecteur de distance, Bellman-Ford, métrique = <b>sauts</b>, max 15, 16 = ∞, UDP 520, mises à jour périodiques (30 s). Réception d'une table voisine : route inconnue → ajout (coût+1, passerelle = émetteur) ; meilleure → remplace ; égale/pire → rien ; table modifiée → rediffusion ; plus de changement = <b>convergence</b> (n tours ≈ diamètre). Panne : route à 16, notification, recherche d'alternative. Défauts : convergence lente, boucles (remèdes : split horizon, route poisoning, hold-down), métrique ignorant le débit, ≤ 15 sauts → petits réseaux. v1 : classful, broadcast, sans auth ; <b>v2</b> : VLSM, multicast 224.0.0.9, auth. <code>router rip / version 2 / network 192.168.2.0 / network 10.0.0.0 / no auto-summary</code> (network = réseaux connectés annoncés + interfaces actives).</p>
<h4>6. OSPF</h4>
<p>IGP, <b>état de liens</b> (Dijkstra/SPF), IP proto 89, AD 110. Étapes : Hello → voisins → adjacences → échange LSA → LSDB identique dans l'aire → Dijkstra → table. États : Down, Init, 2-Way, ExStart, Exchange, Loading, <b>Full</b>. <b>Coût</b> = référence (100 Mb/s, ou 1 Gb/s ; identique partout) / débit ; coût route = Σ liens. <b>DR/BDR</b> sur multi-accès : évite n(n−1) échanges (100 rtr → 9 900) ; plus haute priorité d'interface puis router-id ; priorité 0 = jamais ; pas de préemption. <b>router-id</b> = manuel &gt; plus haute loopback &gt; plus haute IP active. <b>Aires</b> : area 0 = backbone obligatoire, toutes y sont reliées ; ABR (entre aires), ASBR (vers autre AS, BGP = EGP). + : convergence rapide, métrique = débit, passage à l'échelle ; − : CPU/mémoire, complexité. <code>router ospf 1</code> (process-id local) <code>/ router-id 1.1.1.1 / network 10.0.0.0 0.255.255.255 area 0</code> (wildcard : 0 = doit correspondre ; 0.0.0.0 = une interface). Vérif : <code>show ip ospf neighbor</code>, <code>show ip route ospf</code>, <code>show ip protocols</code>.</p>
<p><b>Justifier OSPF (sujet)</b> : liaisons de secours lentes (4 Mb/s) vs principales (128 Mb/s) → coût = réf/débit ⇒ LP préférées, LS seulement en panne, convergence rapide = routage adaptatif. RIP compte les sauts : R1→R3 par la LS = 1 saut &lt; 2 sauts par LP ⇒ choisirait la LS. Mettre <code>auto-cost reference-bandwidth</code> &gt; 128 Mb/s sur tous les routeurs (sinon coût 1 partout).</p>
<h4>7. NAT / PAT / ACL</h4>
<p>Pourquoi : pénurie IPv4, masquer les adresses (sécurité), réseaux qui se chevauchent (fusion d'entreprises sans renuméroter), port forwarding. Inconvénients : ressources (recalcul checksums IP+TCP), IPsec, protocoles qui portent des adresses. Statique 1↔1, dynamique (pool), <b>PAT/overload</b> n→1 par ports (socket = IP+port).</p>
<pre>int g0/0/0 → ip nat inside        int g0/0/1 → ip nat outside
access-list 1 permit 192.168.1.0 0.0.0.255
ip nat inside source list 1 interface g0/0/1 overload
ip nat inside source static tcp 192.168.1.100 80 13.1.1.1 80
ip nat inside source static udp 192.168.1.200 53 13.1.1.1 53
show ip nat translations</pre>
<p>ACL standard (source) 1–99, étendue 100–199 ; deny any implicite. Modes : &gt; user → enable → # privilégié (show) → conf t → (config)# → int x → (config-if)# ip address A M / no shutdown.</p>
<h4>8. ARP · ICMP · analyse de trames</h4>
<p><b>Chaîne d'un accès web</b> : DNS configuré ? → DNS dans mon réseau (masque) ? oui : ARP DNS / non : ARP passerelle (si pas en cache) → requête/réponse DNS (UDP 53, pas de connexion) → serveur hors réseau : ARP passerelle si besoin → TCP SYN / SYN-ACK / ACK (Len=0) → HTTP GET → ACK serveur (Ack = 1 + taille GET) → page. Hors réseau : <b>MAC dst = passerelle, IP dst = finale</b>. ARP request MAC dst FF:FF:FF:FF:FF:FF « Who has X? Tell Y », reply unicast. Cache ARP (arp -a, TTL). DNS1 muet : ARP sans réponse / timeout → DNS2 ; réponse tardive ignorée. « C'est la cinématique qui compte. »</p>
<p><b>ICMP</b> (dans IP, proto 1) : TYPE CODE CHECKSUM + données (echo : id, séq.) ; erreur = en-tête IP + 64 premiers bits ; jamais d'ICMP sur une erreur ICMP (boucles). 0 Echo Reply · 3 Destination inaccessible (0 réseau, 1 hôte, 3 port, 4 fragmentation) · 4 Source Quench · 5 Redirect · 8 Echo Request · 11 TTL dépassé (traceroute) · 12 Paramètre.</p>
<p><b>Étude ICMP</b> : pas de passerelle → message local, aucune trame. « Réponse de R2 : impossible de joindre » = R2 sans route → ICMP 3 (src IP R2). Redirect 05 01 xx xx C0 A8 64 01 = type 5 code 1, nouvelle passerelle 192.168.100.1 ; R2 transmet quand même ; le poste ajoute une <b>route d'hôte /32</b> ; ping suivant direct vers MAC R1 (40 ms → 10 ms). TTL 127 = 128 − 1 routeur. Redirects souvent refusés (sécurité).</p>
<h4>9. Transport</h4>
<p>Ports 16 b (0–65535) : distinguent les applis ; client = port éphémère haut. 20 FTP-data, 21 FTP, 22 SSH, 23 Telnet, 25 SMTP, 53 DNS, 67/68 DHCP, 80 HTTP, 110 POP3, 143 IMAP, 443 HTTPS, 520 RIP. IP proto : ICMP 1, TCP 6, UDP 17, OSPF 89.</p>
<p><b>UDP</b> 8 o (ports, long., checksum) : sans connexion, ni ACK, ni ordre, ni contrôle de flux → rapide (DNS, DHCP, VoIP). <b>TCP</b> 20 o : seq = n° du 1ᵉʳ octet ; ack = prochain octet attendu = seq + long (cumulatif, en octets, piggyback) ; SYN et FIN consomment 1. Ouverture SYN(x) → SYN,ACK(y, x+1) → ACK(y+1) ; fermeture FIN/ACK × 2 (4 messages). Flags : SYN ACK FIN RST PSH URG. Perte : temporisateur expire → retransmission (même seq, nouveau paquet IP) ; doublon rejeté. RTO adaptatif (Jacobson/Karn) : err = mes − moy ; moy += err/8 ; dév += (|err| − dév)/4 ; RTO = moy + 4·dév ; ×2 à chaque retransmission. <b>window</b> = contrôle de flux (0 → stop) ; anticipation = fenêtre glissante ; Nagle regroupe les petits segments. Hexa : 0x204 + 9 = 0x20D.</p>
<h4>10. Performance</h4>
<p>Émission = F/C ; propagation E = d/v (ne dépend pas du débit). Stop-and-wait : <b>T = F/C + E + A/C + E</b>. Débit utile = bits utiles / T. Fenêtre fermée si <b>W·F/C ≥ T → W = ⌈T/(F/C)⌉</b>. W &lt; seuil : D = W × D₁ ; W ≥ seuil : D = C × utiles/F (<b>plafond</b>, piège). Satellite : 2 × 36 000 km / 300 000 = 0,24 s ; 64 kb/s, 512 o (500+12), ACK 10 o → T ≈ 0,545 s, 7 336 b/s, W = 8,52 → 9, max 62 500 b/s. ↑débit ×10 : gain faible (E inchangé), W ×10. Grandes trames : mauvaises pour l'interactif et les retransmissions. Compromis performance / fiabilité.</p>
<h4>11. DNS</h4>
<p>Arbre : racine « . » → TLD (.com .org .fr ; autorités et règles différentes) → domaines → sous-domaines (délégation) → hôtes ; FQDN = hôte.domaine.tld. Hiérarchie : croissance facile, recherche rapide, gestion répartie. Résolution : cache local (TTL ; <code>ipconfig /displaydns</code>, <code>/flushdns</code>) → serveur DNS (requête récursive) → cache du serveur → itératif : racine (13 serveurs A–M) → serveur du TLD → serveur faisant autorité → réponse mise en cache. ≥ 2 serveurs par domaine (même base, synchro non instantanée). UDP 53 (TCP 53 : transferts de zone, grosses réponses). Outils : nslookup nom / nslookup IP (inverse).</p>
<table><tr><td><b>SOA</b></td><td>autorité de zone : n° de série (↑ à chaque modif → secondaires se synchronisent), refresh, retry, expire, TTL</td></tr>
<tr><td><b>NS</b></td><td>serveurs DNS du domaine</td></tr><tr><td><b>A / AAAA</b></td><td>nom → IPv4 / IPv6</td></tr>
<tr><td><b>PTR</b></td><td>IP → nom (inverse, in-addr.arpa) : identifier une IP vue dans netstat, filtrer par domaine (proxy), journaux</td></tr>
<tr><td><b>CNAME</b></td><td>alias (www, smtp, pop → server1) : une seule A à changer si l'IP change, pas d'incohérence</td></tr>
<tr><td><b>MX</b></td><td>serveurs de mail du domaine + priorité (petit = prioritaire), plusieurs pour la tolérance ; MX → nom qui a un A</td></tr>
<tr><td><b>SRV</b></td><td>services (Active Directory : le PC trouve les DC à partir du seul nom de domaine)</td></tr></table>
<p><b>Zone</b> = base « physique » d'une aire de responsabilité (juxtaposées) ; <b>domaine</b> = branche logique (emboîtés). Label ≤ 63 o, FQDN ≤ 255 o, finit par « . ». <b>Primaire</b> (seul modifiable, SOA) / <b>secondaires</b> (copies) ; ≥ 2 serveurs dispersés (site, sous-réseau, lien). Secondaire : toutes les <b>Refresh</b> lit le SOA ; Serial plus grand → <b>AXFR</b> (total, 252) / <b>IXFR</b> (incrémental, 251) en TCP 53 ; échec → <b>Retry</b> ; après <b>Expire</b> → n'est plus autoritaire ; NOTIFY (RFC 1996). Client → serveur : <b>récursif</b> (bit RD) ; serveur → racine/TLD : <b>itératif</b>. UDP ≤ 512 o (bit TC). Racine : 13 serveurs logiques A–M, <b>anycast</b>. Inverse : 192.168.2.1 → 1.2.168.192.in-addr.arpa (PTR), IPv6 : ip6.arpa.</p>
<p><b>Round-robin</b> : plusieurs A (ou AAAA) pour un FQDN → réponses alternées = répartition de charge ; + aucun équipement, serveurs dans des réseaux/hébergeurs différents ; − ne détecte pas une panne, changement visible seulement après expiration du TTL des caches.</p>
<pre>www.armatis-lc.com. IN A     94.125.168.131
www.armatis-lc.com. IN A     94.125.168.132
www.armatis-lc.com. IN AAAA  2001:52d9:1000:510::3
www.armatis-lc.com. IN AAAA  2001:52d9:1000:510::4
extranet            IN CNAME www.armatis-lc.com.   ; hérite des AAAA
; SOA : Serial 2017060101 → 2017060102 (sinon pas de transfert)
; SOA … postmaster.armatis-lc.com. = postmaster@ ; $TTL 43200 = 12 h</pre>
`;

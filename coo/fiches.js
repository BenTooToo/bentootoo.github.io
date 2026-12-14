// Fiches de révision — résumé condensé du cours COO (中文讲解，术语保留法语/英语)
window.FICHES = {
fond:`
<p class="lead">整门课的核心。QCM 最常考：概念定义 + <b>== / equals / hashCode</b> + <b>surcharge vs redéfinition</b> 陷阱。</p>
<h4>4 大支柱</h4>
<ul>
<li><b>Encapsulation 封装</b>：属性 private，只通过 public getter/setter 访问 → 对象是 boîte noire（contrôle d'accès）。好处：内部实现可以改（age → naissance + <code>Period.between</code>），对外契约 <code>getAge()</code> 不变。setter 可以保护状态（TD Ares：niveauEnergie clamp 到 [0,100]）。</li>
<li><b>Héritage 继承</b>：<code>class Chien extends Animal</code>，复用并扩展。Java <b>单继承</b>。子类构造函数用 <code>super(...)</code>（第一行）调用父类构造。</li>
<li><b>Abstraction 抽象</b>：<code>abstract class</code> 不能 new；<code>abstract</code> 方法无方法体，具体子类必须实现。抽象类可以继承抽象类（Instrument → InstrumentACordes → Guitare）。</li>
<li><b>Polymorphisme 多态</b>：同一调用，按对象<b>实际类型</b>执行不同版本。</li>
</ul>
<h4>访问修饰符（Java）</h4>
<table><tr><th>修饰符</th><th>类</th><th>包</th><th>子类</th><th>其他</th></tr>
<tr><td>public</td><td>✓</td><td>✓</td><td>✓</td><td>✓</td></tr>
<tr><td>protected</td><td>✓</td><td>✓</td><td>✓</td><td>✗</td></tr>
<tr><td>(package)</td><td>✓</td><td>✓</td><td>✗</td><td>✗</td></tr>
<tr><td>private</td><td>✓</td><td>✗</td><td>✗</td><td>✗</td></tr></table>
<p>UML：<code>-</code> private，<code>+</code> public。</p>
<h4>构造函数 Constructeurs</h4>
<ul><li>默认有空构造函数 <code>Personne()</code>；<b>一旦写了带参构造，空构造就不再自动存在</b>。</li>
<li><code>this(...)</code> 调用本类另一个构造；<code>super(...)</code> 调用父类构造。构造函数可以重载；<code>Fraction(Fraction f)</code> = 拷贝构造。</li></ul>
<h4>比较对象 ⚠️ 必考</h4>
<ul><li><code>==</code> 比较<b>引用</b>（内存地址），永远不比内容。</li>
<li><code>equals()</code> 默认继承自 Object = 与 == 一样。要比较内容必须 <code>@Override</code>。</li>
<li>重写 equals ⇒ <b>必须重写 hashCode</b>（<code>Objects.hash(id, nom)</code>），equals 相等 ⇒ hashCode 相同，否则 HashSet/HashMap 出错。</li>
<li><code>toString()</code> 默认输出 <code>org.test.Personne@7d4991ad</code>（类名@hash）。</li>
<li><b>Object</b> 是所有类的根：toString / equals / hashCode 都从它来。</li></ul>
<h4>类型转换</h4>
<ul><li>Upcast 隐式：<code>Animal a = chien;</code>（Chien EST-UN Animal）。</li>
<li>Downcast 需显式：<code>if (a instanceof Chien) { Chien c = (Chien) a; }</code>，否则可能 <b>ClassCastException</b>（运行时）。</li>
<li>编译器只看<b>声明类型</b>能调用哪些方法：<code>Animal a = new Chien()</code> 不能直接 <code>a.setVaccine()</code>。</li></ul>
<h4>Surcharge vs Redéfinition ⚠️⚠️</h4>
<table><tr><th></th><th>Surcharge (overloading)</th><th>Redéfinition (overriding)</th></tr>
<tr><td>是什么</td><td>同名，不同参数（签名）</td><td>子类重写父类同签名方法，<code>@Override</code></td></tr>
<tr><td>何时决定</td><td><b>编译期</b>，按参数的<b>声明类型</b></td><td><b>运行期</b>，按对象的<b>实际类型</b></td></tr></table>
<pre>class A { int f(A a){return 1;} }
class B extends A { int f(A a){return 2;} int f(B b){return 3;} }
A a=new A(); A ab=new B(); B b=new B();</pre>
<p>答案：<b>a.f(任意)=1</b>；<b>ab.f(任意)=2</b>（声明类型 A 看不到 f(B)，但运行时执行 B 的 f(A)）；<b>b.f(a)=2，b.f(ab)=2，b.f(b)=3</b>。</p>
<p><code>@Override</code>：推荐、非必须；写了但父类没有该方法 → 编译错误。</p>
<h4>其他</h4>
<ul><li><b>Composition</b>：对象持有其他对象的引用（Personne 有 List&lt;Adresse&gt;）= « a-un »；继承 = « est-un »。</li>
<li>Cloneable + 重写 <code>clone()</code>，验证副本与原对象独立。</li>
<li>L'Arène：Combattant（abstract，attaquer 抽象，subirDegats 具体）← Guerrier（force，attaquer 重写 + attaquer(cible, critique) 重载）/ Mage（mana，boule de feu 20 dégâts）。</li></ul>`,

inter:`
<p class="lead">接口 = 契约（« je sais faire X »），弥补 Java 单继承。</p>
<ul>
<li>方法默认 <b>public abstract</b>；字段默认 <b>public static final</b>（常量）。</li>
<li><code>class Oiseau extends Animal implements Volant, Pilotable</code>：先 extends（一个），再 implements（多个）。</li>
<li>没实现全部方法 → 编译错误（除非该类是 abstract）。</li>
<li>接口是类型：<code>List&lt;Volant&gt; flotte</code>，<code>v.voler()</code> 多态调用。Drone 与 Animal 无关，但都实现 Volant。</li>
<li>UML：实线箭头 = extends，<b>虚线</b>箭头 = implements。</li>
</ul>
<table><tr><th></th><th>Interface</th><th>Classe abstraite</th></tr>
<tr><td>多继承</td><td>可以（多个 implements）</td><td>不行（一个 extends）</td></tr>
<tr><td>实例属性</td><td>没有（只有常量）</td><td>有</td></tr>
<tr><td>方法体</td><td>没有（Java 8 前）</td><td>可以部分有</td></tr>
<tr><td>构造函数</td><td>没有</td><td>有</td></tr>
<tr><td>用途</td><td>契约 / 能力</td><td>共同基类，共享代码</td></tr></table>
<ul><li><b>Interface fonctionnelle</b> = 只有一个抽象方法（SAM），可用 lambda 实现：Runnable.run()、Comparator.compare()。</li>
<li>TD Ares 2：Rover = Pilotable+Rechargeable+Reparable；Drone = Pilotable+Rechargeable；Foreuse = Reparable。用 <code>instanceof Pilotable</code> 过滤。</li></ul>`,

coll:`
<table><tr><th>需求</th><th>Java</th><th>Python</th></tr>
<tr><td>有序列表</td><td>List / ArrayList</td><td>list</td></tr>
<tr><td>唯一集合</td><td>Set / HashSet</td><td>set</td></tr>
<tr><td>键值</td><td>Map / HashMap</td><td>dict</td></tr>
<tr><td>队列</td><td>Queue / LinkedList</td><td>collections.deque</td></tr></table>
<ul>
<li><b>HashSet</b> 用 equals + hashCode 去重；<b>LinkedHashSet</b> 保留插入顺序；<b>TreeSet</b> 排序。</li>
<li><b>Queue</b>（FIFO）：offer/add 入，<b>poll()</b> 取出并移除（空返回 null），peek 只看。</li>
<li><b>Deque</b> 当栈（LIFO）：<b>push()/pop()</b> —— 最后报故障的最先处理。</li>
<li><b>Comparable&lt;T&gt;</b> → <code>compareTo(T o)</code>：自然顺序，一个类只有一个。<code>Collections.sort(list)</code> 用它。</li>
<li><b>Comparator&lt;T&gt;</b> → <code>compare(a, b)</code>：外部，可多个。<code>Comparator.comparing(V::getNom).thenComparing(...)</code>，<code>.reversed()</code>。</li>
<li>⚠️ <b>TreeSet 用 compareTo/compare 判重</b>，不是 equals：两个不同车但能量相同（compare==0）→ 第二个<b>加不进去</b>。</li>
<li>NavigableSet：<b>floor ≤ / ceiling ≥ / lower &lt; / higher &gt;</b>（lower/higher 严格）。</li>
<li><code>new TreeSet&lt;&gt;(comparateur)</code> 指定非自然顺序。</li>
<li><b>Optional</b>：避免返回 null。<code>isPresent()/get()</code>，<code>ifPresent(...)</code>，<code>orElse(défaut)</code>。空 Optional 调 get() → NoSuchElementException。</li>
<li>自定义异常：<code>class VehiculeEnPanneException extends Exception</code>；<b>finally 总会执行</b>。</li>
<li>enum 可以有方法（peutSeDeplacer()），甚至每个常量自己的实现。</li>
</ul>`,

lambda:`
<ul>
<li>Java 8：interfaces fonctionnelles + lambdas + API Stream。描述 <b>做什么</b>而不是 <b>怎么做</b>。</li>
<li>语法：<code>(a, b) -> a.length() - b.length()</code>，类型由上下文推断（target typing）。之前用 <b>classe anonyme</b>。</li>
<li><code>@FunctionalInterface</code> 可选，让编译器检查只有一个抽象方法（SAM）。</li>
</ul>
<table><tr><th>接口</th><th>方法</th><th>用途</th></tr>
<tr><td>Predicate&lt;T&gt;</td><td>boolean test(T)</td><td>filter</td></tr>
<tr><td>Function&lt;T,R&gt;</td><td>R apply(T)</td><td>map</td></tr>
<tr><td>Consumer&lt;T&gt;</td><td>void accept(T)</td><td>forEach</td></tr>
<tr><td>Supplier&lt;T&gt;</td><td>T get()</td><td>无参提供值</td></tr></table>
<h4>Stream</h4>
<ul><li><b>不存数据</b>，是作用于源的管道：源 → 中间操作（filter, map, sorted —— <b>lazy</b>）→ 终端操作（collect, forEach, count, sum, reduce, findFirst, allMatch, max/min）触发计算。</li>
<li>Stream <b>只能遍历一次</b>。</li>
<li><code>String::toUpperCase</code> = 方法引用（= <code>s -> s.toUpperCase()</code>）。</li>
<li>findFirst / max / min 返回 <b>Optional</b>。reduce 是最通用的聚合。</li>
<li><code>mapToDouble(p -> p.prix()*p.stock()).sum()</code>；<code>Collectors.groupingBy(Produit::categorie)</code> → Map&lt;String, List&gt;；<code>max(Comparator.comparingDouble(Produit::prix))</code>。</li>
<li><b>record</b>（Java 16）：自动生成构造、访问器 <code>nom()</code>、equals、hashCode、toString。</li></ul>
<pre>noms = [Ada, Alan, Grace, Linus]
.filter(n -> n.length() > 3).map(String::toUpperCase).sorted()
→ [ALAN, GRACE, LINUS]</pre>`,

build:`
<ul>
<li>构建工具自动化：依赖管理（含<b>传递依赖</b>）、编译、测试、打包、发布，可复现。</li>
<li><b>Maven</b>：<b>convention over configuration</b>，<code>pom.xml</code>（XML 声明式）。结构 <code>src/main/java</code>、<code>src/main/resources</code>、<code>src/test/java</code>。</li>
<li>坐标：<b>groupId : artifactId : version</b>。默认仓库 <b>Maven Central</b>；企业私库 Nexus / Artifactory。</li>
<li>生命周期：<b>validate → compile → test → package (.jar/.war) → install (~/.m2 本地) → deploy (共享仓库)</b>。每个 phase 会执行之前所有 phase。<code>mvn clean install</code>：clean 删除已生成文件。</li>
<li>Scope：compile（Maven）/ implementation（Gradle）给应用；<b>test / testImplementation</b> 只在测试时可用，<b>不打进最终包</b>。</li>
<li><b>Gradle</b>：<code>build.gradle(.kts)</code>，<b>Kotlin 或 Groovy</b> 脚本，可写逻辑，更灵活；增量缓存 + 并行；<b>Android 标准</b>。Maven 更简单、企业常用。</li>
<li><b>JSON-B</b>（Jakarta JSON Binding），实现 <b>Yasson</b>（<code>org.eclipse:yasson</code>）：<code>JsonbBuilder.create()</code>，<code>toJson(obj)</code>，<code>fromJson(json, Personne.class)</code>，也支持 List。</li>
<li>定制：<code>JsonbConfig</code> + PropertyOrderStrategy 排序；<code>@JsonbProperty("x")</code> 改名；<code>@JsonbTransient</code> 排除。未知/缺失字段<b>不报错</b>，保持默认值。JDK 不内置 JSON 绑定。</li>
</ul>`,

py:`
<table><tr><th></th><th>Java</th><th>Python</th></tr>
<tr><td>类型</td><td>静态，编译期</td><td>动态，运行期（注解可选不检查）</td></tr>
<tr><td>执行</td><td>编译为 bytecode</td><td>解释执行</td></tr>
<tr><td>构造</td><td>与类同名，<code>new</code></td><td><code>__init__</code>，无 new</td></tr>
<tr><td>this</td><td>this（隐式）</td><td>self（显式第一个参数）</td></tr>
<tr><td>封装</td><td>private/protected 强制</td><td><code>_x</code> / <code>__x</code> 约定，不强制</td></tr>
<tr><td>访问器</td><td>getX/setX</td><td>@property / @x.setter</td></tr>
<tr><td>显示</td><td>toString()</td><td>__str__（print）/ __repr__（调试、容器内）</td></tr>
<tr><td>比较</td><td>equals/hashCode</td><td>__eq__/__hash__</td></tr>
<tr><td>继承</td><td>单继承 extends</td><td>多继承，MRO（C3）</td></tr>
<tr><td>重载</td><td>有</td><td><b>没有</b>：后定义覆盖前定义 → 用默认参数</td></tr>
<tr><td>接口</td><td>interface</td><td>duck typing / ABC / Protocol</td></tr>
<tr><td>运算符重载</td><td>不支持</td><td>__add__, __lt__, __eq__…</td></tr></table>
<ul>
<li><code>__nom</code> → name mangling → <code>_Personne__nom</code>（防继承命名冲突，不防故意访问）。Python 不真正区分私有和保护。</li>
<li>setter 里写 <code>self._age = value</code>，写 <code>self.age</code> 会<b>无限递归</b>。@property 好处：以后从公开属性改成 property，调用方代码不用变。</li>
<li>默认 == 按身份；只定义 __eq__ 不定义 __hash__ → 对象变成 <b>unhashable</b>。</li>
<li>MRO：从左到右（<code>class Amphibie(NageEnEau, MarcheSurTerre)</code> 先找 NageEnEau），<code>Amphibie.__mro__</code>。</li>
<li><b>Duck typing</b>：有方法就能调，没有 → <b>AttributeError</b>（运行时）。</li>
<li><b>ABC</b>：<code>from abc import ABC, abstractmethod</code>，实例化抽象类 → <b>TypeError</b>；显式继承，运行期检查。</li>
<li><b>Protocol</b>（typing）：结构化类型，<b>无需显式继承</b>，由 mypy 检查；加 <code>@runtime_checkable</code> 才能 isinstance。最接近 Java 接口。</li>
<li>组合多种行为：Java 多 implements；Python <b>mixins</b>（多继承）。</li>
<li>排序：<code>__lt__</code> ≈ Comparable；<code>sort(key=lambda v: ...)</code> ≈ Comparator。</li>
<li>列表推导：<code>[表达式(map) for x in 源 if 条件(filter)]</code> ≈ Stream filter+map。</li>
</ul>`,

jpa:`<p class="exp"><b>录屏要点（CV 01）</b>：老师按 JDBC → JPA/Hibernate → SQLAlchemy 的顺序演示；强调 JPA 是<b>规范</b>、Hibernate 是<b>实现</b>；所有写操作在事务里；JPQL 用实体名；@OneToMany 默认 LAZY、@ManyToOne 默认 EAGER。作业：加 Entreprise（一对多）。</p>
<ul>
<li><b>Mismatch objet-relationnel</b>：对象（继承、集合、引用）vs 表（行、主键、外键）。<b>ORM</b> 自动双向转换。没有 ORM → JDBC 手写 SQL、PreparedStatement、ResultSet，拼写错误运行时才发现。</li>
<li><b>JPA = 规范</b>（接口+注解）；<b>Hibernate</b>（最常用）、EclipseLink、OpenJPA = 实现。</li>
</ul>
<table><tr><th>术语</th><th>作用</th></tr>
<tr><td>@Entity</td><td>映射到表的类（@Table(name) 可选）</td></tr>
<tr><td>@Id + @GeneratedValue(IDENTITY)</td><td>主键，由数据库生成</td></tr>
<tr><td>@Column(nullable=false)</td><td>只用于定制；不写也会映射同名列</td></tr>
<tr><td>Persistence Unit</td><td>实体 + 连接配置（META-INF/persistence.xml）</td></tr>
<tr><td>EntityManagerFactory</td><td>创建一次，生产 EntityManager</td></tr>
<tr><td>EntityManager</td><td>CRUD 窗口：persist / find / merge / remove + JPQL</td></tr></table>
<ul>
<li>实体需要<b>空构造函数</b>。<code>hbm2ddl.auto=update</code>：自动建/改表（生产慎用）。H2 = 嵌入式数据库。</li>
<li>persist = 托管，commit 时 INSERT；find(Classe,id) 找不到返回 <b>null</b>；merge = 把 détachée 实体写回；remove = commit 时删除。</li>
<li>写操作必须在<b>事务</b>中：<code>em.getTransaction().begin() … commit()</code>。<code>p.getId()</code> commit 前为 null，之后自动填充。</li>
<li><b>JPQL</b>：<code>SELECT p FROM Personne p WHERE p.nom = :nom</code> —— 操作<b>实体类</b>而不是表；命名参数防 <b>SQL 注入</b>。</li>
<li>关系：Personne <code>@OneToMany(mappedBy="personne", cascade=ALL)</code>；Adresse <code>@ManyToOne @JoinColumn(name="personne_id")</code>（外键在 Many 一侧）。</li>
<li>cascade ALL：删 Personne 也删 Adresse。fetch 默认：<b>@OneToMany LAZY</b>，<b>@ManyToOne EAGER</b>。</li>
</ul>
<table><tr><th>JPA / Hibernate</th><th>SQLAlchemy</th></tr>
<tr><td>@Entity</td><td>继承 DeclarativeBase</td></tr>
<tr><td>@Id / @Column</td><td>mapped_column(primary_key=True)</td></tr>
<tr><td>persistence.xml</td><td>create_engine("url")</td></tr>
<tr><td>EntityManager</td><td>Session</td></tr>
<tr><td>JPQL</td><td>select(...).where(...)</td></tr>
<tr><td>mappedBy</td><td>relationship(back_populates=...)</td></tr></table>
<ul><li><b>Spring Data JPA</b>：<code>interface PersonneRepository extends JpaRepository&lt;Personne, Long&gt;</code>，save/findById/findAll/delete 内置，<code>findByNom</code> 由<b>方法名</b>自动生成。</li>
<li><b>Django ORM</b>：<code>models.Model</code>，<code>ForeignKey(related_name=...)</code>，<code>objects</code> = Manager，<b>makemigrations && migrate</b> 自动生成迁移（JPA 无直接对应）。</li></ul><h4>录屏口头补充</h4><ul>
<li>@GeneratedValue：<b>IDENTITY</b>（数据库逐条自增）、<b>SEQUENCE</b>（预分配一批，适合批量）、<b>TABLE</b>（计数表，最慢最少用）。不要用 Java static 计数器发 id。</li>
<li>提供 getId()，<b>不要 setId()</b>。空构造：框架先 new 空对象再填字段。不写 @Table → 表名 = 类名。</li>
<li>persist 后可能只在 ORM 缓存，<b>commit 才 INSERT</b>；<b>事务只用于修改</b>（读不需要）；可 rollback；用完 em.close()（连接池有限）。</li>
<li>createEntityManagerFactory("coursPU") 名字必须与 persistence.xml 一致。H2：Java 写的轻量库，测试常用，默认用户 sa。</li>
<li>4 种关系：@OneToOne / @OneToMany / @ManyToOne / @ManyToMany。<b>mappedBy 只在双向关系需要</b>；@JoinColumn 可选。cascade（ALL 或 PERSIST/MERGE/REMOVE）放在 <b>Personne</b> 一侧，不放 Adresse。</li>
<li>SQLAlchemy 必须 <code>Mapped[...]</code> 标注类型；<code>with Session(engine) as session</code> 是上下文管理器；select().where() 链式 ≈ Builder。Django 能做迁移，SQLAlchemy 本身只做访问。Java EE → <b>Jakarta</b>（Eclipse 基金会）。</li></ul>`,

test:`<p class="exp"><b>录屏要点（CV 02）</b>：double 比较必须给 delta；@BeforeAll 必须 static；assertThrows 传 lambda；JUnit 4 仍见于老项目；demo boutique-tests（PanierTest/ProduitTest/RemiseTest，用 assertNull/assertNotNull 测 trouverParNom）。</p>
<ul>
<li>自动化测试：一条命令重跑，防止<b>回归</b>，是<b>重构</b>的安全网。main()+if 的问题：失败不停止、无总报告、double 用 == 比较。</li>
<li>词汇：test unitaire（单个方法）、assertion、<b>fixture</b>（测试前准备的状态）、test runner。</li>
<li><b>JUnit 5 = Jupiter</b>（junit-jupiter，scope test）；<b>Surefire</b> 插件在 <code>mvn test</code> 中执行测试，报告在 target/surefire-reports/。测试失败 → 构建失败（可接 CI）。</li>
</ul>
<table><tr><th>注解</th><th>何时</th></tr>
<tr><td>@BeforeEach / @AfterEach</td><td>每个 @Test 前 / 后（新鲜 fixture）</td></tr>
<tr><td>@BeforeAll / @AfterAll</td><td>整个类一次，<b>必须 static</b>（昂贵资源：连接）</td></tr></table>
<ul>
<li>断言：<code>assertEquals(attendu, obtenu, delta)</code>（double 必须 delta）、assertTrue、assertNull、<code>assertThrows(Exc.class, () -> ...)</code>（不抛也失败）、<b>assertAll</b>（全部执行）。</li>
<li>参数化：<code>@ParameterizedTest</code> + <code>@ValueSource</code>（单值列表）/ <code>@CsvSource</code>（多参数）/ <code>@MethodSource</code>（方法生成复杂对象，最灵活）。</li>
<li><code>@Nested</code> 共享上下文分组。命名：<code>methode_scenario_resultatAttendu</code>。测试类在 <code>src/test/java</code> 镜像目录。</li>
</ul>
<table><tr><th>JUnit</th><th>pytest</th></tr>
<tr><td>@Test</td><td>函数名以 test_ 开头（文件 test_*.py / *_test.py）</td></tr>
<tr><td>assertEquals</td><td>assert a == b；浮点 pytest.approx</td></tr>
<tr><td>@BeforeEach</td><td>@pytest.fixture，作为参数注入</td></tr>
<tr><td>assertThrows</td><td>with pytest.raises(ValueError):</td></tr>
<tr><td>@ParameterizedTest</td><td>@pytest.mark.parametrize</td></tr></table>
<ul><li><b>Mock</b>：Mockito <code>when(capteur.lire()).thenReturn(42.0)</code>；Python <code>mocker.patch</code> / <code>.return_value</code>。前提：<b>依赖注入</b>（通过构造函数传入接口），而不是内部 new。</li></ul><h4>录屏口头补充（CV 02）</h4><ul>
<li>目的：<b>防止回归</b>；流程：新功能 → 写测试 → 全部测试通过 → 推送。<b>TDD</b>：先写测试再写代码。</li>
<li><code>0.1+0.2==0.3</code> 可能为假 → delta / approx。有了测试就不用 main() 手动验证。</li>
<li>理想：每个类一个测试类；看<b>覆盖率</b>（红色 = 未覆盖；pytest --cov）。</li>
<li>忘了 scope test → JUnit 被打进交付包。Surefire 继承自 Maven 基础 POM；Gradle 用 <code>gradle test</code>。</li>
<li>Fixture 的意义是<b>省时间和资源</b>；BeforeAll 开共享连接 + BeforeEach 新建干净对象；不需要 AfterEach（GC 回收）。</li>
<li>测成功、失败和<b>边界</b>情况（100% 再充 50 → 100）。参数可来自 CSV 文件。assertThrows 用 lambda，框架替你 catch；断言都有反向版本（assertNotNull、assertFalse）。</li>
<li>单元测试中 <b>mock 掉网络调用</b>；真正测 API 是另一类测试。依赖通过构造函数/setter 注入、依赖接口，不要在类里写死 new。</li></ul>`,

thread:`<p class="exp"><b>录屏要点（CV 03）</b>：最大陷阱 run() ≠ start()；Runnable/lambda 优于 extends Thread；volatile = 可见性；锁顺序一致防死锁；Python 有 GIL → I/O 用线程，CPU 用多进程；TD SkyCompare 比较顺序 / 手动线程 / ExecutorService。</p>
<ul>
<li><b>Processus</b>：独立内存；<b>Thread</b>：同进程内共享内存（优势 + bug 来源）。</li>
<li><b>Concurrence</b> = 同一时段交替推进（单核也行）；<b>parallélisme</b> = 同一时刻多核真正同时执行。</li>
<li>创建：继承 Thread 重写 run()（用掉单继承，不推荐）；<b>实现 Runnable / lambda</b>（推荐）。</li>
<li>⚠️ <b>start()</b> 创建新线程；<b>run()</b> 直接调用 = 在当前线程执行，没有并行，不报错。</li>
<li><b>join()</b>：等待该线程结束。<b>sleep(ms)</b> 抛 <b>InterruptedException</b>（checked），catch 后 <code>Thread.currentThread().interrupt()</code>。</li>
<li>状态：<b>NEW → RUNNABLE → BLOCKED（等锁）/ WAITING / TIMED_WAITING（sleep、限时 join）→ TERMINATED</b>。</li>
<li>setPriority(1–10)：只是提示，不保证。</li>
<li><b>Race condition</b>：<code>compteur++</code> 非原子（读-加-写）。<b>synchronized</b>（方法或块，默认锁 this）保护 section critique。</li>
<li><b>volatile</b>：<b>可见性</b>（每次读最新值），不保证原子性。</li>
<li><b>Deadlock</b>：互相等待对方的锁 → 所有地方<b>按同一顺序加锁</b>。</li>
<li><b>ExecutorService</b>：<code>Executors.newFixedThreadPool(4)</code>，<code>submit</code>，<code>shutdown()</code>，<code>awaitTermination</code>。线程复用，可扩展。</li>
<li><b>Callable&lt;T&gt;</b>（有返回值）+ <b>Future&lt;T&gt;</b>：<code>get()</code> 阻塞到结果，任务异常包装为 <b>ExecutionException</b>。</li>
<li>java.util.concurrent：<b>AtomicInteger</b>（incrementAndGet）、<b>ConcurrentHashMap</b>、<b>ReentrantLock</b>、<b>CountDownLatch</b>（等 N 个线程）、<b>Semaphore</b>（限制并发数）。</li>
</ul>
<table><tr><th>Java</th><th>Python</th></tr>
<tr><td>Thread/Runnable</td><td>threading.Thread(target=...)</td></tr>
<tr><td>start/join</td><td>start/join（相同）</td></tr>
<tr><td>synchronized</td><td>with lock:（threading.Lock）</td></tr>
<tr><td>ExecutorService</td><td>concurrent.futures.ThreadPoolExecutor</td></tr></table>
<ul><li><b>GIL</b>：同一时刻只有一个线程执行 Python bytecode。<b>I/O-bound</b> → threading / ThreadPoolExecutor（等待时释放 GIL）；<b>CPU-bound</b> → <b>multiprocessing</b> / ProcessPoolExecutor；大量轻量 I/O → <b>asyncio</b>（单线程 async/await）。</li>
<li>例：10 次 200ms 读取，顺序 2s，并行 ≈ 200ms。线程池小于任务数 → 多余任务排队，仍能完成。</li></ul><h4>录屏口头补充（CV 03）</h4><ul>
<li>区分 <b>I/O 等待</b> 和 <b>CPU 长计算</b>。线程 = <b>processus léger</b>；两个应用 = 两个进程，变量不共享。</li>
<li>执行顺序由 JVM→OS 决定，<b>无法预测</b>，每次运行可能不同。并发与并行可以叠加。</li>
<li>TD 里“多线程版”和顺序版一样慢 → 多半错用了 <b>run()</b>。start() 把线程放进待执行队列，系统有 CPU 时间时自动调用 run()。</li>
<li>BLOCKED/WAITING 可能永久等待；TIMED_WAITING 有上限。join() = 同步点。等待越长，多线程收益越大。interrupt() 唤醒 sleep。</li>
<li>++ 非原子：10 个线程可能只得 8、9。锁范围太大 → 接近顺序执行。volatile 有性能代价，只给真正共享的变量。</li>
<li>线程池：shutdown() 等已提交任务完成；用 <b>awaitTermination</b> 代替 join（线程被复用）；池大小<b>没有通用规则</b>，靠实验。</li>
<li><b>Callable 有返回值，Runnable 没有</b>；Future ≈ “盒子”（像 Optional），get() 阻塞，isDone() 检查。</li>
<li>AtomicInteger = <b>CAS 无锁</b>，incrementAndGet ≈ ++i，getAndIncrement ≈ i++，<b>只保证单个变量</b>。ConcurrentHashMap 写时局部加锁、读不阻塞。ReentrantLock 可设<b>超时</b>。Semaphore 发 N 个许可。</li>
<li>SkyCompare：顺序 ≈ 6 s，手动线程 ≈ 1.5 s，3 线程池 ≈ 2 s+，6 线程池 ≈ 手动线程。</li></ul>`,

dp:`<p class="exp"><b>录屏要点（CV 04）</b>：模式是共享词汇，不是代码库；“不是看到 if 就上 pattern”；Builder 和 Factory 在常用库里随处可见；Adapter 最容易论证。</p>
<ul><li>设计模式 = 针对反复出现的设计问题的可复用方案，是<b>共享词汇</b>，不是可复制的代码或库。Christopher Alexander（1977，建筑）→ <b>Gang of Four</b>（1994，23 个模式）。</li>
<li>⚠️ 只在问题真实存在时才用，反射性使用只增加复杂度。</li></ul>
<table><tr><th>家族</th><th>作用</th><th>课上模式</th></tr>
<tr><td>Créationnels</td><td>控制对象创建</td><td>Singleton, Builder, Factory</td></tr>
<tr><td>Structurels</td><td>组织对象组合</td><td>Adapter, Decorator</td></tr>
<tr><td>Comportementaux</td><td>组织对象间通信</td><td>Strategy</td></tr></table>
<ul>
<li><b>Singleton</b>：唯一实例 + 全局访问点（ConfigManager 只读一次配置）。Java：<b>private 构造</b> + <code>private static</code> 实例 + <code>public static get()</code>（null 才创建）。Python：重写 <b>__new__</b>。缺点：<b>难以测试</b>多种配置。</li>
<li><b>Builder</b>：解决<b>参数过多的构造函数</b>（布尔参数顺序易错）。<code>new Pizza.Builder("M","fine").avecFromage().epicee().build()</code>。Python 中<b>命名参数 / @dataclass</b> 通常就够了。</li>
<li><b>Factory</b>：集中“选哪个具体类”的逻辑（email/sms/push），调用方不认识具体类，新增类型只改一处。Python 用 dict 映射类。</li>
<li><b>Adapter</b>：把外部库接口（<code>executerTransaction(centimes, devise)</code>）适配成我们的接口（<code>payer(montant)</code>）。换供应商只改 Adapter。最容易正当化的模式。</li>
<li><b>Decorator</b>：同一接口 + 包装另一个对象，运行时组合功能，避免子类组合爆炸（<code>new LoggerHorodate(new LoggerBase())</code>）。</li>
<li><b>Strategy</b>：用接口 + 每种算法一个实现替代巨大 if/elif（运费 standard/express/retrait），运行时选择，新增模式不改旧代码。Python 中一个<b>函数</b>即可。</li>
<li>TP 提示：可换的胜者判定 → Strategy；比赛结束通知多方 → <b>Observer</b>；校验后构建锦标赛 → Builder；按名字建游戏 → Factory。</li>
</ul><h4>⚠️ 老师说这节会问两三个问题：Singleton 与线程安全</h4>
<ol><li>朴素写法 <code>if (instance == null) instance = new ...</code> <b>不是 thread-safe</b>：两个线程同时通过判空 → 两个实例（race condition）。</li>
<li><code>synchronized getInstance()</code>：安全，但每次调用都串行 → 性能瓶颈。</li>
<li><b>Eager</b>：<code>private static final Config INSTANCE = new Config();</code> 类加载时创建，JVM 保证安全；缺点：不用也占资源。</li>
<li><b>Double-checked locking</b>：判空 → synchronized → 再判空，字段必须 <b>volatile</b>（可见性，防止看到半初始化对象）。老师认为仍不推荐。</li>
<li><b>enum Singleton</b>（<code>enum Config { INSTANCE; }</code>）= 老师推荐：JVM 保证线程安全和唯一性。</li></ol>
<p>Singleton = 全局共享唯一实例；难以单元测试（换配置要重启 JVM）；例：打印池、配置。构造函数必须 <b>private</b>。</p>
<ul><li>Builder：设置方法 <b>return this</b>，可检查属性间一致性，build() 最终校验；何时用无固定规则。</li>
<li>Factory：<code>static creer(...)</code> 返回<b>接口类型</b>，调用方不认识具体类；出现两处重复就值得集中。</li>
<li>Adapter = 六边形架构里的 <b>ports & adapters</b>（port = 需求接口）；Python 可用 Protocol。</li>
<li>Decorator：实现同一接口 + 构造函数注入被包装对象，<code>new LoggerNiveau(new LoggerHorodate(new LoggerBase()))</code>，顺序可变。老师说它“被低估”。</li>
<li><b>Adapter vs Strategy</b>：Adapter 解决<b>外部</b>接口不匹配；Strategy 替换<b>内部</b> if/else，运行时切换。</li></ul>`
};

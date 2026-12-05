# 算法浓缩

> 整理时间：2025 年 10 月 1 日

赛前速查用：把常用模板压到最短，重点是每一段后面的易错处。

速查要点：易错点 · 链表写法 · 求二叉树直径 · 二叉层序遍历 · 构造二叉树 · bfs+dijkstra · 回溯dfs · sort · adj · 集合+str · memo+dfs · bellman-ford · johnson+易错处 · stack+heap · dijkstra扩展 · 并查集 · 完全二叉树的知道1构造(见树集)

## 易错点

```text
//dijkstra在不设计多条最短路径的显示时，全部都要初始化 ;dist小优先，中间过程变化都是e,n,e
//并查集注意find()时是find(fa[x])不是find(x)
//将[1,n]和[0,n)区分
```

## 并查集

```cpp
#include<iostream>
using namespace std;
int fa[500];
void init(int n)————————————<集
{
	for(int i=1;i<=n;i++)//等于号别忘
	fa[i]=i;
}
int find(int x)————————————<查
{
	return (x==fa[x])?x:fa[x]=find(fa[x]);
}
是根返根，否则以上为基再找
void unity(int x,int y)————————————<并
{
	x=find(x);y=find(y);
	fa[x]=y;
}双找根，一个之上为另一个
int main(void)
{
	int n;cin >> n;
	init(n);
	unity(1,2);
	unity(2,3);
	unity(4,5);
	cout << find(2) <<" " << find(3) <<"\n" <<find(5) <<" "<<find(4);
	return 0;
}
```

## dijkstra扩展

```text
/*
勿忘止步时return
dist,countt,pre,max的操作逻辑(max实际是该点处获得的信息)
新最短
更新dist，继承之前的count，重置并更新前驱pre，增加当前的值max
等于最短
dist无操作，countt去+countt现，添加pre(若有平行并已有则排除),选择最大的max;

只有pre，是之前初始化为-1（只有一个路径下）或只resize(因为是多层)的在dist更新时更新的
mx,dist,countt都要先初始化，
path,allpath可以不resize

mx在dist最短时mx[去]=mx[现]+新增[去]，countt保持,pre重置并压入
dist等于最短时，countt增加[去+现]，mx在两条路上做选择与dist逻辑一致，压入前驱pre
*/
```

## stack+heap

```cpp
stack<类型> a;
priority_queue<...> a;//默认大根
栈,堆:push,pop,top,size,empty;

堆的第二种处理方式://按照数组方式构建，优点在于灵活访问，缺点是添加与删除有些操作
include<algorithm>

vector<int> vec;
make_heap(vec.begin(),vec.end());//默认大根

添加元素vec.push_back(15);
调整位置push_heap(vec.begin(), vec.end());

调整开头到队尾pop_heap(vec.begin(), vec.end());
弹出元素vec.pop_back();


std::sort_heap(vec.begin(), vec.end());//升序<小根堆>
```

## johnson

```text
虚拟节点bellman-ford+dist前减后+dijkstra
	johnson
		添加全连接节点,边权为0
		bellman-ford获取dist//遍历时包括虚拟节点
		所有节点为源遍历全边{//不包括虚拟节点
			e.wgt=dist[目前]-dist[e.to];
		}
		dijkstra
		//防止不连通图,所以用虚拟节点
```

### johnson · 易错点

```cpp
1.队中取出信息时,first为nowdist，因为pq.push({dist[s],s});勿弄反
2.vector<int,int>错,中间加上pair<>,最后使用greater<>比cmp方便
3.开头读取边数据时不要用节点为循环次数，读取m(一般),不要读为无向图,因为加负权比负环，johnson本就用于处理负权，所以用它不无向图
4.虚拟节点直接遍历所有前面的节点adj[虚拟节点在最后].push_back({遍历的节点，0})
5.Bellman-ford时遍历节点-1次，此处的节点包含虚拟节点
6.e.wgt += dist[j] - dist[e.to];不是=
7.dijkstra时dist是重开的,因为bellman-ford已经获得非负e.wgt了
8.记得保存原dsit,vector<int> h(dist.begin(), dist.begin()+n);
9.输出时，真正的dist[d]=dist[d] - ( h[s] - h[d] );
```

## bellman-ford

```text
设定初始节点+节点-1次全部边松弛+最后一次进入松弛就负环
		bellman-ford
		初始化初节点//否则全是无效数据
		遍历(节点-1次){
			所有节点为源遍历全边{
				松弛操作：排除无效数据
						...
			}
		}
		f=0;
		遍历全边{
			if(仍进入松弛操作) f=1;
		}
		if(f)有负环
		//负环是无法处理的，能处理的是负权
```

## 链表写法

```cpp
普通遍历方式为while(cur!=nullptr){cur=cur->next;}，数组与其相互转换很重要{数组化链表，pre给到a[0],从1开始遍历{创造当前，pre指向当前，pre跳到当前}最后把末尾指向null}
struct LinkNode{
	int val;
	LinkNode* next;
	LinkNode(int x):val(x),next(nullptr){}
};
```

## 求二叉树直径

```text
法1.adj求最远，再最远出发求最远
法2.    int mx=0,ans;
    int dfs(TreeNode* root){
        if(root==nullptr) return 0;
        int l=dfs(root->left);
        int r=dfs(root->right);
        ans=max(ans,l+r+1);//遍历，返回当前最大值
        return max(l,r)+1;
    }
```

## 二叉层序遍历

```cpp
直接先序，但维持deep值，每次访问就压到哈希表<int,vector<int>>的vector<int>里
前序+哈希
```

## 构造二叉树

```cpp
前序：
先构造中序为键，下标为值的哈希表，用于访问时通过根的值来确定其在中序的位置，用范围来限制哪些根是有效的子根
从前序数组k++拿根，建节点，访问左右；
前序和中序构建是从前序的第一个节点开始构建树，先构建左子树，再构建右子树。
后序和中序构建是从后序的最后一个节点开始构建树，先构建右子树，再构建左子树。
struct TreeNode{
	char val;
	TreeNode* lft;
	TreeNode* rgt;
	TreeNode TreeNode(char x):val(x),lft(nullptr),rgt(nullptr){}
};
TreeNode* prebuild(范围){
	if(不符范围) return nullptr;
	值=数组/*前序左右，后序右左*/

	TreeNode* root=new TreeNode(值);

	用值与哈希表-获取值在中序位置

	root->lft=prebuild(l,位置-1);//前序左右，后序右左
	root->rgt=prebuild(位置+1,r);
	return root;
}
再浓缩————————————
构造中序的哈希<值，下标>
建树{
	非法范围return nullptr
	拿值//前序左右，后序右左
	用值建根
	值推中位
	建子节点//前序左右，后序右左
}
再再浓缩——————————
值
范
建根
左根（范）
右根（范）
```

## bfs+dijkstra

```cpp
//后面浓缩dijkstra,bellman-ford
/*
void bfs(int x,int y){
	改信息，入队
	while(){
		出队
		遍历
		改信息，入队
	}
}
信息：dist,vis...

声明邻接表
void dijkstra(初始编号){
	改信息，入队
	while(){
		出队
		遍历
		改信息，入队
	}
}
信息：dist

bfs的队是x,y
dijkstra的队是dist,code

最精简版
bfs或dijkstra{入，while(){出，遍，入}}
```

## 回溯dfs

```cpp
dfs
画图，分析操作
操作-下一层-恢复
遍历方式：单次单次or	for(){操作,dfs,恢复}
```

## sort

```cpp
	sort(v.begin(),v.end(),[](const w&q,const w&p){
		if(q.a!=p.a) return q.a>p.a;
		else if(q.b!=p.b) return q.b<p.b;
		else return q.c<p.c;
	});
注意：set,map不是使用sort排序的，而是在定义时加上cmp
对priority_queue	set	map		使用cmp，对于set,map只能比较键，不可比值,对于sort，则使用cmp()
对vector<string>进行sort排序是允许的，对vector<char>也允许，对于string内部的字符本身也可以排序//定义好cmp里
的对象类型即可

总之：对容器内部均可以排序，只要内部的对象写对
```

### 对priority_queue

```cpp
struct pair3{

};
 struct cmp{
 	bool operator()(const pair3&a,const pair3&b)const{

	 }
 };

priority_queue<pair3,vector<pair3>,cmp>
```

### 对set类

```cpp
struct cmp{
    bool operator()(const int&a,const int&b)const{
        return a<b;
    }
};
    set<int,cmp> st;

sort(..,..,cmp());
```

### 对map类

```cpp
struct cmp{
    bool operator()(const 键类型&a,const 键类型&b)const{
        return a<b;
    }
};
sort(...,...,cmp());
```

## adj

```cpp
struct edg{
	int to,wgt;
};
vector<vector<edg>> adj;
adj[][].push_back({});
```

### 结构体形式

```cpp
struct tree{
	struct l,r;
	int val;
	//constuct method
}

void preorder(tree* root){
	if(root==nullptr) return;
	//operator
	preorder(root->l);
	preorder(root->r);
	return;
};

void preorder(tree* root){
	if(root==nullptr) return;
	//operator
	preorder(root->l);
	preorder(root->r);
	return;
*/
```

### 邻接表形式（针对数节点）

```cpp
数字下均使用邻接表式，edg只含to
对于无向图，直接遍历，对于无向图，遍历前用vis or传入参数parroot，来防止回头。
struct edg{
	int to;
}
vector<vector<edg>> adj;
preorder(int root,int par){		//或无par，但下方要更新vis
	if(adj[root].empty()){....
	操作
	for(const auto&e:adj[root]){
		if(e.to==par) continue; //或if(vis[root]==1) 		对于单向图，则无此行
		preorder(..);
	}
}
```

## 集合+str

```cpp
/*set,map,unordered_map,multimap
不用声明大小
不会出现重复的元素
用count(键)来判断该键的数量,size()可用于判断大小
使用insert(键) or insert(键,值)来push_back()，已有键则不会添加(multi除外),对于二元的用{1，2}
可使用for(const auto&x:变量名)来遍历，对于map类,first为键,second为值
set的访问没有意义，其修改可以删除再添加
[	map类的[键]被用于访问
	若键为已有的,对于非multi是修改,对于multimap仍是添加
	若键是未有的，则为添加	]
multimap不能使用，a[hash]=x来修改或添加 与访问
multimap可以排序，但是以键来排的
//如果要排值，要在入map前排好入，或遍历出后排好，其遍历是按入的顺序遍历的


对于multimap有（只要键有值，不论单个或多个，都如此统一处理）
auto range = b.equal_range(键)
for(auto it = range.first;it!=range.second;it++){
	it.first为键，it.second为值

//对于有多个值的键，有可能中间存在空，遇到空要跳过(用count)，[否则会仍输出\n]
}————代号1

replace(起始位置,长度,串)=erase(起始位置,长度)+insert(起始位置,串)
substr(起始位置,长度)

size_t pos = str.find(字符or子串)
size_t pos = str.find(字符or子串，寻找的起始位置)；
if(pos != string::npos){
	pos为位置
}————代号2

代号1,2类似
*/
//对于被替换的，首字母为键录入multimap
//对于要替换的，首字母查询被替换的即可
//可用map实现dfs记忆化 ,如果遇到则返回..
//multimap可以排序，但是以键来排的
//如果要排值，要在入map前排好入，或遍历出后排好 <-如果不设置的话

代号1,2类似

//cin和getline(cin, )之间最好有cin.ignore()避免无法完全输入
```

## memo+dfs

```cpp
声明存储元
void dfs(){
	止步条件
	已有存储则返回存储
	操作
	添加存储
}
一种情况
vector<int> memo; // 缓存中间结果

int dfs(状态参数) {
    if (达到终止条件) return 基础解;
    if (memo[状态] != -1) return memo[状态];  // 已计算则直接返回

    int res = 初始化值;
    for (所有可能的选择分支) {
        res = 根据分支结果合并（如取max/min/累加）
    }
    memo[状态] = res;  // 记录结果
    return res;
}
```

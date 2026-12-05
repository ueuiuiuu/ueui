# 路径扩展集

> 整理时间：2025 年 4 月 16 日

以 Dijkstra 为主线，从最短路计数一路扩展到记录节点、枚举多条最短路径。

## 路径数+人数+有选择性的单路径

```cpp
#include<iostream>
#include<vector>
#include<climits>
#include<queue>
using namespace std;
struct edg{
	int to,wgt;
};
vector<vector<edg>> adj;
vector<int> dist,countt,pre,people,mx;
int n,m,s,d;
void dijkstra(){
	priority_queue<pair<int,int>,vector<pair<int,int>>,greater<pair<int,int>>> pq;
	dist[s]=0;
	mx[s]=people[s];
	countt[s]=1;
	pq.push({dist[s],s});
	while(!pq.empty()){
		int nowdist = pq.top().first;
		int code = pq.top().second;
		pq.pop();
		if(nowdist>dist[code]) continue;
		for(auto&e:adj[code]){
			if(e.wgt+nowdist<dist[e.to]){
				dist[e.to]=nowdist+e.wgt;
				countt[e.to]=countt[code];
				mx[e.to]=mx[code]+people[e.to];
				pre[e.to]=code;
				pq.push({dist[e.to],e.to});
			}
			else if(e.wgt+nowdist==dist[e.to]){
				countt[e.to]+=countt[code];
				if(mx[e.to]<mx[code]+people[e.to]){
					mx[e.to]=mx[code]+people[e.to];
					pre[e.to]=code;//改路
				}
			}
		}
	}
}
int main(void){
	cin >> n >> m >> s >> d;
	for(int i=0;i<n;i++){int x;cin >> x;
		people.push_back(x);
	}
	countt.assign(n+1,0);
	mx.assign(n+1,0);
	pre.assign(n+1,-1);
	dist.assign(n+1,INT_MAX);
	adj.resize(n+1);
	for(int i=0;i<m;i++){
		int u,v,w;
		cin >> u >> v >> w;
		adj[u].push_back({v,w});
		adj[v].push_back({u,w});
	}
	dijkstra();
	cout << countt[d] <<" "<< mx[d] <<"\n" ;
	vector<int> rev;
	for(int at=d;at!=-1;at=pre[at]){
		rev.push_back(at);
	}
	for(int i=rev.size()-1;i>=0;i--){
		if(i==rev.size()-1) cout <<rev[i];
		else cout <<" " << rev[i];
	}
	return 0;
}
```

## 多路径计数+显示节点+再选择

```cpp
#include<iostream>
#include<vector>
#include<climits>
#include<algorithm>
#include<queue>
using namespace std;
struct edg{
	int to,wgt;
};
vector<vector<edg>> adj;
vector<int> dist,countt,path,population,mx;
vector<vector<int>> pre,allpath;
int n,m,s,d;
void dijkstra(){
	priority_queue<pair<int,int>,vector<pair<int,int>>,greater<pair<int,int>>> pq;
	dist[s]=0;
	countt[s]=1;
	mx[s]=population[s];
	pq.push({dist[s],s});
	while(!pq.empty()){
		int nowdist = pq.top().first;
		int code = pq.top().second;
		pq.pop();
		if(nowdist>dist[code]) continue;
		for(auto&e:adj[code]){
			if(e.wgt+nowdist<dist[e.to]){
				dist[e.to]=e.wgt+nowdist;
				countt[e.to]=countt[code];
				pre[e.to].clear();
				pre[e.to].push_back(code);
				//mx[e.to]+=population[e.to];
				mx[e.to]=mx[code]+population[e.to];
				pq.push({dist[e.to],e.to});
			}
			else if(e.wgt+nowdist==dist[e.to]){
				countt[e.to]+=countt[code];
				if(mx[code]+population[e.to]>mx[e.to]){
					mx[e.to]=mx[code]+population[e.to];
				}
				int f=0;
				for(int x:pre[e.to]){
					if(x==code){f=1;break;
					}
				}
				if(!f){
					pre[e.to].push_back(code);
				}
			}
		}
	}
}
void getall(int node){
	path.push_back(node);
	if(node==s){
		reverse(path.begin(),path.end());
		allpath.push_back(path);
		reverse(path.begin(),path.end());
		path.pop_back();//漏return
		return;
	}
	for(auto&x:pre[node]){
		getall(x);
	}
	path.pop_back();
}
int main(void){
	cin >> n >> m >> s >> d;
	adj.resize(n+1);
	pre.resize(n+1);
	dist.assign(n+1,INT_MAX);
	population.assign(n+1,0);
	countt.assign(n+1,0);
	mx.assign(n+1,0);
	for(int i=1;i<=n;i++){
		int x;cin >> x;
		population[i]=x;
	}
	for(int i=0;i<m;i++){
		int u,v,w;
		cin >> u >> v >> w;
		adj[u].push_back({v,w});
	}
	dijkstra();
	getall(d);
	cout << "距离：" << dist[d]<<endl;
	cout << "路径：" << countt[d]<<endl;
	cout << "最大: " << mx[d]<<endl;
	for(auto&x:allpath){
		for(auto&xx:x){
			cout << xx <<" ";
		}
		cout <<"\n";
	}
	return 0;
}
```

## 多路径节点

```cpp
#include<iostream>
#include<queue>
#include<vector>
#include<climits>
#include<algorithm>
using namespace std;
struct edg{
	int to,wgt;
};
vector<vector<edg>> adj;
vector<int> dist,path,countt;
vector<vector<int>> pre,allpath;
int n,m,s,d;
void dijkstra(){
	priority_queue<pair<int,int>,vector<pair<int,int>>,greater<pair<int,int>>> pq;
	dist[s]=0;
	countt[s]=1;
	pq.push({dist[s],s});
	while(!pq.empty()){
		int nowdist = pq.top().first;
		int code = pq.top().second;
		pq.pop();
		if(nowdist>dist[code]) continue;
		for(auto&e:adj[code]){
			if(e.wgt+nowdist<dist[e.to]){
				dist[e.to]=nowdist+e.wgt;
				countt[e.to]=countt[code];
				pre[e.to].clear();
				pre[e.to].push_back(code);//
				pq.push({dist[e.to],e.to});
			}
			else if(e.wgt+nowdist==dist[e.to]){
				countt[e.to]+=countt[code];
				//int f=0;
				//for(int x:pre[e.to]){
				//	if(x==code) {f=1;break;
				//	}
				//}
				//if(!f){
					pre[e.to].push_back(code);//有平行边就检测去重，否则直接加
				//}
			}
		}
	}
}
void getall(int node){//path,allpath都不用resize，但pre要，因为dijsktra要引用
	path.push_back(node);
	if(node==s){
		reverse(path.begin(),path.end());
		allpath.push_back(path);
		reverse(path.begin(),path.end());
		path.pop_back();
		return;//
	}
	for(int x:pre[node]){
		getall(x);
	}
	path.pop_back();
}
int main(void){
	cin >> n >> m >> s >> d;
	adj.resize(n+1);
	dist.assign(n+1,INT_MAX);
	countt.assign(n+1,0);
	//pre.assign(n+1,vector<int>(-1));//《-此处的pre是二维的，不用直接赋值的方式添加值，此处用-1会空间过大，所以resize即可
	pre.resize(n+1);
	for(int i=0;i<m;i++){
		int u,v,w;
		cin >> u >> v >> w;
		adj[u].push_back({v,w});
	}
	dijkstra();
	getall(d);
	cout << dist[d] <<" " << countt[d] <<endl;
	cout<<"路过：\n";
	for(auto&x:allpath){
		for(auto&xx:x){
			cout << xx <<" ";
		}
		cout <<"\n";
	}
	return 0;
}
```

## 计最短路径数+所过节点《一个最短路径》的练习

```cpp
#include<iostream>
#include<queue>
#include<vector>
#include<climits>
using namespace std;
struct edg{
	int to,wgt;
};
vector<vector<edg>> adj;
vector<int> dist,count,pre;
int n,m,s,d;
void dijkstra(){
	priority_queue<pair<int,int>,vector<pair<int,int>>,greater<pair<int,int>>> pq;
	dist[s]=0;
	count[s]=1;
	pq.push({dist[s],s});

	while(!pq.empty()){
		int nowdist = pq.top().first;
		int code = pq.top().second;
		pq.pop();

		if(nowdist>dist[code]) continue;
		for(auto&e:adj[code]){
			if(e.wgt+nowdist<dist[e.to]){
				dist[e.to]=nowdist+e.wgt;
				count[e.to]=count[code];
				pre[e.to]=code;
				pq.push({dist[e.to],e.to});
			}
			else if(e.wgt+nowdist==dist[e.to]){
				count[e.to]+=count[code];
			}
		}
	}
}
int main(void){
	cin >> n >> m >> s >> d;
	adj.resize(n+1);
	dist.assign(n+1,INT_MAX);
	count.assign(n+1,0);
	pre.assign(n+1,-1);
	for(int i=0;i<m;i++){
		int u,v,w;
		cin >> u >> v >> w;
		adj[u].push_back({v,w});
	}
	dijkstra();
	cout << dist[d] << " " << count[d] <<"\n";
	for(int now=d;now!=-1;now=pre[now]){
		cout << now << " ";
	}
	return 0;
}//5:08
```

### 样例与总结

```text
单个最短路径样例
4 4 1 4
1 2 1
1 3 3
2 4 1
3 4 2
多最短路径样例
4 5 1 4
10 10 10 10
1 2 1
1 3 3
1 4 2
2 4 1
3 4 2
```

### 0-based

```text
4 5 0 3
10 10 10 10
0 1 1
0 2 3
0 3 2
1 3 1
2 3 2
/*
整体总结
1.求最短路径数：是新最短路径c去=c现，是旧最短路径就c去+=c现
2.求所过节点(1条)：是新最短路径就pre去=现，最后倒着遍历pre就行(给到数组再反转正向输出或许无必要)
3.求所过节点(多条)：是新最短路径就pre去clear+pre去.push(现)【相当于2】,是旧最短路径就遍历一般之前的，是新pre节点就压入
最后用回溯dfs找路
*/
```

## 多个最短路径经过的节点 （加上注释版）

```cpp
#include<iostream>
#include<vector>
#include<queue>
#include<algorithm>
#include<climits>
using namespace std;

struct edg {
    int to, wgt;
};

vector<vector<edg>> adj;
vector<int> dist;
vector<vector<int>> pre;  // 前驱节点列表
int n, m, s, d;

void dijkstra() {
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;
    dist[s] = 0;
    pq.push({dist[s], s});

    while (!pq.empty()) {
        int nowdist = pq.top().first;
        int u = pq.top().second;
        pq.pop();

        if (nowdist > dist[u]) continue;

        for (auto &e : adj[u]) {
            int new_dist = nowdist + e.wgt;
            if (new_dist < dist[e.to]) {
                dist[e.to] = new_dist;
                pre[e.to].clear();
                pre[e.to].push_back(u);
                pq.push({new_dist, e.to});
            } else if (new_dist == dist[e.to]) {//有多条路就有这段，count与pre
                // 检查是否已存在该前驱，避免重复添加
                bool found = false;
                for (int v : pre[e.to]) {
                    if (v == u) {
                        found = true;
                        break;
                    }
                }
                if (!found) {
                    pre[e.to].push_back(u);
                }
            }
        }
    }
}
//使用dfs回溯找路，一次走一条，走到起点就压入
void collectPaths(int node, vector<int>& path, vector<vector<int>>& allPaths) {
    path.push_back(node);
    if (node == s) {
        reverse(path.begin(), path.end());
        allPaths.push_back(path);
        reverse(path.begin(), path.end());  // 恢复路径以便回溯
        path.pop_back();
        return;
    }
    for (int prev : pre[node]) {
        collectPaths(prev, path, allPaths);
    }
    path.pop_back();
}
//压入当前节点，若是起点就翻转path压入allpath,又反转回去再弹出path
//止步操作
//遍历前面
//回溯

//压入path，止步(turn压入All ruen ,弹出path)，遍历path,递归node，弹出path
void getallpath(int node){
	path.push_back(node);
	if(node==s){
		revser
		allpath.push(pat)
		rev
		pat.pop
		return
	}
	for(cons){
		getallpath(x);
	}
	pat.po
}

int main() {
    cin >> n >> m >> s >> d;
    adj.resize(n + 1);
    dist.assign(n + 1, INT_MAX);
    pre.resize(n + 1);

    for (int i = 0; i < m; ++i) {
        int u, v, w;
        cin >> u >> v >> w;
        adj[u].push_back({v, w});
    }

    dijkstra();

    vector<vector<int>> allPaths;
    vector<int> path;
    collectPaths(d, path, allPaths);

    cout << "最短路径长度：" << dist[d] << endl;
    cout << "所有最短路径的节点序列：" << endl;
    for (auto &p : allPaths) {
        for (int node : p) {
            cout << node << " ";
        }
        cout << endl;
    }

    return 0;
}
```

## 自写_获取节点版

```cpp
#include<iostream>
#include<vector>
#include<queue>
#include<algorithm>
#include<climits>
using namespace std;
struct edg{
	int to,wgt;
};
vector<vector<edg>> adj;
vector<int> dist,pre;
int n,m,s,d;
void dijkstra(){
	priority_queue<pair<int,int>,vector<pair<int,int>>,greater<pair<int,int>>> pq;
	dist[s]=0;
	pq.push({dist[s],s});

	while(!pq.empty()){
		int nowdist = pq.top().first;
		int code = pq.top().second;
		pq.pop();
		if(nowdist>dist[code]) continue;
		for(auto&e:adj[code]){
			if(nowdist+e.wgt<dist[e.to]){
				dist[e.to]=nowdist+e.wgt;
				pre[e.to]=code;
				pq.push({dist[e.to],e.to});
			}
		}
	}
}
int main(void){
	cin >> n >> m >> s >> d;
	adj.resize(n+1);
	dist.assign(n+1,INT_MAX);//注意INT_MAX
	pre.assign(n+1,-1);
	for(int i=0;i<m;i++){
		int u,v,w;
		cin >> u >> v >> w;
		adj[u].push_back({v,w});
	}
	dijkstra();
	vector<int> path;
	for(int now=d;now!=-1;now=pre[now]){
		path.push_back(now);
	}
	reverse(path.begin(),path.end());
	cout<<"节点路径：";
	for(auto&x:path){
		cout << x<<" ";
	}
	cout <<"\n最短路径：" << dist[d];
	return 0;
}
*/
```

## 获取所过节点

```cpp
添加前驱数组，初始为-1
随dist更新，pre[去]=pre[现]
从终点到起点遍历pre(now=d,now!=-1,now=pre(now)),遇到开头的-1就结束,给到数组path
反转path，输出
#include<iostream>//prev是关键字，占用了
#include<queue>
#include<vector>
#include<climits>
#include<algorithm>
using namespace std;
struct edg{
    int to,wgt;
};
vector<vector<edg>> adj;
vector<int> dist;
vector<int> pre;  // 新增前驱数组
int n,m;
int s,d;

void dijkstra(){
    priority_queue<pair<int,int>,vector<pair<int,int>>,greater<pair<int,int>>> pq;
    dist[s] = 0;
    pq.push({dist[s], s});

    while(!pq.empty()){
        int nowdist = pq.top().first;
        int code = pq.top().second;
        pq.pop();

        if(nowdist > dist[code]) continue;

        for(auto& e : adj[code]){
            if(e.wgt + nowdist < dist[e.to]){
                dist[e.to] = e.wgt + nowdist;
                pre[e.to] = code;  // 更新前驱节点
                pq.push({dist[e.to], e.to});
            }
        }
    }
}

int main(void){
    cin >> n >> m >> s >> d;
    adj.resize(n+1);
    dist.assign(n+1, INT_MAX);
    pre.assign(n+1, -1);  // 初始化前驱数组

    for(int i=0; i<m; i++){
        int u, v, w;
        cin >> u >> v >> w;
        adj[u].push_back({v, w});
    }

    dijkstra();

    // 输出最短距离
    cout << dist[d] << endl;

    // 构建路径
    vector<int> path;
    for(int at = d; at != -1; at = pre[at]){
        path.push_back(at);
    }
    reverse(path.begin(), path.end());

    // 输出路径节点
    for(size_t i=0; i<path.size(); i++){
        cout << path[i] << " ";
    }

    return 0;
}
*/
/*
4 4 1 4
1 2 1
1 3 3
2 4 1
3 4 2
新增了一个prev数组用于记录每个节点的前驱节点

在Dijkstra算法更新最短路径时，同步更新前驱节点

通过反向追踪前驱节点构建完整路径

输出时先输出最短路径长度，再输出路径上的所有节点
*/
```

## 计数版

```cpp
简化版理解：等于最短路则+，是最短路则更新

处理方式，声明一个count数组，初始化为0，初始dist[s]时初始count[s]=1,
在松弛dist的时候count[去]=count[现]，若等于最短路，就count[去]+=count[现]
#include<iostream>
#include<queue>
#include<vector>
#include<climits>
using namespace std;

struct edg {
    int to, wgt;
};

vector<vector<edg>> adj;
vector<int> dist;
vector<int> count; // 新增计数器数组
int n, m, s, d;

void dijkstra() {
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;
    dist[s] = 0;
    count[s] = 1; // 起点到自身的路径数为1
    pq.push({0, s});

    while (!pq.empty()) {
        int nowdist = pq.top().first;
        int u = pq.top().second;
        pq.pop();

        if (nowdist > dist[u]) continue;

        for (auto &e : adj[u]) {
            int v = e.to;
            int new_dist = nowdist + e.wgt;

            if (new_dist < dist[v]) {
                dist[v] = new_dist;
                count[v] = count[u]; // 发现更短路径，重置计数器
                pq.push({new_dist, v});
            } else if (new_dist == dist[v]) {
                count[v] += count[u]; // 找到相同长度路径，累加计数器
            }
        }
    }
}

int main() {
    cin >> n >> m >> s >> d;
    adj.resize(n + 1);
    dist.assign(n + 1, INT_MAX);
    count.assign(n + 1, 0); // 初始化计数器

    for (int i = 0; i < m; i++) {
        int u, v, w;
        cin >> u >> v >> w;
        adj[u].push_back({v, w});
    }

    dijkstra();
    cout << count[d] <<" " << dist[d]; // 输出最短路径条数

    return 0;
}
*/
/*输入
4 5 1 4
1 2 1
1 3 3
1 4 2
2 4 1
3 4 2
*/
```

## 基础版

```cpp
#include<iostream>
#include<queue>
#include<vector>
#include<climits>
using namespace std;
struct edg{
	int to,wgt;
};
vector<vector<edg>> adj;
vector<int> dist;
int n,m;
int s,d;
void dijkstra(){
	priority_queue<pair<int,int>,vector<pair<int,int>>,greater<pair<int,int>>> pq;
	dist[s]=0;
	pq.push({dist[s],s});

	while(!pq.empty()){
		int nowdist = pq.top().first;
		int code = pq.top().second;
		pq.pop();
		if(nowdist>dist[code]) continue;
		for(auto&e:adj[code]){
			if(e.wgt+nowdist<dist[e.to]){
				dist[e.to]=nowdist+e.wgt;
			}
		}
	}
}
int main(void){
	cin >> n >> m >> s >> d;
	adj.resize(n+1);
	dist.assign(n+1,INT_MAX);
	for(int i=0;i<m;i++){
		int u,v,w;
		cin >> u >> v >> w;
		adj[u].push_back({v,w});
	}
	dijkstra();
	cout << dist[d];
	return 0;
}
*/
```

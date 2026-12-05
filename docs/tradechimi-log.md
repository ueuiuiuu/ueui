# 最后一个古法编程项目

下面这个，是我的第一个古法自研并部署的项目，是在25年11月开始的，即Tradechimi这个项目[点击前往](https://github.com/ueuiuiuu/Tradechimi/tree/main)，下面是todoList的日志，那时候，似乎什么都没发生，但其前端，在有良好的提示词的情况下，已经可以AI辅助了

<img src="../assets/images/tradechimi/tradechimi.jpg" alt="Tradechimi 首页" style="max-width:100%;height:auto;max-height:480px;border-radius:8px;">

*Tradechimi 的首页：按校区（沙河 / 学院路）筛选，按最近发布或将要到期排序。*

## 古法编程部分

项目从头到尾的 todoList 日志，下面是当时的原文，一个字都没有改。

```text {.uh-verbatim}
LoginInterceptor 中要 user.setNickname("");// 要从 Redis 中拿
userServiceImpl 中要 // 设置 username : nickname 到 Redis

或许不如此，nickname 应该在 update 接口中设置，并给到localDO
对于 Update 语句，前端必须传 至少有 username password的数据

更新操作里 可以添加 nickname，并给到 Redis

更新接口想着先增后删 促使 将 注册方法 转化为 新增数据（改参数为 对象 [因为多了 nickname 要传]）

不允许直接改用户名，只能改 nickname

username-nickname

1. update 中要添加 若设置了 联系方式【类型(qq wx phone)-信息】 则添加到 redis 【username - method】
并保存到 username conduct 表
若没有添加，则正常改 nickname 即可
【之前的注销 要删掉 conduct 对应的 redis】 [ 提供 改 nickname conduct password ]
[ 目前为止，有 username-nickname-password表,username-type-contact表 ,username-nickname, username-conduct(int, String) ]
ok

2. 登出接口 [ 应该删 stpToken[有方法], redis 中的 username ]
ok

3. 注册 insert 的时候应该生成 随机 nickname
ok

4. 查询 userInfo 接口 [ 返回了 nickname username, typesList, ContactList ]
ok

update 的前端，可以添加多种 联系类型 - 信息. 前端改的时候，发改的信息+其他信息保持原样。不能只发改的信息

userThreadLocal 是用于保持当前请求 username 的，其实也可以用 stp 的

避免大 key :
使用 tag-set 是可行的，set 表示活跃状态的 tid 即可，一方面 set 好做 交集，其次也能去重
由于 key-set 本身无法 使用 expire 故使用 手动删除；我一个 set 占 5-7 大小， 6b * 10000个 = 60 kb 而
一个区 差不多 5000 人，假设每个人同时都发两个，才能达到要求。
另外，要采用策略模式，根据配置，选择性的提供在线时间上线
另外，默认查询会自动带上校区 和 搜索查询必须至少带上一个标签 [ 最大就是校区标签 ]
另外，可以给曝光时间长地收钱 [ 可以降低长时间的key ]

5.
 # 1. 获取标签1和标签2的交集（同时属于两个标签的文章ID）
 SINTER tag:标签1 tag:标签2  # 返回 tid2, tid3

 # 2. 交集总数
 SINTERSTORE tag:temp:inter tag:标签1 tag:标签2
 SCARD tag:temp:inter

 # 3. 分页查询
 SRANGE tag:temp:inter 0 1

 # 4. 删除临时Set
 DEL tag:temp:inter
ok

6. 查询接口 out
ok (还查 MQ 的处理)

7. 提高查询效率，查询时可以忽视过期的，发出消息，后面拿一个线程慢慢消费去删除redis 与 sql 也好控制速率。
也可以来个 策略模式
ok

8. 发布接口
实现策略模式的时间标签提供，即发布页面显示的可选择的时间标签是可以被限制的。其余标签随便返回即可
前端需要在提交 tidInfo 时，将选择的 到期时间标签 和 endTime 结合起来发送 [标签只设置]
[扩展: 可以实现不同用户对于 可选择的时间 不同，长时间的曝光需要钱。其中涉及权限问题，暂不实现]
[目前看，前端限制几个时间标签即可，可以不提供时间标签 [这样就不能通过时间标签来搜到了]，但是endTime一定要有。即这二者是分开的，但若都有的话，startTime的标签要和startTime的数据一直，endTime也同理，这是前端要限制的]
[不传入tid, 生成 tid 后要给到 user_tids 的数据库] ok
ok

9. 查询接口 in ( 返回 detail )
真ok

10. 前端根据 查询out 的结果 可按照 最近发布 与 将要到期 的顺序来排序

11. 搜索时标签选择接口 (返回 tag - num) [前端要实现模糊匹配搜索标签 与 按照 num 排序 与 限制必须至少选一个标签，后端只负责传数据] [默认会传来如外层页面一样的默认标签]
后端直接返回所有 tag - num
ok

12. 帖子的更改接口 [前端不可以改 tid , 前端要传来 tid, 要修改的部分会给值到 TidInfoDTO, 没有给到值的默认为 null] [重新 set 一下 redis 与 sql]
ok

13. 线程池策略调节api
ok

14. 添加标签接口
[没必要 TidInfo 的 Launch Update，都是直接使用传入的 tag 本来就是想加就加]

14. 可提供 隐藏(不再被搜索并标记删除) 功能，直接发 tid 给 mq [帖子删除功能]
ok

15. 查询自身帖子信息接口[获取user_tids，并给到 缓存] [只根据 username 返回 tids，然后前端用 tids 请求]
 [15 做外层， 12 做内层 结合做一个页面]
 getUserTids 完全就作为从数据库中查 username 对应的 tids 即可，前端自己根据 tid 发出 getTidInfo 请求来获得全部信息
 应该连带着连 like 也查了 [最后没有如此] [实际上最后还是给出了底层上的连在一起的方法]
 [实际上是 查 tid 没用缓存，但是 tid_info 是用缓存了的，且能翻页]
ok

16. 来个收藏，给出一个方法，接收 tids page size 用于返回属于哪些 tids
 与 15 同理
ok

17. 删除 my-tids (不一定是自身的，也可能是取消 like) [因为有 username 属性，无法和单纯的 删 tag_tids 中的 tid 合一起]
传入属性有 username tids code (用于表明是删的 自身的帖子，还是 like 的帖子，若是后者，则不会发 mq 删 tag_tids)
[操作上就是删 user_tids 中的 tids 或 like_tids]
ok

18. 更新 launch 添加 tid 时也添加一个 tag_num 增加一下 num
ok

19. 喜欢(收藏) 接口
ok

20. PV统计 [实现就是 网关 redis 操作增加一下，来个类配置一下开启时 db-redis 关闭和定时 redis-db)
ok

[抽离出，根据tids page size 返回 tid_info 的方法，给到 query, 15, 16]
[要删一下 user_tids，加一个 like 字段] [查询 user-tid 暂时不搞 redis 了，还涉及查询的过滤过期 以及 线程池中删除 过期 key] [前面说错了，实际上复用了抽离出来的逻辑]

DO莫忘@Table，DOMapper莫忘@Mapper以及extends BaseMapper
Impl莫忘@Service

对于 查询接口out 的 mq，我不需要在意其在 接口为了一致性回滚时也跟着回滚，只需要接收消息进行删除时，若已删除则不进行删除即可


tag_tids    //此处存 可变的 set [ redis 存的 set 但 sql 存的 String ] [ redis 存 set 很重要，易于 删除时 get 且本身用于求交集 ]
opsForSet.add(TagTidKey, tidsDO.toArray(new String[0]));
tid_tags    //此处存 String(里面是list)   [ 无论 sql or redis ]
获取时 Jackson 转化回 list。存时存String

目前表结构
[ user, user_contact, tag_tids, tid_info , tags_num ]
目前Redis结构
[ (TG_TID_PREFIX + tag : tidsSet) [tag:tid] === [SQL tag_tids(String)]
  , (TEMP_INTER_PREFIX + SortedActiveTags（有效tag） : tidsSet) [中间值的信息] === [SQL 无 ]
  , (TI_INFO_PREFIX + tid) [ti的信息] === [SQL tid_info]
  , (ALL_TAG : tags) === [SQL tags_num] num 是每创建一个帖子用到了该 tag 则 num 则增加，本质表示某种热度

线程池的思路是：
    若 redis 中没有 tags
    从 [sql] tags_num 中拿到 tag 给到 [redis] ALL_TAG
    删除时：
    从 redis 中拿到 tags 然后遍历 tag
    先数据库 删除库中的 tag_tids 中的 tid [加事务]
    [若数据库删 tag 中的 tid 成功] 再在redis中通过 tag:tids 拿到 tid，然后 remove tid (因为是 set )


发布帖子后，其标签的对应的 sql 里的 tags_num 的 num 就要增加一次



--12.29
发现每个数据库的 id 字段均没设置递增，可以完善一下, 优先级低

解决了将 缓存中Long时间强制转化为Date的问题

现在的问题有：默认查询没有标签

当前的数据库中有很多123为标签的数据，但是和缓存的实际保存的数据不一致
ti_info_15C30BE在缓存中不存在，固查询报错


2025-12-29 16:45:49 [NettyClientPublicExecutor_1] INFO  c.u.t.service.impl.QueryServiceImpl - =========> [Query] [发出消息成功] - badTids: [6214F32]
2025-12-29 16:45:49 [ConsumeMessageThread_tradechimi_group_1] INFO  c.u.tradechimi.mq.DeleteTagTids - =============> [接收消息成功] - badTids: [6214F32]
2025-12-29 16:45:49 [pool-3-thread-1] INFO  c.u.t.common.ThreadPoolTemplate - ============> [线程池] 执行 tid:[6214F32] 删除时出错
2025-12-29 16:45:49 [pool-3-thread-1] ERROR c.u.t.common.ThreadPoolTemplate - class java.util.ArrayList cannot be cast to class java.lang.String (java.util.ArrayList and java.lang.String are in module java.base of loader 'bootstrap')
.ArrayList cannot be cast to class java.lang.String已经解决

debug下发出消息可能失败，直接运行则不会

发现tid_info存储的 endTime 始终等于 startTime, 导致查询时被视为 badTids

恢复之前 AI 改的 tryLaunchTidInfo
userTids 中每次都插入新的 root 不合理，且应该删除多余的 root.
又改回去了，因为 AI 做了更新操作，且填入了 like_tids 的空

说是tag_tids 对应的保存的 xml 没有 deadline_time，所以无法保存数据，从而发现tid_info存储的 endTime 始终等于 startTime, 导致查询时被视为 badTids

我懂了：大致是第一次的语句里没有带 endTime，导致自动生成xml时没带，后面添加字段后没改xml,mapper啥的；且也没使用Mybatis-Plus
所以语句没有生效

这个地方，endTimeLong拿不到数据，然而数据库里其实有数据，然而缓存中却没有，你找一下原因并解决
ans : 我发现了问题所在。在 QueryServiceImpl.java 和 TidInfoImpl.java 中处理缓存的方式不一致：
在 QueryServiceImpl.java 第121行：Long endTimeLong = (Long) redisTemplate.opsForHash().get(tidKey, TI_INFO_DEADLINE_TIME);
这里期望从 Redis 中获取一个 Long 类型的时间戳。
而在 TidInfoImpl.java 第242行：endTime = (Date) redisTemplate.opsForHash().get(tidKey, TI_INFO_DEADLINE_TIME);
这里期望从 Redis 中获取一个 Date 类型的对象。在 TidInfoImpl.java 第259行：mp.put(TI_INFO_DEADLINE_TIME, endTime);这里将一个 Date 对象存储到 Redis 中。
问题在于：当 TidInfoImpl 将 Date 对象存储到 Redis 中时，Redis 存储的是序列化后的 Date 对象，而不是时间戳。但 QueryServiceImpl 尝试将其作为 Long 类型获取，因此获取不到数据。
解决方案是统一两个地方的处理方式。我将修改 QueryServiceImpl.java 中的代码，使其与 TidInfoImpl.java 中的处理方式一致：

tryGetTidInfoByTids中的串行化读取可能读到空值，改动了

Date相关的数据转化：在 QueryServiceImpl.java 中：
 不再直接将 Redis 中的对象强制转换为 Date 类型
 先获取为 Object 类型，然后检查其实际类型
 如果是 Date 类型，直接转换；如果是 Long 类型，使用 new Date((Long) endTimeObj) 转换

12.30
 发现在缓存中的 tid_info_TID 为 Key 的数据，只有deadline_time
 通过在tryQuery时endTime为null时连带去put其他字段解决，即要遍历有效的tids时，需要tid对应的数据，一般从缓存拿，若没有还要查数据库
 但可能因为写的判断没有是判断endTime，导致后续编写时只将endTime的数据给到 redis 而非连带其他的放，所以错误，因为没有endTime是以小见大判断
 没有整个数据的过程

 然而因为之前已经有endTime的数据了，所以不会查数据库，故删掉缓存的数据后重试
 结果可行

前端
 - 我的帖子，能查询到数据，但无法显示
    http://localhost:9911/user/my-like-tids?username=root&page=1&pageSize=9
    {"msg":null,"code":null,"data":["17F1518"]}
 - 我的喜欢帖子，能查到数据，但无法显示
    http://localhost:9911/user/my-tids?username=root&page=1&pageSize=9
    {"msg":null,"code":null,"data":["17F1518","180D661","492EC20","430F6BE","70D0A82","53C896D","68DD7B9","25AF659","263EBA2","3A0991E","23A23D1","6378784","6BB6AD9","7C6EFEE","15B4820","25A670C","6F15274","E95DEBA","5879A06","75FC6A2","2868902","569B22C","5AB96DD","1A7D450","218EF68","78FE246","33C3F1E","D899C8F","15C30BE","6214F32","23ACBD1","384582C","4639531","F00D9F1","3E281F5","363F61B"]}
 - 喜欢帖子，http://localhost:9911/user?tid=17F1518，能正常运行
 - 删除我的帖子 or 我的喜欢的帖子：删除我的喜欢没问题http://localhost:9911/user/delete-my-tids?tids=363F61B&username=root&isLike=true
        删除帖子也没问题，至少user_tids数据库有反映
 - 外查询，能查到数据，但无法显示
        http://localhost:9911/query/in?tags=all&page=1&pageSize=9
        {
            "msg": null,
            "code": null,
            "data": [
                {
                    "tid": "363F61B",
                    "detailInfo": null,
                    "description": "q",
                    "startTime": 1767019013000,
                    "endTime": 1767450960000,
                    "tags": [
                        "test3"
                    ]
                }
            ]
        }
 - 个人信息，更改和显示都没问题，还没测对密码的修改
 - 发布帖子，没有问题，但是发布帖子的页面不理想，按理说应该还要 通过 tag_num 数据库的数据，
   显示 帖子热度排名，能让用户选择，这个在搜索页面已经使用，且能正常查询数据，但是依旧无法显示。
   此外，添加标签时，需要前端判断违禁词，如果是违禁词的话，就禁止发布
   此外，需要默认锁定自带标签：沙河 或 学院路,设置为默认是沙河或学院路，在选择时实际三选一，第三个选项为空，即不带默认标签查询
    http://localhost:9911/publish.html
 - 搜索页面，能查询到数据，但无法显示。不知道点击搜索后能否联动回主页面并以刚刚搜索的标签查询
    http://localhost:9911/search.html
    http://localhost:9911/query/in?tags=test3&page=1&pageSize=9
    {"msg":null,"code":null,"data":[{"tid":"363F61B","detailInfo":null,"description":"q","startTime":1767019013000,"endTime":1767450960000,"tags":["test3"]}]}
 - 主页面，能查到数据，但无法显示。此外主页面应该要默认有自带标签：沙河，学院路。【当前的默认，是 all，然而并没有all标签，所以后端 是强制改为test3】
   主页显示每一个条数据时，需要呈现 [每一个标签，描述，剩余时间]，且需要在一个页面中尽可能多的呈现，或提供可选择每页显示数的选项进行查询
    http://localhost:9911/index.html
 - 查询详细信息，点击每个帖子时应该跳转时查询的操作，(http://localhost:9911/query/out?tid=363F61B)能查到数据，但是没有显示，似乎就没有前端页面
                可能还要显示一下tid，不知道
    http://localhost:9911/query/out?tid=363F61B
    {"msg":null,"code":null,"data":"f"}
后端
 - 没有搜索 tid 去查询帖子的后端操作，可能需要
 - 没有测试 查询时惰性删除的操作，不知其有效性，只知道目前不会影响使用
 注意：当前的tryQuery中，为了测试时正常运行，添加了自带的标签test3，后续要记得改回没有自带标签的状态

 我发现，Controller中，\in 却是查询大体信息，而非预期的查询详细信息。\out 则是查询详细信息。搞反了，不过后面再说了


1.16
更改复制函数，尝试匹配移动端

限制public的数据量
解决发布的信息中文前缀空格，英文数字穿出的问题
移除"我的"帖子的编辑操作
本地化CSS文件
改进登录界面的提示(不可中文字符)+取消QQ等图标以及返回index
移出强制登录限制
添加"我的"，集合相关功能
修复PV的无数据时的报错问题【未测试】
下载本地JS

1.18
tag_num要能在后台删除，因为其不随实时tid的数量变化，所以要自行操作【todo】
后台要能自行删除指定tid的帖子，发送给线程池即可【todo】
后台要能获取到PV【todo】
后台管理线程策略【todo】

搜索界面要注明数量表示热度publish, launch页都要如此【已解决】
实现user_tids的删除
实现ti_info的删除
添加redis的ti_info, tempKey添加3m 为tag_tids 添加3h的 expire【已实现】
似乎PV的写入和写出有问题，关闭后又开启又变成0了【已解决】
public.html的"描述"和"详细信息"之间的字数限制弄反了【已解决】
限制超长标签为10个字符，限制最大标签数为5，完善发布页面和搜索页面的提示信息【已解决】

1.19
实现自制mq引入(准确说，是利用ai做的)
	可以研究其结构，以及关于循环依赖的问题（见miniMQ里的md）

1.20
实现mq的可用

tag_num要能在后台删除，因为其不随实时tid的数量变化，所以要自行操作【实现】
后台要能自行删除指定tid的帖子，发送给线程池即可【实现】
后台要能获取到PV【实现】
后台管理线程策略【实现】

完善前端"商店内容"+发布时的提示
```

## AI 前端部分

这一部分是把页面需求交给 AI 时写的提示词，以及后来联调过程中留下的反馈记录，同样是原文。

```text {.uh-verbatim}
要点1：你要阅读整个src/main里的内容，以及user.sql中的所有建表的语句。
要点2：你不能更改src/main/java中的内容，你需要写前端html文件，放在src/main/resources中，
其中已经有一些样例，作为样式的参考(但是index.html除外)，你需要更改index.html，使其成为主页面(不改index的名称)
同时，你需要完成一些其他页面.
要点3：
下面我会给你页面要求：
1. 对于主界面，是显示页面，你要使用QueryController中的getInfo方法来获得基本的信息(传入默认的标签)，显示'条内容'，即一条信息里要有'tags'信息(可以不显示全)
'结束 与 开始 时间信息'，‘description描述信息’, 不展示 detailInfo 与 tid 信息。前端根据查询的结果 可按照 最近发布 与 将要到期 的顺序来排序,用户可以点赞，调用likeTid方法
2. 对于点击'条信息'后，会进入一个界面，调用getDetailInfo方法，展示 tid, detailInfo
3. 发布'条信息'页面，要求 launch 时，前端会让用户选择至少一种 用户联系方式，然后调用getUserInfo获取对应信息后，以某种固定的格式添加到description的末尾，然后前端展示时（点击'条信息'后），将该部分与原本的description的部分分离开展示
4. 要求有一个搜索页面，该页面会 调用getTagsInfo方法展示当前 tag-num(可以根据num排序来展示tag)，用户自己选择，但至少选择一个标签去搜索，搜索时调用getInfo
5. 用户个人信息更改界面 [不可改 username ]
6. 用户自身帖子的界面(展示其自身的tids'条信息'，只有点击进入后，才跳转到其对于info页面)，可以进行update操作，同时也可以进行删除操作
7. 用户自身喜欢的tids 的界面，展示tids'条信息',只有点击进入后，才跳转到其对于info页面, 以及其删除操作
其余有什么问题你直接询问我来确认再进行操作，你可以充分发挥Controller中的接口来实现这些功能





- 我的帖子，能查询到数据，但无法显示
    http://localhost:9911/user/my-like-tids?username=root&page=1&pageSize=9
    {"msg":null,"code":null,"data":["17F1518"]}
 - 我的喜欢帖子，能查到数据，但无法显示
    http://localhost:9911/user/my-tids?username=root&page=1&pageSize=9
    {"msg":null,"code":null,"data":["17F1518","180D661","492EC20","430F6BE","70D0A82","53C896D","68DD7B9","25AF659","263EBA2","3A0991E","23A23D1","6378784","6BB6AD9","7C6EFEE","15B4820","25A670C","6F15274","E95DEBA","5879A06","75FC6A2","2868902","569B22C","5AB96DD","1A7D450","218EF68","78FE246","33C3F1E","D899C8F","15C30BE","6214F32","23ACBD1","384582C","4639531","F00D9F1","3E281F5","363F61B"]}
 - 喜欢帖子，http://localhost:9911/user?tid=17F1518，能正常运行
 - 删除我的帖子 or 我的喜欢的帖子：删除我的喜欢没问题http://localhost:9911/user/delete-my-tids?tids=363F61B&username=root&isLike=true
        删除帖子也没问题
 - 外查询，能查到数据，但无法显示
        http://localhost:9911/query/in?tags=all&page=1&pageSize=9
        {
            "msg": null,
            "code": null,
            "data": [
                {
                    "tid": "363F61B",
                    "detailInfo": null,
                    "description": "q",
                    "startTime": 1767019013000,
                    "endTime": 1767450960000,
                    "tags": [
                        "test3"
                    ]
                }
            ]
        }
 - 发布帖子，没有问题，但是发布帖子的页面不理想，按理说应该还要 通过 tag_num 数据库的数据，
   显示 帖子热度排名，能让用户选择，这个在搜索页面已经使用，且能正常查询数据，但是依旧无法显示。
   此外，添加标签时，需要前端判断违禁词，如果是违禁词的话，就禁止发布
   此外，需要默认锁定自带标签：沙河 或 学院路,设置为默认是沙河或学院路，在选择时实际三选一，第三个选项为空，即不带默认标签查询
    http://localhost:9911/publish.html
 - 搜索页面，能查询到数据，但无法显示。不知道点击搜索后能否联动回主页面并以刚刚搜索的标签查询
    http://localhost:9911/search.html
    http://localhost:9911/query/in?tags=test3&page=1&pageSize=9
    {"msg":null,"code":null,"data":[{"tid":"363F61B","detailInfo":null,"description":"q","startTime":1767019013000,"endTime":1767450960000,"tags":["test3"]}]}
 - 主页面，能查到数据，但无法显示。此外主页面应该要默认有自带标签：沙河，学院路。【当前的默认，是 all，然而并没有all标签，所以后端 是强制改为test3】
   主页显示每一个条数据时，需要呈现 [每一个标签，描述，剩余时间]，且需要在一个页面中尽可能多的呈现，或提供可选择每页显示数的选项进行查询
    http://localhost:9911/index.html
 - 查询详细信息，点击每个帖子时应该跳转时查询的操作，(http://localhost:9911/query/out?tid=363F61B)能查到数据，但是没有显示，似乎就没有前端页面
    http://localhost:9911/query/out?tid=363F61B
    {"msg":null,"code":null,"data":"f"}



大致信息里，没有显示还有几天到期。
 且点赞成功后，前端没有显示赞被点亮
详细信息里没有显示用户的联系方式，以及到期时间。应该把TID处换成用户选择的联系方式，提供复制操作。而tid仅仅显示即可。

http://localhost:9911/user/delete-my-tids?tids[]=363F61B&username=test&isLike=true
删除操作是错误的，被固定死为363F61B了，然而这应该由前端决定，而不是写死的，我给你的仅仅只是一个示例而已

当前主页的默认查询操作是
http://localhost:9911/query/in?tags=%E6%B2%99%E6%B2%B3&tags=%E5%AD%A6%E9%99%A2%E8%B7%AF&page=1&pageSize=9
然而，我需要的是，默认以，沙河 或 学院路【可供用户选择，可以一开始默认为沙河】，为查询标签

发布界面中，没有像搜索界面一样的标签选择，用户只能自己去想标签，而不是像搜索界面一样可以选择标签填充到标签栏，这是不合适的






http://localhost:9911/user/delete-my-tids?tids[]=20F7439&username=test&isLike=true的请求中，需要将tids[]改为tids才能正常使用
帖子的详细信息加载失败，因为
http://localhost:9911/query/in?tags[]=all&page=1&pageSize=100中使用的是tags[]
每一个帖子查看详细信息都如此，且都是tags[]=all，这显然不合理。

http://localhost:9911/query/in?tags=%E6%B2%99%E6%B2%B3&page=1&pageSize=9
取消主界面的，“全部”标签。另外搜索界面点击搜索后，应该弹回主界面来显示数据


在detail.html内，点赞无法像在主界面一样点赞成功，只会点赞失败。或许可以取消掉。
另外，主界面的帖子不应该展示联系方式，联系方式应该放在detail.html内

此外，我需要你在主界面的上方，添加一个“商店”按钮，里面新创建一个shop.html页面放在static里即可


http://localhost:9911/query/tid?tid=20F7439有效
detail.html中没有显示到期时间，以及联系方式，仅仅是显示了tid以及详细信息，改进一下，可以用/query/tid?tid=...来查询数据。
shop.html无法正常进入，即使登录了，也会被认为没有登录
另外，需要在搜索界面中添加输入tid查询，使用http://localhost:9911/query/tid?tid=这个url进行操作


1.有一些帖子，是有联系方式的，却也显示“暂无联系方式”，明显不合理，比如下面这个
{
    "msg": null,
    "code": null,
    "data": {
        "tid": "20F7439",
        "detailInfo": "哇哇哇哇哇哇哇哇哇哇哇哇哇",
        "description": "啊未发未发未发\n\n[联系方式]\nQQ: 1203948324",
        "startTime": 1767360263000,
        "endTime": 1770384480000,
        "tags": [
            "学院路"
        ]
    }
}
2.详细信息中的detailInfo在显示时，前面会有固定长度的空格，应该去掉
3.另外，有时候发布帖子了，回来发现显示的内容依旧没变，这似乎是/query/in?tags=查询到的数据没变导致的，你看一下是什么问题
是因为缓存没变吗？怎么解决，你解决一下

3的解决：我已经修复了发布帖子后查询结果不更新的问题。主要做了两处关键修改：

     在更新数据库中的标签-tid映射后，同时更新Redis中的映射：

     对于已存在的标签，将新发布的tid添加到对应的Redis集合中
     对于新标签，在Redis中创建新的标签-tid映射集合
     清理所有临时交集缓存：

     查询接口使用临时交集缓存来提高性能，但这会导致新发布的帖子无法立即显示
     通过删除所有以TEMP_INTER_PREFIX开头的缓存键，确保下次查询时会重新生成包含新帖子的缓存
     这样修改后，当用户发布新帖子后，再次查询相同标签的内容时，就能立即看到新发布的内容了。


注册时禁止重复注册，前端要弹提示
```

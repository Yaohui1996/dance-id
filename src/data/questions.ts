import type { Question } from './types';

export const WORLD_IDS = [
  'world_camera',
  'world_studio',
  'world_tech',
  'world_chill',
  'world_abstract',
  'world_power',
] as const;

/**
 * 题库（共 30 题，每局抽 10 题）：
 * - open   开场摸底（固定）→ next 指向赛道题
 * - track  赛道题（3 选 1）→ next 指向场景题
 * - world  名场面场景题（6 题轮换：第 3 题由赛道决定，第 7 题按当前主导维度自适应抽取）
 * - trait  测写题（6 维各 1 题，第 4-6 题按当前得分最高的未测维度抽取）
 * - final  灵魂拷问（6 选 1，第 8 题按当前主导维度抽取）
 * - bucket 命运岔路（4 选 1，第 9 题按当前最匹配舞种所在系抽取）
 * - closer 终极题（4 选 1，第 10 题按舞种系与主导维度组合抽取）
 */
export const QUESTIONS: Question[] = [
  // ───────────────────────── 开场 · 固定 ─────────────────────────
  {
    id: 'open_1',
    phase: 'open',
    scene: '开场 · 灵魂摸底',
    text: '朋友把你拉进舞室，说“今天第一节课，随便跳跳”。推开舞室门的那一刻，你的第一反应是？',
    options: [
      {
        text: '眼睛自动锁定镜子正中间——先看看今天状态能不能打',
        w: { show: 3, social: 1 },
        quip: '镜头雷达已启动',
        next: 'track_stage',
      },
      {
        text: '贴墙站好，先默默观察一圈大家跳到什么水平',
        w: { precision: 2, power: 1 },
        quip: '观察型选手已就位',
        next: 'track_tech',
      },
      {
        text: '找个顺眼的同学开聊：“你学多久啦？这老师凶不凶？”',
        w: { social: 3, quirky: 1 },
        quip: '社牛病毒已扩散',
        next: 'track_wild',
      },
      {
        text: '耳朵先替身体做决定：这歌好听，我的脚已经开始抖了',
        w: { chill: 3, quirky: 1 },
        quip: '身体比脑子先到',
        next: 'track_wild',
      },
    ],
  },

  // ───────────────────────── 赛道题 · 3 ─────────────────────────
  {
    id: 'track_stage',
    phase: 'track',
    track: 'stage',
    scene: '赛道题 · 镜头派',
    text: '镜子前热身，老师突然说：“等下分组展示，谁愿意第一个上？” 你的内心戏是？',
    options: [
      {
        text: '第一个举手的必须是我，顺便想想怎么即兴加个 ending',
        w: { show: 3, power: 1 },
        quip: 'C 位预定，闲人回避',
        next: 'world_power',
      },
      {
        text: '先看别人怎么跳，轮到自己时悄悄放个大招',
        w: { show: 2, precision: 1 },
        quip: '闷声干大事型选手',
        next: 'world_camera',
      },
      {
        text: '自己不上，但忙着撺掇同学上、帮大家举手机拍视频',
        w: { social: 3, quirky: 1 },
        quip: '气氛组编外组长',
        next: 'world_studio',
      },
    ],
  },
  {
    id: 'track_tech',
    phase: 'track',
    track: 'tech',
    scene: '赛道题 · 技术流',
    text: '老师开始教今天的第一段八拍，动作有点快。你通常会？',
    options: [
      {
        text: '先看老师，回去再 0.5 倍速逐帧扒，每个细节都必须对上',
        w: { precision: 3 },
        quip: '逐帧扒舞选手上线',
        next: 'world_tech',
      },
      {
        text: '先顺个大概，卡不上拍的地方先靠“感觉”糊弄过去',
        w: { chill: 1, quirky: 3 },
        quip: '糊弄学十级学者',
        next: 'world_abstract',
      },
      {
        text: '别人在记动作，我在琢磨这个动作怎么发力才够炸',
        w: { power: 3, precision: 1 },
        quip: '发力强迫症确诊',
        next: 'world_power',
      },
    ],
  },
  {
    id: 'track_wild',
    phase: 'track',
    track: 'wild',
    scene: '赛道题 · 野生派',
    text: '下课前的自由发挥时间，音乐随机切到了一首你超爱的歌。此时你？',
    options: [
      {
        text: '直接开跳！管它会不会，先跟着鼓点摇起来再说',
        w: { chill: 3, social: 1 },
        quip: '音乐一响，DNA 就动',
        next: 'world_chill',
      },
      {
        text: '掏出手机看旁边人的反应，顺便想拉个人一起录一段',
        w: { social: 3, show: 1 },
        quip: '正在招募录制搭子',
        next: 'world_studio',
      },
      {
        text: '突然脑补出一个离谱画面，忍不住笑场并即兴演了起来',
        w: { quirky: 3, show: 1 },
        quip: '抽象雷达滴滴作响',
        next: 'world_abstract',
      },
    ],
  },

  // ───────────────────────── 名场面 · 6 ─────────────────────────
  {
    id: 'world_camera',
    phase: 'world',
    dim: 'show',
    scene: '名场面 · 户外拍摄',
    text: '你一个人在公园或街边拍跳舞视频，跳到一半，突然有路人停下来看。你会？',
    options: [
      {
        text: '没反应，继续拍，甚至跳得更起劲了——免费观众，不看白不看',
        w: { show: 3, social: 1 },
        quip: '人来疯属性彻底暴露',
      },
      {
        text: '暂停，假装在回消息，等路人走远了再重跳一遍',
        w: { precision: 2 },
        bonus: { urban: 1 },
        quip: '只要我不动，尴尬就追不上我',
      },
      {
        text: '动作照跳，但眼神开始乱飘，全程放空等这段赶紧结束',
        w: { show: 1, quirky: 1 },
        quip: '表情管理离家出走了',
      },
      {
        text: '来都来了，干脆跳得更炸一点，顺便对着镜头来个 ending pose',
        w: { show: 2, power: 2, quirky: 1 },
        bonus: { jazz: 1 },
        quip: '来都来了，炸一个再走',
      },
    ],
  },
  {
    id: 'world_studio',
    phase: 'world',
    dim: 'social',
    scene: '名场面 · 舞室心动',
    text: '舞室上课，你发现前排有个同学跳得特别帅、动作还特别干净。整节课你的状态是？',
    options: [
      {
        text: '眼睛不受控制地盯了一整节课，结果动作没学会几个',
        w: { social: 1, quirky: 2 },
        quip: '眼睛：学会了 脑子：没有',
      },
      {
        text: '心里默默感叹一下，然后继续对着镜子抠自己的动作，不为所动',
        w: { precision: 3, chill: 1 },
        quip: '心中有舞，眼里无他',
      },
      {
        text: '下课第一时间冲上去：“同学你跳得太好了！能加个联系方式吗？”',
        w: { social: 3, show: 1 },
        bonus: { house: 1 },
        quip: '行动力拉满的社牛',
      },
      {
        text: '假装不经意地在人家旁边晃来晃去，内心已经演完一部偶像剧',
        w: { social: 1, show: 2, quirky: 1 },
        quip: '内心戏比成品舞还完整',
      },
    ],
  },
  {
    id: 'world_tech',
    phase: 'world',
    dim: 'precision',
    scene: '名场面 · 扒舞现场',
    text: '老师发了一段 30 秒的成品舞，说“下节课检查”。拿到视频的你？',
    options: [
      {
        text: '打开 0.5 倍速，一个八拍一个八拍地抠，连手指尖的角度都不放过',
        w: { precision: 3 },
        bonus: { popping: 1, urban: 1 },
        quip: '人形逐帧播放器',
      },
      {
        text: '先跟两遍，卡不上拍的地方用“自信”补过去',
        w: { chill: 2, show: 2 },
        bonus: { hiphop: 1 },
        quip: '自信就是最好的卡点',
      },
      {
        text: '把动作拆成离谱好记的外号，比如“捞面条”“关冰箱”，记得飞快',
        w: { precision: 1, quirky: 3 },
        bonus: { locking: 1 },
        quip: '抽象记忆法大师',
      },
      {
        text: '先看三遍原版感受氛围，然后凭感觉跳，跳到哪算哪，主打一个松弛',
        w: { chill: 3 },
        bonus: { house: 1 },
        quip: '差不多得了.jpg',
      },
    ],
  },
  {
    id: 'world_chill',
    phase: 'world',
    dim: 'chill',
    scene: '名场面 · 音乐一响',
    text: '商场、地铁口、甚至电梯里，突然响起一首特别有律动的歌。你的身体会？',
    options: [
      {
        text: '表面稳如老狗，脚趾和手指已经在偷偷打拍子了',
        w: { chill: 2, precision: 1 },
        quip: '暗中律动.jpg',
      },
      {
        text: '直接摇起来，晃头抖肩一步到位；路人看我，我就当没看见',
        w: { chill: 3, show: 2 },
        quip: '公共场合野生舞者',
      },
      {
        text: '脑子里自动播放自己跳这首歌的画面，越想越上头',
        w: { quirky: 2, show: 1, chill: 1 },
        quip: '脑内舞台已搭好',
      },
      {
        text: '开始认真数这是几拍、什么节奏型、能不能拿来编舞',
        w: { precision: 3, quirky: 1 },
        bonus: { urban: 1 },
        quip: 'BGM 分析仪启动',
      },
    ],
  },
  {
    id: 'world_abstract',
    phase: 'world',
    dim: 'quirky',
    scene: '名场面 · 精神状态',
    text: '练舞间隙，镜子里突然出现一个你没学过的“奇怪动作”，你的反应是？',
    options: [
      {
        text: '立刻再来一遍，并且加码把它发展成一套自创绝学',
        w: { quirky: 3, show: 1 },
        bonus: { popping: 1, locking: 1 },
        quip: '抽象派开山立派',
      },
      {
        text: '假装无事发生，左右看看有没有人看见',
        w: { chill: 1 },
        quip: '只要我假装不是自己…',
      },
      {
        text: '笑到蹲下，然后拉着旁边的人也来学这个奇怪动作',
        w: { quirky: 2, social: 3 },
        quip: '奇怪传染源找到了',
      },
      {
        text: '录下来发到群里：“家人们谁懂啊，我刚刚发生了什么”',
        w: { quirky: 2, social: 2, show: 1 },
        quip: '抽象素材已上传',
      },
    ],
  },
  {
    id: 'world_power',
    phase: 'world',
    dim: 'power',
    scene: '名场面 · 炸场警告',
    text: '老师今天教了一个超炸的定点动作，要求最后一拍“砸”下去。轮到你了，你会？',
    options: [
      {
        text: '把全身力气都灌进去，“砸”得地板都颤了一下',
        w: { power: 3, show: 1 },
        bonus: { breaking: 1, krump: 1 },
        quip: '地板：疼',
      },
      {
        text: '收着点，先保证动作干净好看，别把自己整受伤了',
        w: { precision: 2, chill: 1 },
        bonus: { urban: 1 },
        quip: '稳健型选手',
      },
      {
        text: '力度够了但方向有点跑偏，把自己逗笑后又认真来了一遍',
        w: { power: 1, quirky: 2, show: 1 },
        quip: '大力出奇迹（方向随缘）',
      },
      {
        text: '比起“砸”，更喜欢把动作做大做满，像把整个人甩出去',
        w: { power: 2, show: 2, chill: 1 },
        bonus: { jazz: 1 },
        quip: '大！再大！还要大！',
      },
    ],
  },

  // ───────────────────────── 测写题 · 6 维 ─────────────────────────
  {
    id: 'trait_show',
    phase: 'trait',
    dim: 'show',
    scene: '测写 · 聚光灯',
    text: '舞室拍结课视频，老师说“谁想站第一排中间？” 你心里的小人儿？',
    options: [
      {
        text: '表面：我随便都行。内心：中间！中间！快叫我！',
        w: { show: 2, social: 1, quirky: 1 },
        bonus: { kpop: 1 },
        quip: '口是心非第一名',
      },
      {
        text: '当仁不让站中间，还顺手帮大家设计了出场队形',
        w: { show: 3, social: 2, power: 1 },
        bonus: { kpop: 1, jazz: 1 },
        quip: '总导演血脉觉醒',
      },
      {
        text: '主动退到角落：“我站后面就行，能看见镜子就好”',
        w: { precision: 1, chill: 1 },
        bonus: { urban: 1 },
        quip: '角落安全区常驻民',
      },
      {
        text: '站哪无所谓，只要镜头能拍到我的鞋或手就行（要求很低）',
        w: { show: 1, quirky: 2, chill: 1 },
        quip: '出镜即胜利',
      },
    ],
  },
  {
    id: 'trait_social',
    phase: 'trait',
    dim: 'social',
    scene: '测写 · 舞室社交',
    text: '新学期的舞蹈课，班里全是陌生面孔。课间休息的 10 分钟，你通常在？',
    options: [
      {
        text: '已经和三个同学聊上了，还建了个约舞小群，群名都想好了',
        w: { social: 3, show: 1, quirky: 1 },
        bonus: { house: 1, kpop: 1 },
        quip: '十分钟建群速度',
      },
      {
        text: '找个看起来也很社恐的同学，小声交换一个“我们都懂”的眼神',
        w: { social: 1, quirky: 1, chill: 1 },
        quip: '社恐识别社恐',
      },
      {
        text: '对着镜子默默顺动作，顺便竖着耳朵听旁边人聊天解闷',
        w: { precision: 2, chill: 1 },
        quip: '一心二用型选手',
      },
      {
        text: '戴上耳机研究下节课的歌单，谁也别来打断我的个人演唱会',
        w: { chill: 2, quirky: 1 },
        quip: '耳机结界，启动',
      },
    ],
  },
  {
    id: 'trait_precision',
    phase: 'trait',
    dim: 'precision',
    scene: '测写 · 卡点强迫症',
    text: '一段 8 个八拍的舞你已经能完整跳下来，但第 5 个八拍总是慢半拍。你会？',
    options: [
      {
        text: '单独把那个八拍拎出来，慢速练到肌肉记忆为止',
        w: { precision: 3 },
        bonus: { popping: 1 },
        quip: '不抠明白今晚睡不着',
      },
      {
        text: '整体再跳几遍，差不多能卡上就行，先爽了再说',
        w: { chill: 2, show: 1 },
        bonus: { hiphop: 1 },
        quip: '先爽了再说',
      },
      {
        text: '把那个拍子数出声：“5、6、7、8！”，顺便把动作编成口诀',
        w: { precision: 2, quirky: 2 },
        bonus: { locking: 1 },
        quip: '口诀式记忆法',
      },
      {
        text: '算了，改成自己的风格，慢半拍就叫“个人特色”',
        w: { quirky: 2, show: 1, chill: 1 },
        bonus: { waacking: 1 },
        quip: '重新定义卡点',
      },
    ],
  },
  {
    id: 'trait_chill',
    phase: 'trait',
    dim: 'chill',
    scene: '测写 · 松弛感',
    text: '刷到一个超放松、超有氛围感的跳舞视频，评论区都在说“松弛感好绝”。你的想法是？',
    options: [
      {
        text: '太懂了！跳舞就该这样，先晃晃肩膀找到自己的 groove',
        w: { chill: 3, social: 1 },
        bonus: { house: 1, hiphop: 1 },
        quip: 'groove 大于一切',
      },
      {
        text: '松弛感到底怎么练？我跳起来为什么像在完成任务',
        w: { precision: 2, quirky: 1 },
        quip: '明明想放松，我却很紧张',
      },
      {
        text: '先模仿它的穿搭和发型，氛围感要从装备开始',
        w: { chill: 1, show: 2, quirky: 1 },
        bonus: { kpop: 1 },
        quip: '装备先到位，实力慢慢追',
      },
      {
        text: '收藏了 = 学会了。先点赞，明天再说',
        w: { chill: 2, quirky: 2 },
        quip: '收藏夹里的舞都超好看',
      },
    ],
  },
  {
    id: 'trait_quirky',
    phase: 'trait',
    dim: 'quirky',
    scene: '测写 · 精神状态',
    text: '即兴环节，老师放了一首画风突变的歌（比如儿歌、戏曲、土味 DJ）。你会？',
    options: [
      {
        text: '眼睛发光：这才是我的主场！立刻即兴一段惊世骇俗的舞',
        w: { quirky: 3, show: 2 },
        bonus: { locking: 1, popping: 1 },
        quip: '只要歌够怪，我就够嗨',
      },
      {
        text: '先懵两秒，然后跟着节奏随便晃，居然意外地很搭',
        w: { quirky: 2, chill: 2 },
        bonus: { house: 1 },
        quip: '随机应变型抽象',
      },
      {
        text: '认真分析这首歌的节拍和结构，试着用正经动作接住',
        w: { precision: 3 },
        bonus: { urban: 1 },
        quip: '理工科式即兴',
      },
      {
        text: '悄悄后退半步，把舞台留给精神状态更超前的同学',
        w: { chill: 1 },
        quip: '抽象的世界我先旁观',
      },
    ],
  },
  {
    id: 'trait_power',
    phase: 'trait',
    dim: 'power',
    scene: '测写 · 力量开关',
    text: '学一个需要“瞬间爆发”的动作（比如重踏、甩头、定格式急停），你的画风更接近？',
    options: [
      {
        text: '砰！一下就到位，连头发丝都跟着一起炸',
        w: { power: 3, show: 1 },
        bonus: { breaking: 1, krump: 1 },
        quip: '自带音效的舞者',
      },
      {
        text: '能做出动作，但轻飘飘的，像怕吵到楼下的邻居',
        w: { chill: 1, quirky: 1 },
        quip: '安静型舞者',
      },
      {
        text: '爆发前先疯狂蓄力，还要在心里默数 3、2、1',
        w: { power: 2, precision: 2 },
        quip: '起爆器需要读条',
      },
      {
        text: '力度不够表情来凑，把“我很用力”写在脸上',
        w: { power: 1, show: 2, quirky: 2 },
        bonus: { jazz: 1 },
        quip: '表情用力也是用力',
      },
    ],
  },

  // ───────────────────────── 灵魂拷问 · 6 维 ─────────────────────────
  {
    id: 'final_show',
    phase: 'final',
    dim: 'show',
    scene: '灵魂拷问 · 表现欲',
    text: '如果一辈子只能选一种“被看见”的方式，你选？',
    options: [
      {
        text: '站上舞台正中间，聚光灯只打在我身上，全场为我尖叫',
        w: { show: 3, power: 1 },
        bonus: { waacking: 2, jazz: 1 },
        quip: '追光焊死在头顶',
      },
      {
        text: '随手发的跳舞视频突然爆火，评论区全是“求教程”',
        w: { show: 2, social: 1, quirky: 1 },
        bonus: { kpop: 2, urban: 1 },
        quip: '热搜预定',
      },
      {
        text: '不一定要很多人看，但懂的人都说“这跳得也太对味了”',
        w: { show: 1, precision: 2, chill: 1 },
        bonus: { hiphop: 1, house: 1 },
        quip: '对味比爆火重要',
      },
      {
        text: '在朋友聚会、公司年会上，用一段舞把气氛炒到最高',
        w: { show: 1, social: 3, quirky: 1 },
        bonus: { locking: 2, kpop: 1 },
        quip: '气氛组天花板',
      },
    ],
  },
  {
    id: 'final_social',
    phase: 'final',
    dim: 'social',
    scene: '灵魂拷问 · 社交能量',
    text: '对你来说，跳舞最上头的瞬间是？',
    options: [
      {
        text: '一群人因为同一段舞笑成一团，谁跳错了都在起哄',
        w: { social: 3, quirky: 2, show: 1 },
        bonus: { locking: 2, house: 1 },
        quip: '快乐会传染',
      },
      {
        text: '在舞室认识了一群志同道合的朋友，下课约饭比上课还积极',
        w: { social: 2, show: 1, chill: 1 },
        bonus: { kpop: 2, jazz: 1 },
        quip: '舞室变饭搭子基地',
      },
      {
        text: '一个人戴着耳机在角落练舞，全世界只剩我和音乐',
        w: { chill: 2, precision: 2 },
        bonus: { popping: 1, urban: 1 },
        quip: '孤独但上头',
      },
      {
        text: '和一群人在街头快闪，路人全在围观拍照',
        w: { social: 2, show: 2, power: 1 },
        bonus: { breaking: 1, hiphop: 1 },
        quip: '整条街都是舞台',
      },
    ],
  },
  {
    id: 'final_precision',
    phase: 'final',
    dim: 'precision',
    scene: '灵魂拷问 · 完美主义',
    text: '你发了条自己最满意的跳舞视频，结果有人评论：“第 12 秒好像抢拍了。” 你会？',
    options: [
      {
        text: '立刻回去逐帧检查，确认问题后重拍一条更完美的',
        w: { precision: 3, show: 1 },
        bonus: { urban: 2, popping: 1 },
        quip: '谢谢，这就去重拍',
      },
      {
        text: '回他：“那叫个人风格，你不懂。” 然后继续开心跳舞',
        w: { chill: 2, quirky: 2, show: 1 },
        bonus: { waacking: 1, hiphop: 1 },
        quip: '我的拍子我做主',
      },
      {
        text: '有点在意，但懒得重拍，默默把那条视频隐藏了',
        w: { precision: 1, quirky: 1 },
        quip: '眼不见心不烦',
      },
      {
        text: '虚心请教具体是哪一拍，然后拉着评论区一起研究',
        w: { precision: 2, social: 2 },
        bonus: { house: 1, locking: 1 },
        quip: '评论区变研讨会',
      },
    ],
  },
  {
    id: 'final_chill',
    phase: 'final',
    dim: 'chill',
    scene: '灵魂拷问 · 松弛感',
    text: '练舞时最让你快乐的状态是？',
    options: [
      {
        text: '不抠动作、不看镜子，跟着音乐随便晃，晃到哪算哪',
        w: { chill: 3, quirky: 1 },
        bonus: { house: 2, hiphop: 1 },
        quip: '无招胜有招',
      },
      {
        text: '傍晚在江边、天台或者客厅，吹着风随便跳一段，拍不拍都行',
        w: { chill: 2, show: 1, quirky: 1 },
        bonus: { urban: 1, hiphop: 1 },
        quip: '氛围感拿捏了',
      },
      {
        text: '把一首喜欢的歌练到闭着眼都能跳，然后享受那种游刃有余',
        w: { chill: 1, precision: 2, show: 1 },
        bonus: { kpop: 1, jazz: 1 },
        quip: '游刃有余最爽',
      },
      {
        text: '拉着朋友一起瞎跳，跳错了就一起笑场',
        w: { chill: 2, social: 2, quirky: 1 },
        bonus: { locking: 2, house: 1 },
        quip: '笑场也是节目效果',
      },
    ],
  },
  {
    id: 'final_quirky',
    phase: 'final',
    dim: 'quirky',
    scene: '灵魂拷问 · 精神状态',
    text: '如果跳舞能解锁一个超能力，你选哪个？',
    options: [
      {
        text: '动作自带残影和音效，每一下都像动漫大招',
        w: { quirky: 2, power: 2, show: 1 },
        bonus: { popping: 2, breaking: 1 },
        quip: '经费在燃烧',
      },
      {
        text: '随便做一个动作都能精准卡在任何拍子上，绝不抢拍',
        w: { precision: 3 },
        bonus: { popping: 1, urban: 1 },
        quip: '人形节拍器',
      },
      {
        text: '一跳舞周围自动出现霓虹灯和彩带，路过的人都忍不住跟着笑',
        w: { quirky: 3, social: 1, show: 1 },
        bonus: { locking: 2, waacking: 1 },
        quip: '快乐力场全开',
      },
      {
        text: '跳完原地消失，只留下一个让全场猜不透的 ending pose',
        w: { quirky: 2, show: 2, chill: 1 },
        bonus: { waacking: 2, jazz: 1 },
        quip: '神秘感拉满',
      },
    ],
  },
  {
    id: 'final_power',
    phase: 'final',
    dim: 'power',
    scene: '灵魂拷问 · 爆发力',
    text: '舞室里有人放话：“来个最炸的动作，谁先来？” 你的选择是？',
    options: [
      {
        text: '地板动作走起！用最狠的招把全场镇住',
        w: { power: 3, show: 2, quirky: 1 },
        bonus: { breaking: 2, krump: 1 },
        quip: '地板：又是我',
      },
      {
        text: '用超强的停顿感和爆发力卡住重拍，不吼不叫但全场安静',
        w: { power: 2, precision: 2, show: 1 },
        bonus: { krump: 2, popping: 1 },
        quip: '安静地炸场',
      },
      {
        text: '笑着摆手说“我不行我不行”，然后在角落默默放了个大招',
        w: { power: 2, quirky: 2, chill: 1 },
        bonus: { hiphop: 1, breaking: 1 },
        quip: '嘴上不要，身体很诚实',
      },
      {
        text: '把力量收住，换一种又大又舒展的方式把动作甩出去',
        w: { power: 2, show: 1, chill: 1 },
        bonus: { jazz: 2, hiphop: 1 },
        quip: '大开大合的美',
      },
    ],
  },

  // ───────────────────────── 命运岔路 · 4 系 ─────────────────────────
  {
    id: 'bucket_spotlight',
    phase: 'bucket',
    bucket: 'spotlight',
    scene: '命运岔路 · 聚光灯系',
    text: '你被推荐去参加一场“舞痴狂欢夜”，主持人递给你三个剧本，你选哪个？',
    options: [
      {
        text: '女团/男团打歌舞台：对着镜头来一段 15 秒 killing part，表情管理拉满',
        w: { show: 3, precision: 1, social: 1 },
        bonus: { kpop: 3 },
        quip: '直拍预定',
      },
      {
        text: '爵士大女主/大男主 solo：一个甩头、一个眼神，气场压住全场',
        w: { show: 2, power: 2, chill: 1 },
        bonus: { jazz: 3 },
        quip: '气场两米八',
      },
      {
        text: '战袍加身，用双手甩出一整段情绪，slay 到灯光师都看呆',
        w: { show: 2, quirky: 2, power: 1 },
        bonus: { waacking: 3 },
        quip: '甩手甩出残影',
      },
      {
        text: '先别定，看看哪边音乐一响，我的身体先诚实地跟过去',
        w: { chill: 2, quirky: 2, show: 1 },
        bonus: { kpop: 1, jazz: 1, waacking: 1 },
        quip: '让身体自己选',
      },
    ],
  },
  {
    id: 'bucket_groove',
    phase: 'bucket',
    bucket: 'groove',
    scene: '命运岔路 · 律动系',
    text: '周五晚上有两个局只能选一个：左边是街头 freestyle Cypher，右边是通宵跳舞派对。你的脚已经先替你做了决定？',
    options: [
      {
        text: 'Cypher！围一圈的那种，轮到我就在中间用律动和态度说话',
        w: { chill: 2, power: 1, show: 1 },
        bonus: { hiphop: 3 },
        quip: '态度写在每一步里',
      },
      {
        text: '派对！只要 DJ 放歌，我能从第一首跳到打烊，脚步根本停不下来',
        w: { chill: 3, social: 2 },
        bonus: { house: 3 },
        quip: '快乐脚步永动机',
      },
      {
        text: '两个都想去：先在 Cypher 跳爽，再去派对蹦到天亮',
        w: { social: 2, chill: 2, power: 1 },
        bonus: { hiphop: 1, house: 2 },
        quip: '小孩子才做选择',
      },
      {
        text: '先在旁边看半小时，确定没人注意我了再悄悄加入',
        w: { chill: 1, precision: 1 },
        bonus: { hiphop: 2, house: 1 },
        quip: '暗中蓄力型选手',
      },
    ],
  },
  {
    id: 'bucket_precision',
    phase: 'bucket',
    bucket: 'precision',
    scene: '命运岔路 · 技术流',
    text: '舞室要排一支新作品，风格还没定。老师让你描述最想跳的感觉，你会说？',
    options: [
      {
        text: '音乐里每一个鼓点我都想“打”出来，越机械越精准越爽，像机器人来电',
        w: { precision: 3, quirky: 2 },
        bonus: { popping: 3 },
        quip: '人形卡点机器',
      },
      {
        text: '要好玩、要有戏剧感！跳到一半和观众击个掌，再摆个夸张造型',
        w: { quirky: 3, show: 2, social: 1 },
        bonus: { locking: 3 },
        quip: '快乐才是第一生产力',
      },
      {
        text: '有情绪、有画面、有故事，每个动作都为镜头和叙事服务',
        w: { precision: 2, show: 2, chill: 1 },
        bonus: { urban: 3 },
        quip: '画面感导演上线',
      },
      {
        text: '别问，先给我一段音乐，跳着跳着感觉就出来了',
        w: { chill: 2, quirky: 1 },
        bonus: { popping: 1, locking: 1, urban: 1 },
        quip: '感觉派选手',
      },
    ],
  },
  {
    id: 'bucket_wild',
    phase: 'bucket',
    bucket: 'wild',
    scene: '命运岔路 · 地板系',
    text: '音乐突然变得又重又躁，舞室地板仿佛在召唤你。你的第一反应？',
    options: [
      {
        text: '直接冲地板！摔了再爬起来，越难越要磕下来，这才是街舞',
        w: { power: 3, show: 1 },
        bonus: { breaking: 3 },
        quip: '地板：你礼貌吗',
      },
      {
        text: '把情绪全部砸进动作里！每一拍都像在跟音乐干架，炸到没朋友',
        w: { power: 3, quirky: 2, show: 1 },
        bonus: { krump: 3 },
        quip: '情绪爆破倒计时',
      },
      {
        text: '先学一个最帅的 freeze 定格，哪怕摔十次也要把它拿下',
        w: { power: 2, precision: 2, show: 1 },
        bonus: { breaking: 2, krump: 1 },
        quip: '摔出来的帅气',
      },
      {
        text: '地板先不急着滚，我还是更喜欢站起来用律动呼应这段重低音',
        w: { power: 1, chill: 2, social: 1 },
        bonus: { hiphop: 2, krump: 1 },
        quip: '站着也能很炸',
      },
    ],
  },

  // ───────────────────────── 终极题 · 4 ─────────────────────────
  {
    id: 'closer_0',
    phase: 'closer',
    scene: '终极题 · 出场特效',
    text: '恭喜来到最后一题！如果你的出场自带特效，你选哪个？',
    options: [
      {
        text: '头顶一束追光，走到哪跟到哪',
        w: { show: 2 },
        bonus: { kpop: 1, jazz: 1, waacking: 1 },
        quip: '自带追光的命',
      },
      {
        text: '走路自动播放低音炮 BGM，三步一个重拍',
        w: { power: 2, show: 1 },
        bonus: { hiphop: 1, breaking: 1, krump: 1 },
        quip: '出场自带重低音',
      },
      {
        text: '脚底每一步都踩出彩色音符，路过的人都跟着晃',
        w: { chill: 2, social: 1 },
        bonus: { house: 1, locking: 1, hiphop: 1 },
        quip: '行走的律动发射器',
      },
      {
        text: '空气里飘满像素粒子和故障特效，科技感拉满',
        w: { quirky: 2, precision: 2 },
        bonus: { popping: 1, urban: 1, locking: 1 },
        quip: '故障艺术本人',
      },
    ],
  },
  {
    id: 'closer_1',
    phase: 'closer',
    scene: '终极题 · 舞室人设',
    text: '你的舞室好友准备在朋友圈“曝光”你，你觉得她会写哪句配文？',
    options: [
      {
        text: '“群里最吵的就是 TA，音乐一响第一个冲上去”',
        w: { social: 2, show: 2 },
        bonus: { kpop: 1, house: 1, breaking: 1 },
        quip: '气氛组实锤',
      },
      {
        text: '“嘴上说随便跳跳，背地里 0.5 倍速抠舞到凌晨两点”',
        w: { precision: 2, quirky: 1 },
        bonus: { popping: 1, urban: 1, kpop: 1 },
        quip: '卷王本王',
      },
      {
        text: '“精神状态遥遥领先，跳的舞我至今没看懂但大受震撼”',
        w: { quirky: 3 },
        bonus: { locking: 1, waacking: 1, popping: 1 },
        quip: '抽象界顶流',
      },
      {
        text: '“看起来最松弛的一个，但一站到中间就像变了个人”',
        w: { chill: 2, show: 1, power: 1 },
        bonus: { hiphop: 1, jazz: 1, house: 1 },
        quip: '反差感拉满',
      },
    ],
  },
  {
    id: 'closer_2',
    phase: 'closer',
    scene: '终极题 · 音乐信仰',
    text: '最后一题！如果只能留给世界一段 15 秒的舞蹈，你希望它是？',
    options: [
      {
        text: '甜度超标、让人忍不住跟着笑的舞台 killing part',
        w: { show: 2, social: 1, quirky: 1 },
        bonus: { kpop: 1, locking: 1, jazz: 1 },
        quip: '甜度超标警告',
      },
      {
        text: '又飒又燃、看完想立刻冲去舞室练舞的那种',
        w: { power: 2, show: 2 },
        bonus: { jazz: 1, breaking: 1, krump: 1 },
        quip: '燃就一个字',
      },
      {
        text: '看似随便晃晃，却莫名让人想单曲循环的松弛片段',
        w: { chill: 3 },
        bonus: { house: 1, hiphop: 1 },
        quip: '松弛到犯规',
      },
      {
        text: '精准到每一帧都能当卡点教材的“强迫症福利”',
        w: { precision: 3 },
        bonus: { popping: 1, urban: 1, waacking: 1 },
        quip: '帧帧都是教科书',
      },
    ],
  },
  {
    id: 'closer_3',
    phase: 'closer',
    scene: '终极题 · 舞种初印象',
    text: '最后一题！如果有人问你“跳舞到底图什么”，你的回答最接近？',
    options: [
      {
        text: '图被看见、被记住，图站在光里的那几秒',
        w: { show: 3 },
        bonus: { kpop: 1, jazz: 1, waacking: 1 },
        quip: '就是要闪闪发光',
      },
      {
        text: '图开心！跳完一身汗，烦恼少一半',
        w: { chill: 2, social: 2, quirky: 1 },
        bonus: { house: 1, locking: 1, hiphop: 1 },
        quip: '快乐是唯一正经事',
      },
      {
        text: '图把自己逼到极限，再看着自己一点点变强',
        w: { precision: 2, power: 2, show: 1 },
        bonus: { breaking: 1, popping: 1, urban: 1 },
        quip: '狠人话不多',
      },
      {
        text: '图把说不出口的情绪，全都跳出来',
        w: { quirky: 2, power: 1, show: 1 },
        bonus: { krump: 1, urban: 1, waacking: 1 },
        quip: '情绪都在动作里',
      },
    ],
  },
];

export const QUESTIONS_BY_ID: Record<string, Question> = Object.fromEntries(
  QUESTIONS.map((q) => [q.id, q]),
);

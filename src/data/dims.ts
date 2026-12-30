import type { Dim } from './types';

export const DIM_ORDER: Dim[] = ['show', 'social', 'precision', 'chill', 'quirky', 'power'];

export interface DimMeta {
  dim: Dim;
  /** 维度名，如 表现欲 */
  name: string;
  /** 英文短名，用于雷达图轴标签 */
  en: string;
  /** 高分组口味词 */
  highLabel: string;
  /** 低分组口味词 */
  lowLabel: string;
  /** 颜色 */
  color: string;
  /** 诊断文案：偏高时 */
  lineHigh: string;
  /** 诊断文案：偏低时 */
  lineLow: string;
}

export const DIMS: Record<Dim, DimMeta> = {
  show: {
    dim: 'show',
    name: '表现欲',
    en: 'SHOW',
    highLabel: '聚光灯体质',
    lowLabel: '角落观察员',
    color: '#d8ff3e',
    lineHigh: '人一多你就自动开机，别人的目光是你的充电宝，镜头一开更是直接进入 4K 模式。',
    lineLow: '镜头扫过来时你会悄悄往后挪半步——但只有半步，音乐一响，你的脚还是会诚实地跳起来。',
  },
  social: {
    dim: 'social',
    name: '社交能量',
    en: 'SOCIAL',
    highLabel: '舞室团宠',
    lowLabel: '耳机结界选手',
    color: '#59dbff',
    lineHigh: '别人来舞室是上课，你来舞室是团建，下课约饭的积极性比上课还高。',
    lineLow: '耳机一戴，整个舞室都是你的单人练功房；但遇到对味的人，你也能从扒舞聊到人生。',
  },
  precision: {
    dim: 'precision',
    name: '精准控',
    en: 'PRECISION',
    highLabel: '卡点强迫症',
    lowLabel: '随缘踩点派',
    color: '#9b7bff',
    lineHigh: '别人顺动作，你顺帧数。“差不多得了”这五个字，从来不在你的字典里。',
    lineLow: '八拍记不住没关系，气氛到了、感觉对了，你就是对的。',
  },
  chill: {
    dim: 'chill',
    name: '松弛感',
    en: 'CHILL',
    highLabel: '松弛感大师',
    lowLabel: '紧绷认真派',
    color: '#5ce6b8',
    lineHigh: '你跳舞像刚睡醒伸懒腰，松得让人嫉妒：明明没怎么用力，怎么就这么好看。',
    lineLow: '你连“放松”都透着一股认真劲儿，每个动作都在偷偷使劲，绷着绷着就绷出了自己的风格。',
  },
  quirky: {
    dim: 'quirky',
    name: '抽象度',
    en: 'QUIRKY',
    highLabel: '抽象艺术家',
    lowLabel: '正经神秘人',
    color: '#ff7ac8',
    lineHigh: '你的精神状态领先舞室平均水平至少三个版本，别人跳舞要钱，你跳舞要命（好笑的那种）。',
    lineLow: '在一群抽象人中间，你是那个负责正常的神秘人，冷不丁冒出一句冷幽默，全场能笑半小时。',
  },
  power: {
    dim: 'power',
    name: '爆发力',
    en: 'POWER',
    highLabel: '地板焊工',
    lowLabel: '轻盈猫系',
    color: '#ff5a45',
    lineHigh: '你跺一脚，楼下舞室以为地震预警；爆发力是你的出厂设置，收都收不住。',
    lineLow: '你的动作走轻盈挂，落地像猫；但别被骗了，该有的控制一点不少，只是藏得比较深。',
  },
};

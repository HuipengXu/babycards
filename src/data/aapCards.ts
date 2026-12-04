import type { CardVolumeMeta, GuardianCard } from '../types/card';
import { AAP_CARDS_VOL1_TO_4 } from './aapCardsVol1to4';
import { AAP_CARDS_VOL5_TO_9 } from './aapCardsVol5to9';

export const OFFICIAL_CARD_BACK = {
  id: 'CARD-BACK',
  title: '星空鎏金守护卡背 · 典藏版',
  subtitle: 'CARING FOR YOUR BABY · 0–5 YEARS',
  dimensions: '896 × 1200 px (3:4 满版)',
  imageUrl: '/src/assets/images/card_back_celestial_1796138157983.jpg',
  description:
    '深邃午夜蓝星图底纹搭配新艺术运动鎏金月桂边框，中央为守护之盾与新月微光徽章，统一适配全套 72 张育儿守护卡的双面印制与 3D 互动翻卡。',
};

export const CARD_VOLUMES: CardVolumeMeta[] = [
  {
    id: 'vol1_foundation',
    indexLabel: '第一卷',
    name: '基础黄金法则',
    range: 'NO.01 – NO.08',
    summary: '涵盖仰睡护命、俯卧抬头、回应喂养、反向安全座椅、六月辅食、疫苗、发热护理与正向管教。',
    count: 8,
  },
  {
    id: 'vol2_hardcore',
    indexLabel: '第二卷',
    name: '硬核反直觉避坑',
    range: 'NO.09 – NO.16',
    summary: '聚焦高频致命误区：6月内零白水、座椅禁穿羽绒服、1岁内禁蜂蜜、6月内禁布洛芬、婴幼儿防噎与早加致敏食物。',
    count: 8,
  },
  {
    id: 'vol3_diet_emergency',
    indexLabel: '第三卷',
    name: '饮食防晒与新生急救',
    range: 'NO.17 – NO.24',
    summary: '全卷 8 张高精手绘原画完稿：禁果汁、禁鲜奶、6月前硬防晒、葡萄竖切四瓣、热性惊厥、绝不摇晃婴儿、维D400IU与脐带护理。',
    count: 8,
  },
  {
    id: 'vol4_newborn_sleep',
    indexLabel: '第四卷',
    name: '新生照护与睡眠进阶',
    range: 'NO.25 – NO.32',
    summary: '全卷 8 张高精手绘原画完稿：3月内发烧急诊、翻身停襁褓、黄疸红线、胎便辨色、生理性降重、吐奶拍嗝、4月睡眠倒退与夜惊噩梦。',
    count: 8,
  },
  {
    id: 'vol5_feeding_eating',
    indexLabel: '第五卷',
    name: '母乳配方与自主进食',
    range: 'NO.33 – NO.40',
    summary: '深入喂养全流程：母乳深衔乳、70℃冲奶防菌、8月手指食物、1岁断奶瓶、挑食责任分工、幼儿奶量上限、植物奶陷阱与家庭共餐。',
    count: 8,
  },
  {
    id: 'vol6_illness_care',
    indexLabel: '第六卷',
    name: '常见病与家庭药箱',
    range: 'NO.41 – NO.48',
    summary: '系统整理家庭儿科护理：腹泻口服补液盐(ORS)、6岁内禁复方感冒药、合理用抗生素、湿疹厚涂保湿、盐水洗鼻、哮吼、中耳炎与便秘。',
    count: 8,
  },
  {
    id: 'vol7_home_firstaid',
    indexLabel: '第七卷',
    name: '居家安全与户外急救',
    range: 'NO.49 – NO.56',
    summary: '构建零死角守护网：柜体锚固与纽扣电池、一臂防溺水、规范驱蚊、1岁以上海姆立克、烫伤冷水冲20分、撞头脑震荡、三手烟与宠物共处。',
    count: 8,
  },
  {
    id: 'vol8_sensory_dev',
    indexLabel: '第八卷',
    name: '感官语言与运动发育',
    range: 'NO.57 – NO.64',
    summary: '紧扣 0–5 岁大脑与感官里程碑：0岁亲子共读、18月内零屏幕、9/18/30月发育筛查、自闭症红旗、赤脚学步、1岁看牙、视力护眼与双语发展。',
    count: 8,
  },
  {
    id: 'vol9_emotion_growth',
    indexLabel: '第九卷',
    name: '情绪管教与独立成长',
    range: 'NO.65 – NO.72',
    summary: '陪伴迈向独立童年：自主如厕信号、分离焦虑告别、自由玩耍处方、两岁情绪风暴、咬人打人纠偏、迎接二胎、入园过渡与隐私防性侵。',
    count: 8,
  },
];

export const AAP_CARDS: GuardianCard[] = [
  ...AAP_CARDS_VOL1_TO_4,
  ...AAP_CARDS_VOL5_TO_9,
];

/**
 * 预置行程模板数据
 * 按旅游偏好分类，每套含路线、地图标注点等完整信息
 */

export interface PlanTemplate {
  key: string
  preference: string
  title: string
  score: string
  meta: string[]
  route: Array<{ time: string; desc: string }>
  outputs: Array<{ label: string; value: string }>
  mapSummary: string
  amapUrl: string
  mapPoints: Array<[string, number, number, string, string]>
}

/** 三套行程模板，覆盖自然/美食/情侣偏好 */
export const PLAN_TEMPLATES: Record<string, PlanTemplate> = {
  nature: {
    key: 'nature',
    preference: '海风、留白、拍照、少排队',
    title: 'GO 推荐：去阿那亚，把风听完',
    score: '匹配度 92%',
    meta: ['2 天 1 夜', '预算：人均约 680', '交通：高铁 2h'],
    route: [
      { time: 'Day 1 上午：抵达北戴河', desc: '把城市的噪声留在站台，先去海边慢慢入住。' },
      { time: 'Day 1 下午：孤独图书馆 + 沙丘美术馆', desc: '让书、沙丘和海风，把一个下午变得很轻。' },
      { time: 'Day 2 上午：海边早餐 + 慢走返程', desc: '不赶场，只把清晨的蓝色带回去。' }
    ],
    outputs: [
      { label: '吃', value: '海鲜简餐 + 一杯海边咖啡' },
      { label: '住', value: '靠近潮声的民宿' },
      { label: '提醒', value: '馆区提前预约，给日落留时间' }
    ],
    mapSummary: '北京 → 阿那亚 → 北京 · 景点/吃住/返程闭环',
    amapUrl: 'https://uri.amap.com/navigation?from=116.407387,39.904179,%E5%8C%97%E4%BA%AC&to=119.519389,39.854293,%E9%98%BF%E9%82%A3%E4%BA%9A&mode=car&policy=1&coordinate=gaode&callnative=0',
    mapPoints: [
      ['北京', 39.904179, 116.407387, 'start', '城市出发点'],
      ['北戴河站', 39.834804, 119.486286, 'transport', '高铁抵达，换乘去海边'],
      ['海边民宿', 39.8506, 119.5158, 'stay', '靠近潮声的住处'],
      ['孤独图书馆', 39.8492, 119.5137, 'scenic', '在海风里读一页书'],
      ['沙丘美术馆', 39.8518, 119.5191, 'scenic', '沙丘、光线和展览'],
      ['海边咖啡', 39.854293, 119.519389, 'food', '把傍晚留给一杯咖啡'],
      ['返程北京', 39.904179, 116.407387, 'end', '错峰返程']
    ]
  },
  food: {
    key: 'food',
    preference: '烟火、街巷、慢走、好吃',
    title: 'GO 推荐：去天津，吃一座城市的清晨',
    score: '匹配度 89%',
    meta: ['2 天 1 夜', '预算：人均约 520', '交通：城际 35min'],
    route: [
      { time: 'Day 1 中午：抵达天津站', desc: '先把热乎的锅巴菜和煎饼果子，放进行李之外的记忆。' },
      { time: 'Day 1 下午：五大道 + 咖啡街区', desc: '沿着旧洋楼慢慢走，让街角的光替你拍照。' },
      { time: 'Day 2 上午：西北角早餐 + 海河散步', desc: '在热气腾腾的早市醒来，再沿着海河把步子放慢。' }
    ],
    outputs: [
      { label: '吃', value: '西北角早餐路线' },
      { label: '住', value: '天津站附近，方便早起觅食' },
      { label: '提醒', value: '好吃的清晨，值得早一点出门' }
    ],
    mapSummary: '北京 → 天津老城 → 北京 · 美食/街区/返程闭环',
    amapUrl: 'https://uri.amap.com/navigation?from=116.407387,39.904179,%E5%8C%97%E4%BA%AC&to=117.200983,39.084158,%E5%A4%A9%E6%B4%A5%E8%80%81%E5%9F%8E&mode=bus&policy=1&coordinate=gaode&callnative=0',
    mapPoints: [
      ['北京南站', 39.86501, 116.379008, 'start', '城际出发'],
      ['天津站', 39.134575, 117.210813, 'transport', '抵达天津，步入老城'],
      ['西北角早餐', 39.143151, 117.186924, 'food', '热气腾腾的清晨'],
      ['五大道', 39.108947, 117.200803, 'scenic', '旧洋楼与树影'],
      ['咖啡街区', 39.1032, 117.2132, 'food', '午后慢坐'],
      ['海河散步', 39.1279, 117.2056, 'scenic', '把夜色走慢'],
      ['返程北京', 39.86501, 116.379008, 'end', '回到北京南站']
    ]
  },
  couple: {
    key: 'couple',
    preference: '夜色、温泉、牵手、不赶路',
    title: 'GO 推荐：去古北水镇，把夜色留给两个人',
    score: '匹配度 94%',
    meta: ['2 天 1 夜', '预算：人均约 760', '交通：自驾 2.5h'],
    route: [
      { time: 'Day 1 下午：入住景区民宿', desc: '把行李放下，也把工作日的疲惫放下。' },
      { time: 'Day 1 夜晚：水镇夜景 + 温泉', desc: '灯火沿着水面亮起来，适合慢慢走，也适合安静。' },
      { time: 'Day 2 上午：司马台长城轻徒步', desc: '在山风里醒一醒，午后再错峰返程。' }
    ],
    outputs: [
      { label: '吃', value: '景区简餐 + 夜色里的小酒馆' },
      { label: '住', value: '临水房型优先' },
      { label: '提醒', value: '夜景和温泉建议提前预订' }
    ],
    mapSummary: '北京 → 古北水镇 → 北京 · 夜景/温泉/返程闭环',
    amapUrl: 'https://uri.amap.com/navigation?from=116.407387,39.904179,%E5%8C%97%E4%BA%AC&to=117.267325,40.650925,%E5%8F%A4%E5%8C%97%E6%B0%B4%E9%95%87&mode=car&policy=1&coordinate=gaode&callnative=0',
    mapPoints: [
      ['北京', 39.904179, 116.407387, 'start', '自驾出发'],
      ['密云服务区', 40.372, 116.843, 'transport', '途中短暂停靠'],
      ['景区民宿', 40.6501, 117.2628, 'stay', '把行李放下'],
      ['古北水镇夜景', 40.650925, 117.267325, 'scenic', '灯火沿水面亮起'],
      ['温泉酒店', 40.6495, 117.2706, 'stay', '夜色里的温泉'],
      ['司马台长城', 40.656635, 117.27901, 'scenic', '山风里的轻徒步'],
      ['返程北京', 39.904179, 116.407387, 'end', '错峰返程']
    ]
  }
}

/** 偏好 key 到中文标签映射，用于前端选项 */
export const PREFERENCE_LABELS: Record<string, string> = {
  nature: '去海边发呆',
  food: '在人间烟火里走走',
  couple: '和喜欢的人看夜色'
}

/** 成就定义表 */
export interface AchievementDef {
  id: string
  name: string
  desc: string
  icon: string
  points: number
  /** 计算用户进度的回调 */
  progress: (stats: { planCount: number; postCount: number; maxLikes: number; favCount: number }) => { current: number; target: number }
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_plan',
    name: '初次启程',
    desc: '首次生成行程',
    icon: 'compass',
    points: 10,
    progress: (s) => ({ current: Math.min(s.planCount, 1), target: 1 })
  },
  {
    id: 'collector',
    name: '路线收藏家',
    desc: '收藏 3 条行程',
    icon: 'bookmark',
    points: 20,
    progress: (s) => ({ current: Math.min(s.favCount, 3), target: 3 })
  },
  {
    id: 'social_star',
    name: '社区新星',
    desc: '发布首条动态',
    icon: 'sparkles',
    points: 15,
    progress: (s) => ({ current: Math.min(s.postCount, 1), target: 1 })
  },
  {
    id: 'popular',
    name: '人气创作者',
    desc: '单条动态获赞 10+',
    icon: 'heart',
    points: 30,
    progress: (s) => ({ current: Math.min(s.maxLikes, 10), target: 10 })
  },
  {
    id: 'weekend_master',
    name: '周末达人',
    desc: '累计 5 次规划',
    icon: 'award',
    points: 50,
    progress: (s) => ({ current: Math.min(s.planCount, 5), target: 5 })
  }
]

/** 等级阈值表 */
export const LEVEL_THRESHOLDS = [
  { level: 1, title: '启程者', min: 0 },
  { level: 2, title: '探索者', min: 50 },
  { level: 3, title: '旅人', min: 150 },
  { level: 4, title: '行者', min: 300 },
  { level: 5, title: '风的旅人', min: 600 }
]

/** 根据积分计算等级 */
export function calcLevel(points: number): { level: number; title: string; nextMin: number | null } {
  let current = LEVEL_THRESHOLDS[0]
  for (const item of LEVEL_THRESHOLDS) {
    if (points >= item.min) current = item
  }
  const idx = LEVEL_THRESHOLDS.indexOf(current)
  const next = LEVEL_THRESHOLDS[idx + 1] || null
  return { level: current.level, title: current.title, nextMin: next ? next.min : null }
}

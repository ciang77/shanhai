/** 异兽所属五方卷域 */
export type BeastRegion = '东方' | '西方' | '南方' | '北方' | '中原'

/** 异兽所属经卷分类 */
export type BeastVolume =
  | '东山经'
  | '大荒东经'
  | '西山经'
  | '海外西经'
  | '南山经'
  | '北山经'
  | '大荒北经'
  | '海内北经'
  | '中山经'

/** 异兽属性分类 */
export type BeastCategory = '神明' | '神兽' | '瑞禽' | '凶兽'

/** 异兽图鉴数据结构 */
export interface Beast {
  /** 唯一标识，用于路由 /beast/:id */
  id: string
  /** 异兽中文名 */
  name: string
  /** 别名或古称 */
  alias: string
  /** 拼音注音 */
  pinyin: string
  /** 所属五方卷域 */
  region: BeastRegion
  /** 所属经卷 */
  volume: BeastVolume
  /** 出没山川/方位 */
  habitat: string
  /** 属性分类 */
  category: BeastCategory
  /** 印章短字（1~2字，用于玄墨鎏金印章装饰） */
  sealText: string
  /** 主题点缀色（矿物色系） */
  accentColor: string
  /** 一句话精炼简介 */
  summary: string
  /** 《山海经》典籍原文 */
  originalText: string
  /** 白话译文 */
  translation: string
  /** 外貌与神通解析 */
  traits: string[]
  /** 典故与文化寓意 */
  lore: string
  /** 插画静态路径 */
  image: string
  /** 收录编号（如 东方 · 壹） */
  archiveNo: string
}

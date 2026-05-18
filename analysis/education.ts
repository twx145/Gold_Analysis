import type { IndicatorEducation } from "@/types/market";

export const indicatorEducation = {
  gold: {
    what: "黄金价格反映市场对避险资产、美元购买力和实际利率环境的综合定价。",
    whyImportant: "黄金常被用来观察市场避险需求和货币环境变化。",
    goldImpact: "当美元走弱、实际利率下降或避险需求升温时，黄金通常更容易获得支撑。"
  },
  dxy: {
    what: "美元指数 DXY 衡量美元相对一篮子主要货币的强弱。",
    whyImportant: "黄金以美元计价，美元走强会让非美元买家购买黄金的成本上升。",
    goldImpact: "DXY 上涨通常压制黄金，DXY 下跌通常支撑黄金。"
  },
  us10y: {
    what: "美国10年期国债收益率代表长期利率水平，也是全球资金定价的重要参考。",
    whyImportant: "收益率越高，持有不产生利息的黄金的机会成本通常越高。",
    goldImpact: "US10Y 上升通常利空黄金，US10Y 回落通常利多黄金。"
  },
  fedRate: {
    what: "美联储利率数据反映美国政策利率环境和市场对货币政策方向的理解。",
    whyImportant: "降息预期会影响美元、债券收益率和金融条件。",
    goldImpact: "降息预期增强通常支撑黄金，加息或高利率维持更久通常给黄金带来压力。"
  }
} satisfies Record<"gold" | "dxy" | "us10y" | "fedRate", IndicatorEducation>;

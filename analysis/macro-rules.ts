import type {
  DashboardPayload,
  MarketAnalysisResult,
  MarketAnalysisSignal
} from "@/types/market";

const DXY_MOVE_THRESHOLD = 0.15;
const YIELD_MOVE_THRESHOLD = 0.03;
const FED_MOVE_THRESHOLD = 0.05;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function signal(
  label: string,
  direction: MarketAnalysisSignal["direction"],
  weight: number,
  explanation: string
): MarketAnalysisSignal {
  return { label, direction, weight, explanation };
}

function scoreFromDirection(direction: MarketAnalysisSignal["direction"], weight: number): number {
  if (direction === "bullish") {
    return weight;
  }

  if (direction === "bearish") {
    return -weight;
  }

  return 0;
}

export function analyzeMacroMarket(snapshot: DashboardPayload): MarketAnalysisResult {
  const { dxy, us10y, gold } = snapshot.instruments;
  const signals: MarketAnalysisSignal[] = [];

  if (dxy.changePercent > DXY_MOVE_THRESHOLD) {
    signals.push(
      signal(
        "美元走强",
        "bearish",
        2,
        "美元指数上涨，通常会提高非美元买家购买黄金的成本，因此对黄金形成压力。"
      )
    );
  } else if (dxy.changePercent < -DXY_MOVE_THRESHOLD) {
    signals.push(
      signal(
        "美元走弱",
        "bullish",
        2,
        "美元指数回落，通常会降低黄金的美元计价压力，因此可能支撑黄金。"
      )
    );
  } else {
    signals.push(
      signal("美元变化有限", "neutral", 0, "DXY 变化不大，美元因素暂时不是最主要驱动。")
    );
  }

  if (us10y.changePercent > YIELD_MOVE_THRESHOLD) {
    signals.push(
      signal(
        "美债收益率上行",
        "bearish",
        2,
        "美债收益率上升通常会抬高持有黄金的机会成本，容易压制黄金。"
      )
    );
  } else if (us10y.changePercent < -YIELD_MOVE_THRESHOLD) {
    signals.push(
      signal(
        "美债收益率下行",
        "bullish",
        2,
        "美债收益率下降意味着持有黄金的机会成本下降，通常会支撑黄金。"
      )
    );
  } else {
    signals.push(
      signal("美债收益率平稳", "neutral", 0, "US10Y 变化有限，利率因素暂时偏中性。")
    );
  }

  if (snapshot.fedRate.change < -FED_MOVE_THRESHOLD) {
    signals.push(
      signal(
        "政策利率回落",
        "bullish",
        0.5,
        "美联储利率数据回落，说明货币条件可能边际宽松，对黄金相对友好。"
      )
    );
  } else if (snapshot.fedRate.change > FED_MOVE_THRESHOLD) {
    signals.push(
      signal(
        "政策利率抬升",
        "bearish",
        0.5,
        "政策利率抬升通常意味着金融条件偏紧，黄金可能承受一定压力。"
      )
    );
  } else {
    signals.push(
      signal("政策利率稳定", "neutral", 0, "美联储利率数据变化有限，政策信号暂时不强。")
    );
  }

  if (gold.changePercent > 0.25) {
    signals.push(
      signal("黄金价格动能偏强", "bullish", 0.25, "黄金自身价格正在走强，但仍需要宏观因素确认。")
    );
  } else if (gold.changePercent < -0.25) {
    signals.push(
      signal("黄金价格动能偏弱", "bearish", 0.25, "黄金自身价格正在走弱，说明短线买盘并不积极。")
    );
  } else {
    signals.push(signal("黄金价格震荡", "neutral", 0, "黄金价格变化有限，短线方向尚不清晰。"));
  }

  const score = signals.reduce(
    (total, item) => total + scoreFromDirection(item.direction, item.weight),
    0
  );
  const dxyAndYieldRise = dxy.changePercent > DXY_MOVE_THRESHOLD && us10y.changePercent > YIELD_MOVE_THRESHOLD;
  const dxyAndYieldFall = dxy.changePercent < -DXY_MOVE_THRESHOLD && us10y.changePercent < -YIELD_MOVE_THRESHOLD;

  if (dxyAndYieldRise) {
    return {
      status: "Bearish",
      confidence: clamp(0.58 + Math.abs(score) * 0.1, 0.65, 0.9),
      headline: "当前黄金面临宏观压力",
      summary: "美元和美债收益率同步上涨，通常会对黄金形成压制，当前黄金偏空。",
      reasons: [
        "美元走强会提高非美元买家的黄金购买成本，通常压制黄金。",
        "美债收益率上升会抬高持有黄金的机会成本，资金更容易流向有收益资产。",
        "这不是价格预测，而是对当前宏观压力来源的解释。"
      ],
      signals
    };
  }

  if (dxyAndYieldFall) {
    return {
      status: "Bullish",
      confidence: clamp(0.58 + Math.abs(score) * 0.1, 0.65, 0.9),
      headline: "当前黄金可能获得宏观支撑",
      summary: "美元走弱且美债收益率下降，说明金融条件趋于宽松，黄金可能获得支撑。",
      reasons: [
        "美元回落会减轻黄金的美元计价压力，通常支撑黄金。",
        "美债收益率下降会降低持有黄金的机会成本，资金可能重新关注避险资产。",
        "当前信号偏多，但仍需要继续观察价格和政策预期。"
      ],
      signals
    };
  }

  if (score >= 1.5) {
    return {
      status: "Bullish",
      confidence: clamp(0.58 + Math.abs(score) * 0.08, 0.62, 0.82),
      headline: "当前黄金信号略偏多",
      summary: "部分宏观因素对黄金较友好，但信号强度不如美元和收益率同步下行时明确。",
      reasons: [
        "有利多黄金的因素正在出现。",
        "不过主要指标并未完全同向，适合保持观察而不是做绝对判断。"
      ],
      signals
    };
  }

  if (score <= -1.5) {
    return {
      status: "Bearish",
      confidence: clamp(0.58 + Math.abs(score) * 0.08, 0.62, 0.82),
      headline: "当前黄金信号略偏空",
      summary: "部分宏观因素给黄金带来压力，但信号强度不如美元和收益率同步上行时明确。",
      reasons: [
        "有利空黄金的因素正在出现。",
        "不过主要指标并未完全同向，适合关注压力是否延续。"
      ],
      signals
    };
  }

  return {
    status: "Neutral",
    confidence: clamp(0.5 + Math.abs(score) * 0.06, 0.45, 0.68),
    headline: "当前黄金宏观信号偏中性",
    summary: "美元、收益率和政策信号不完全一致，当前黄金更像是等待新催化的中性状态。",
    reasons: [
      "宏观信号不完全一致，说明市场还没有形成单边共识。",
      "当 DXY 与 US10Y 给出相反方向时，黄金往往更容易震荡。",
      "适合继续观察下一组通胀、就业或美联储表态。"
    ],
    signals
  };
}

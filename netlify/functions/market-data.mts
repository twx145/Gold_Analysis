import type { Config, Context } from "@netlify/functions";
import { getMarketDashboardData, parseMarketRange } from "../../services/server/market-data";

const marketDataHandler = async (request: Request, _context: Context): Promise<Response> => {
  try {
    const url = new URL(request.url);
    const range = parseMarketRange(url.searchParams.get("range"));
    const payload = await getMarketDashboardData(range);

    return Response.json(payload);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to load market data";

    return Response.json(
      {
        message: "市场数据暂时不可用，请稍后重试。",
        detail: message
      },
      { status: 500 }
    );
  }
};

export default marketDataHandler;

export const config: Config = {
  path: "/api/market-data"
};

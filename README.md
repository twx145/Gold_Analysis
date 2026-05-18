# Gold Macro Analysis Dashboard

AI 驱动的黄金宏观分析仪表盘，帮助金融初学者理解黄金、美元指数、美债收益率和美联储利率环境之间的关系。

## 技术栈

- Next.js 16.2.6 App Router
- React 19.2.6
- TypeScript 6.0.3
- Tailwind CSS 4.3.0
- shadcn/ui 风格本地组件
- Recharts 3.8.1
- Netlify Functions
- Vitest

## 项目结构

```text
app/                    Next.js 页面、布局、本地 API Route
components/             UI 组件，只负责展示和交互
analysis/               规则驱动的宏观分析逻辑
services/client/        浏览器端内部 API 请求
services/server/        Yahoo/FRED/Alpha Vantage 数据源、缓存、fallback、聚合服务
hooks/                  React 数据状态 Hook
types/                  全局 TypeScript 类型
lib/                    格式化、className 合并等公共工具
styles/                 图表主题等样式常量
netlify/functions/      Netlify Serverless Function 入口
public/                 静态资源
docs/superpowers/       设计文档与实施计划
```

## 本地运行

```bash
npm install
npm run dev
```

打开：

```text
http://localhost:3000
```

完整模拟 Netlify Functions：

```bash
npm run netlify:dev
```

如果终端无法访问外网，可以先设置代理：

```powershell
$Env:http_proxy="http://127.0.0.1:23938";$Env:https_proxy="http://127.0.0.1:23938"
```

## 环境变量

复制 `.env.example` 为 `.env.local`：

```bash
FRED_API_KEY=
ALPHA_VANTAGE_API_KEY=
MARKET_DATA_CACHE_SECONDS=300
```

说明：

- `FRED_API_KEY`：用于美联储利率数据 `FEDFUNDS`。
- `ALPHA_VANTAGE_API_KEY`：用于优先获取 XAU/USD 现货黄金历史数据。
- `MARKET_DATA_CACHE_SECONDS`：服务端缓存时间，默认 300 秒。

## 免费 API 获取位置

### FRED

你已经申请到了 FRED key。不要写进代码文件，填到这些位置：

- 本地：创建 `.env.local`，写入 `FRED_API_KEY=你的key`
- Netlify：Project configuration -> Environment variables -> Add variable -> `FRED_API_KEY`

FRED 官方 API key 文档：

```text
https://fred.stlouisfed.org/docs/api/api_key.html
```

### Alpha Vantage

我已经预留了 `ALPHA_VANTAGE_API_KEY`。填上后，系统会优先使用：

```text
function=GOLD_SILVER_HISTORY
symbol=GOLD
interval=daily
```

申请免费 key：

```text
https://www.alphavantage.co/support/#api-key
```

官方文档位置：

```text
https://www.alphavantage.co/documentation/
```

如果没有填 Alpha Vantage key，系统会自动退回到 Yahoo Finance 的 `GC=F` 黄金期货代理数据，避免 `XAUUSD=X` 404 导致黄金卡片进入演示数据。

## 当前数据源优先级

- 黄金：
  1. Alpha Vantage `GOLD_SILVER_HISTORY`，需要 `ALPHA_VANTAGE_API_KEY`
  2. Yahoo Finance `GC=F`，不需要 key，作为黄金期货代理；`1M` 周期优先使用 `60m` 小时线，长周期使用日线
  3. 本地演示数据
- 人民币黄金：由 `黄金美元/盎司 × USD/CNY ÷ 31.1034768` 换算为人民币/克
- 美元指数：Yahoo Finance `DX-Y.NYB`
- 美国10年期收益率：Yahoo Finance `^TNX`，代码中已按 Yahoo 报价习惯做 0.1 缩放
- 美联储利率：FRED `FEDFUNDS`，需要 `FRED_API_KEY`，图表使用最近约 24 条月度观测

当外部 API 失败或没有配置 key 时，系统会返回带 `warnings` 的 fallback 数据，不会让前端崩溃。

## Netlify 部署

本项目已包含：

- `netlify.toml`
- `@netlify/plugin-nextjs`
- `netlify/functions/market-data.mts`
- `.env.example`

Netlify 构建命令：

```bash
npm run build
```

发布目录：

```text
.next
```

部署后在 Netlify 项目的 Environment variables 中配置：

```text
FRED_API_KEY
ALPHA_VANTAGE_API_KEY
MARKET_DATA_CACHE_SECONDS
```

手动部署命令：

```powershell
npm run deploy:netlify
```

如果你只想快速部署，跳过测试检查：

```powershell
powershell -ExecutionPolicy Bypass -File scripts/deploy-netlify.ps1 -SkipChecks
```

第一次在自己电脑部署前，需要登录 Netlify CLI：

```powershell
npx netlify login
```

密钥不要写进部署脚本。线上密钥只填在 Netlify 的 Environment variables；本地调试密钥只填在 `.env.local`。

## 验证命令

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

## 模块说明

`analysis/`：把 DXY、US10Y、黄金动能和 Fed rate 变化转成 Bullish / Bearish / Neutral、置信度和中文解释。未来可在这里接入 OpenAI API，把规则分析扩展成新闻总结或日报。

`services/server/`：负责外部数据、缓存、fallback 和统一聚合。未来新增新闻 API、Telegram Bot 或邮件提醒时，应继续放在服务层，不写进 UI。

`components/`：只消费 `DashboardPayload`，不直接请求外部 API，也不写宏观分析逻辑。这样后续更换数据源或增加 AI Agent 时，不需要重写界面。

## 重要原则

这个 Dashboard 不直接给投资建议，也不预测黄金必涨必跌。它的核心是帮助用户理解：黄金为什么涨跌，以及哪些宏观变量正在影响黄金。

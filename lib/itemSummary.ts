import { matchesItem, type ItemPage } from "./itemPages";
import { dayPhrase } from "./summary";
import type { DailyItem, DashboardData, GeneralItem, PricePoint } from "./types";

// 品目ページの中身をデータから組み立てる。文章はページ本文に出すので、
// JS を動かさない検索エンジン・AI 検索も読める（ビルド時のデータで書き出し、表示後に最新へ）

export type ItemSummary = {
  daily: DailyItem[];
  deals: GeneralItem[];
  /** 今週いちばん安い売り出し */
  best: { price: number; shop: string; when: string } | null;
  avgPrice: number;
  minPrice30: number;
  history: PricePoint[];
  text: string;
};

const DAY_NAME: Record<string, string> = { today: "今日", tomorrow: "明日", week: "今週" };

export function buildItemSummary(
  page: ItemPage,
  data: DashboardData,
  dateLabel: string
): ItemSummary {
  const daily = data.daily.filter((d) => matchesItem(page, d.name));
  const deals = [...data.general, ...data.highlights]
    .filter((g) => matchesItem(page, g.name))
    .filter(
      (g, i, all) =>
        all.findIndex((x) => x.name === g.name && x.shop === g.shop && x.day === g.day) === i
    )
    .sort((a, b) => a.price - b.price);

  // 今週の最安: 底値カレンダーの最安のマス、無ければ特売リストの最安
  let best: ItemSummary["best"] = null;
  for (const d of daily) {
    for (const s of d.schedule) {
      if (s.price > 0 && (!best || s.price < best.price)) {
        best = { price: s.price, shop: s.shop, when: dayPhrase(s.day) };
      }
    }
  }
  if (!best && deals[0]) {
    best = { price: deals[0].price, shop: deals[0].shop, when: DAY_NAME[deals[0].day] ?? "" };
  }

  const withStats = [...daily, ...deals].filter((x) => x.avg_price > 0);
  const avgPrice = withStats[0]?.avg_price ?? 0;
  const mins = [...daily, ...deals].map((x) => x.min_price).filter((m) => m > 0);
  const minPrice30 = mins.length ? Math.min(...mins) : 0;
  const history =
    [...daily, ...deals].map((x) => x.price_history).sort((a, b) => b.length - a.length)[0] ?? [];

  const parts: string[] = [];
  if (best) {
    parts.push(
      `${dateLabel}時点で、豊中市 庄内・服部エリアの${page.name}のいちばん安い特売は、${best.when ? `${best.when}の` : ""}${best.shop}の${best.price}円です。`
    );
  } else {
    parts.push(
      `${dateLabel}時点で、豊中市 庄内・服部エリアのチラシに${page.name}の特売は見つかっていません。新しいチラシを読み取りしだい掲載します。`
    );
  }
  if (avgPrice > 0) {
    parts.push(
      `過去30日のチラシから出したふだんの平均は${avgPrice}円${minPrice30 > 0 ? `、いちばん安かったのは${minPrice30}円` : ""}でした。`
    );
  }
  if (deals.length > 0) {
    const shops = new Set(deals.map((g) => g.shop));
    parts.push(`いま${shops.size}店の${deals.length}件の特売を掲載しています。`);
  }

  return { daily, deals, best, avgPrice, minPrice30, history, text: parts.join("") };
}

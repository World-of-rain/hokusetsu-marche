import Link from "next/link";
import ProductImage from "./ProductImage";
import Glyph from "./Glyph";
import { dayPhrase } from "../lib/summary";
import { itemPageForName } from "../lib/itemPages";
import type { DailyItem, ScheduleItem, SelectedItem } from "../lib/types";

type Props = {
  item: DailyItem;
  onClick: (item: SelectedItem) => void;
  index?: number;
  /** 品目ページへのリンクを出すか（品目ページの中では出さない） */
  itemLink?: boolean;
};

function toSelected(item: DailyItem, s: ScheduleItem | undefined, comment: string): SelectedItem {
  return {
    name: item.name,
    shop: s?.shop || "-",
    price: s?.price || 0,
    avg_price: item.avg_price,
    min_price: item.min_price,
    sale_end_date: item.sale_end_date,
    purchase_condition: s?.purchase_condition || "",
    comment,
    slot_day: s?.day || "",
    price_history: item.price_history,
    store_url: s?.store_url || "",
    raw_item_name: s?.raw_item_name,
    icon: item.icon,
    item_id: s?.item_id,
    image_hash: s?.image_hash,
    anchor_id: s?.anchor_id,
    offers: s?.offers,
    report_state: s?.report_state,
    unit_price_text: s?.unit_price_text,
    photo_url: item.photo_url,
    jan_code: item.jan_code,
    product_url: item.product_url,
  };
}

// 底値カレンダーの1行（品目 × 7日）。底値の日は柿色の札で塗る。
// 品名の横に「ふだんの値段」と「買い時」を添え、日のマスは小さくして1週間を1行に収める
export default function DailyCarouselItem({ item, onClick, index = 0, itemLink = true }: Props) {
  const page = itemLink ? itemPageForName(item.name) : undefined;
  const todaySlot = item.schedule.find((s) => s.day.includes("今日"));
  const tomorrowSlot = item.schedule.find((s) => s.day.includes("明日"));
  const firstMinSlot = item.schedule.find((s) => s.isMin);
  const bonusPoints = firstMinSlot?.bonus_points ?? 0;

  const adviceSlot = todaySlot?.isMin
    ? todaySlot
    : tomorrowSlot?.isMin
      ? tomorrowSlot
      : (firstMinSlot ?? null);

  const advice: { glyph: "bulb" | "hourglass" | "calendar"; label: string } = !adviceSlot
    ? { glyph: "bulb", label: "" }
    : adviceSlot.day.includes("今日")
      ? { glyph: "bulb", label: "今日が買い" }
      : adviceSlot.day.includes("明日")
        ? { glyph: "hourglass", label: "明日まで待って" }
        : { glyph: "calendar", label: `${dayPhrase(adviceSlot.day)}が狙い目` };

  const adviceText = adviceSlot?.advice || "今週の底値曜日をチェックして計画的に購入しましょう。";
  // 今日買うのと底値の日に買うのとの差（今日の値段が無ければ出さない）
  const wait =
    todaySlot && todaySlot.price > 0 && firstMinSlot && !todaySlot.isMin
      ? todaySlot.price - firstMinSlot.price
      : 0;

  return (
    <article
      data-reveal
      data-reveal-delay={String(Math.min(index, 5) * 0.04)}
      className="grid gap-2 border-b rule py-3 last:border-b-0 md:grid-cols-[13rem_1fr] md:gap-6"
    >
      <div className="flex items-center gap-2.5 md:items-start">
        <button
          type="button"
          onClick={() => onClick(toSelected(item, firstMinSlot, adviceText))}
          className="group flex min-w-0 items-center gap-2.5 text-left"
        >
          <ProductImage
            name={item.name}
            icon={item.icon}
            photoUrl={item.photo_url}
            width={120}
            className="h-10 w-10 shrink-0 rounded-xl border rule md:h-12 md:w-12"
          />
          <span className="min-w-0">
            <span className="flex flex-wrap items-center gap-1.5">
              <h3 className="font-display text-[1.25rem] leading-none text-ink group-hover:text-persimmon">
                {item.name}
              </h3>
              {item.is_new && (
                <span className="rounded bg-mustard px-1.5 py-0.5 text-[10px] font-bold leading-none text-ink">
                  NEW
                </span>
              )}
              {bonusPoints > 0 && (
                <span className="rounded bg-plum px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                  +{bonusPoints}pt
                </span>
              )}
            </span>
            <span className="mt-1 block text-[11px] text-ink-mute">
              {item.avg_price > 0 && <>ふだん {item.avg_price}円</>}
              {item.avg_price > 0 && item.sale_end_date && " ・ "}
              {item.sale_end_date}
            </span>
          </span>
        </button>
        {page && (
          <Link
            href={`/items/${page.slug}`}
            className="shrink-0 self-center text-[11px] font-bold text-ink-soft underline decoration-ink/30 underline-offset-2 hover:text-persimmon md:self-end"
            aria-label={`${page.name}の値段の推移と特売のページ`}
          >
            推移
          </Link>
        )}
        {adviceSlot && (
          <p className="ml-auto shrink-0 text-right text-[11px] leading-snug text-leaf-deep md:hidden">
            <span className="flex items-center justify-end gap-1 font-bold">
              <Glyph name={advice.glyph} className="h-3 w-3 shrink-0" />
              {advice.label}
            </span>
            {wait > 0 && <span className="text-ink-soft">今日より{wait}円安い</span>}
          </p>
        )}
      </div>

      <div className="min-w-0">
        {adviceSlot && (
          <p className="mb-1.5 hidden items-center gap-1.5 text-[12px] text-leaf-deep md:flex">
            <Glyph name={advice.glyph} className="h-3.5 w-3.5 shrink-0" />
            <span className="font-bold">{advice.label}</span>
            {wait > 0 && <span className="text-ink-soft">（今日より{wait}円安い）</span>}
          </p>
        )}
        <div className="no-sb -mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
          <ol className="grid auto-cols-[minmax(3.6rem,1fr)] grid-flow-col gap-1">
            {item.schedule.map((s, i) => {
              const has = s.price > 0;
              const offers = has && s.offers && s.offers.length > 1 ? s.offers : null;
              return (
                <li key={i}>
                  <button
                    type="button"
                    disabled={!has}
                    onClick={() => has && onClick(toSelected(item, s, s.advice || ""))}
                    aria-label={has ? undefined : `${s.day} 特売なし`}
                    className={`flex h-full min-h-[3.9rem] w-full flex-col rounded-lg border px-1.5 py-1 text-left transition-colors ${
                      s.isMin
                        ? "border-persimmon bg-persimmon text-white"
                        : has
                          ? "border-ink/15 bg-paper-light hover:border-ink"
                          : "border-dashed border-ink/15 bg-transparent text-ink-mute"
                    }`}
                  >
                    <span
                      className={`whitespace-nowrap text-[10px] font-bold ${s.isMin ? "text-white/90" : "text-ink-mute"}`}
                    >
                      {s.isMin && "★"}
                      {s.day}
                    </span>
                    {has ? (
                      offers ? (
                        <span className="mt-auto space-y-0.5">
                          {offers.slice(0, 2).map((o, oi) => (
                            <span key={oi} className="block">
                              <span
                                className={`num block whitespace-nowrap text-[0.95rem] leading-none ${
                                  s.isMin
                                    ? "text-white"
                                    : o.price === s.price
                                      ? "text-persimmon"
                                      : "text-ink"
                                }`}
                              >
                                {o.price}
                                <span className="ml-0.5 font-sans text-[9px] font-bold">円</span>
                              </span>
                              <span
                                className={`block truncate text-[9px] leading-tight ${s.isMin ? "text-white/85" : "text-ink-mute"}`}
                              >
                                {o.shop}
                              </span>
                            </span>
                          ))}
                          {offers.length > 2 && (
                            <span className="block text-[9px] text-ink-mute">
                              ほか{offers.length - 2}店
                            </span>
                          )}
                        </span>
                      ) : (
                        <span className="mt-auto">
                          <span
                            className={`num block whitespace-nowrap text-[1.15rem] leading-none ${s.isMin ? "text-white" : "text-ink"}`}
                          >
                            {s.price}
                            <span className="ml-0.5 font-sans text-[9px] font-bold">円</span>
                          </span>
                          <span
                            className={`mt-0.5 block truncate text-[9px] leading-tight ${s.isMin ? "text-white/90" : "text-ink-mute"}`}
                          >
                            {s.shop}
                          </span>
                        </span>
                      )
                    ) : (
                      <span className="mt-auto num text-lg leading-none text-ink/25">—</span>
                    )}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </article>
  );
}

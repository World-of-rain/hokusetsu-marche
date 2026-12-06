import ProductImage from "./ProductImage";
import Yen from "./Yen";
import { discountRate } from "../lib/summary";
import type { GeneralItem, SelectedItem } from "../lib/types";

type Props = {
  h: GeneralItem;
  onClick: (item: SelectedItem) => void;
  index?: number;
};

// 目玉品の小さな値札。品名・値段・ふだんからの値下がり・店・期限を1枚に詰める
// （狭い画面でも2枚並ぶ大きさ）
export default function HighlightCard({ h, onClick, index = 0 }: Props) {
  const off = discountRate(h);
  return (
    <button
      type="button"
      data-reveal
      data-reveal-delay={String(Math.min(index, 7) * 0.04)}
      onClick={() => onClick(h)}
      className="group flex h-full w-full flex-col rounded-[14px] border border-ink/15 bg-paper-light p-3 text-left transition-colors hover:border-ink sm:p-4"
    >
      <div className="flex items-start gap-2.5">
        <ProductImage
          name={h.name}
          category={h.category}
          icon={h.icon}
          photoUrl={h.photo_url}
          width={120}
          className="h-10 w-10 shrink-0 rounded-xl border rule sm:h-12 sm:w-12"
        />
        <h3 className="phrase line-clamp-2 min-w-0 text-[14px] font-bold leading-snug text-ink group-hover:text-persimmon">
          {h.name}
        </h3>
      </div>
      <div className="mt-2 flex flex-wrap gap-1">
        <span className="rounded bg-ink px-1.5 py-0.5 text-[10px] font-bold leading-none text-paper">
          {h.day === "today" ? "今日" : h.day === "tomorrow" ? "明日" : "今週"}
          {h.is_one_day_sale ? "限り" : ""}
        </span>
        {h.is_new && (
          <span className="rounded bg-mustard px-1.5 py-0.5 text-[10px] font-bold leading-none text-ink">
            NEW
          </span>
        )}
        {h.bonus_points > 0 && (
          <span className="rounded bg-plum px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
            +{h.bonus_points}pt
          </span>
        )}
      </div>
      <div className="mt-auto flex items-end justify-between gap-2 pt-2">
        <div className="min-w-0 text-[11px] leading-snug">
          <p className="truncate font-bold text-ink-soft">{h.shop}</p>
          {!h.is_one_day_sale && h.sale_end_date && (
            <p className="truncate text-ink-mute">{h.sale_end_date}</p>
          )}
        </div>
        <div className="shrink-0 text-right">
          {off > 0 && <p className="text-[11px] font-bold leading-none text-leaf-deep">−{off}%</p>}
          <Yen value={h.price} className="text-[1.7rem] leading-none text-persimmon" />
        </div>
      </div>
      {h.avg_price > 0 && h.avg_price > h.price && (
        <p className="mt-1 text-right text-[10px] text-ink-mute">ふだん {h.avg_price}円</p>
      )}
    </button>
  );
}

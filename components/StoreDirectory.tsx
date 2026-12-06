import Link from "next/link";
import { STORE_LINKS, isSameStore } from "../lib/storeLinks";
import { discountRate } from "../lib/summary";
import type { GeneralItem } from "../lib/types";

// 店舗の索引。1店1行で、今週の掲載数・その店のいちばんの買い得・店舗ページと公式チラシへの導線を並べる
export default function StoreDirectory({ general }: { general: GeneralItem[] }) {
  return (
    <ul className="border-t rule-strong">
      {STORE_LINKS.map((s, i) => {
        const items = general.filter((g) => isSameStore(g.shop, s));
        const best = [...items].sort(
          (a, b) => discountRate(b) - discountRate(a) || a.price - b.price
        )[0];
        const branch = s.name.replace(s.chain, "").trim();
        return (
          <li
            key={s.slug}
            data-reveal
            data-reveal-delay={String(Math.min(i, 6) * 0.04)}
            className="group relative grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 border-b rule py-3 transition-colors hover:bg-paper-light sm:grid-cols-[12rem_5rem_1fr_auto]"
          >
            <h3 className="min-w-0">
              <Link
                href={`/stores/${s.slug}`}
                className="after:absolute after:inset-0 focus:outline-none"
              >
                <span className="font-display text-[1.25rem] leading-none text-ink group-hover:text-persimmon">
                  {s.chain}
                </span>
              </Link>
              <span className="ml-1.5 text-[12px] font-bold text-ink-soft">{branch}</span>
            </h3>
            <p className="text-right text-[11px] text-ink-mute sm:text-left">
              <span className="num text-[1.2rem] text-ink">{items.length}</span> 品
            </p>
            <p className="col-span-2 min-w-0 truncate text-[12px] text-ink-soft sm:col-span-1">
              {best ? (
                <>
                  <span className="text-[10px] font-bold text-ink-mute">いちばんの買い得 </span>
                  <span className="font-bold text-ink">{best.name}</span>{" "}
                  <span className="num text-persimmon">{best.price.toLocaleString("ja-JP")}円</span>
                  {discountRate(best) > 0 && (
                    <span className="font-bold text-leaf-deep"> −{discountRate(best)}%</span>
                  )}
                </>
              ) : (
                <span className="text-ink-mute">いま掲載中の特売はありません</span>
              )}
            </p>
            <a
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-10 hidden text-[12px] font-bold text-ink-mute hover:text-ink sm:block"
            >
              公式チラシ ↗
            </a>
          </li>
        );
      })}
    </ul>
  );
}

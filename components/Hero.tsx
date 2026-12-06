import Yen from "./Yen";
import { discountRate } from "../lib/summary";
import type { Summary } from "../lib/summary";
import type { GeneralItem, SelectedItem } from "../lib/types";

type Props = {
  summary: Summary;
  dateLong: string;
  weekEn: string;
  updated: string;
  /** 今日の相場表に並べる品（値引きの大きい順。先頭が今日の一押し） */
  board: GeneralItem[];
  /** 今日の特売の総数（「すべて見る」に添える） */
  todayTotal: number;
  onOpen: (item: SelectedItem) => void;
};

// 冒頭の紙面。日付欄・題字（小さく）・今日の相場表・本日のまとめで組む。
// 1面の主役は飾りの見出しではなく、今日いちばん安くなっている品の一覧（相場表）
export default function Hero({
  summary,
  dateLong,
  weekEn,
  updated,
  board,
  todayTotal,
  onOpen,
}: Props) {
  const stats = [
    { k: "掲載店舗", v: summary.storeCount, u: "店" },
    { k: "今日の特売", v: summary.todayCount, u: "品" },
    { k: "今週の特売", v: summary.weekCount, u: "品" },
  ];
  return (
    <section aria-labelledby="hero-title" className="relative">
      <div className="mx-auto max-w-page px-4 sm:px-6 lg:px-10">
        {/* 日付欄。掲載数と更新時刻もここに収める */}
        <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-y-2 rule-strong py-2 text-[12px] font-bold text-ink-soft">
          <span className="flex items-baseline gap-2">
            <time dateTime={dateLong}>{dateLong}</time>
            <span className="num tracking-[0.2em] text-persimmon">{weekEn}</span>
            <span className="text-ink-line">|</span>
            豊中市 庄内・服部版
          </span>
          <dl className="flex items-baseline gap-x-4">
            {stats.map((s) => (
              <div key={s.k} className="flex items-baseline gap-1">
                <dt className="text-[11px] text-ink-mute">{s.k}</dt>
                <dd>
                  <span className="num text-[15px] text-ink">{s.v}</span>
                  <span className="text-[11px]">{s.u}</span>
                </dd>
              </div>
            ))}
            <div className="hidden items-baseline gap-1 sm:flex">
              <dt className="text-[11px] text-ink-mute">更新</dt>
              <dd className="num text-[15px] text-ink">{updated}</dd>
            </div>
          </dl>
        </div>

        <div className="grid gap-4 pb-8 pt-4 md:gap-6 md:pt-8 lg:grid-cols-12 lg:gap-12 lg:pb-12">
          <div className="lg:col-span-5">
            <h1 id="hero-title">
              <span className="mb-1.5 block text-[11px] sm:text-[12px] font-bold text-persimmon">
                北摂マルシェ ── 豊中市 庄内・服部のスーパー特売・チラシまとめ
              </span>
              <span className="block font-display text-[1.5rem] leading-[1.2] tracking-tight text-ink sm:text-[2.4rem] lg:text-[3.1rem]">
                今日の底値を、
                <br className="hidden sm:inline" />
                朝いちばんに。
              </span>
            </h1>
            {/* 本日のまとめ。広い画面では題字の下、狭い画面では相場表の下に置く */}
            <p className="mt-5 hidden max-w-xl text-[14px] leading-[1.85] text-ink-soft lg:block">
              {summary.text || FALLBACK_TEXT}
            </p>
          </div>

          <div className="lg:col-span-7">
            <MarketBoard board={board} todayTotal={todayTotal} onOpen={onOpen} />
            <p className="mt-5 text-[13px] leading-[1.85] text-ink-soft lg:hidden">
              {summary.text || FALLBACK_TEXT}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

const FALLBACK_TEXT =
  "豊中市 庄内・服部エリアのスーパーのチラシをAIが毎朝読み取り、卵・牛乳などの必需品が今週いつ・どの店で一番安いかを一枚の紙面にまとめます。";

// 今日の相場表。市場の値段の黒板のように、品名・値段・ふだんからの値下がり・店を1行ずつ並べる
function MarketBoard({
  board,
  todayTotal,
  onOpen,
}: {
  board: GeneralItem[];
  todayTotal: number;
  onOpen: (item: SelectedItem) => void;
}) {
  return (
    <div className="rounded-[18px] border border-ink bg-paper-light">
      <div className="flex items-baseline justify-between border-b-2 rule-strong px-4 pb-2 pt-3 sm:px-5">
        <h2 className="font-display text-[1.25rem] leading-none text-ink">今日の相場表</h2>
        <p className="text-[11px] text-ink-mute">ふだんの平均より安い順</p>
      </div>
      {board.length === 0 ? (
        <p className="px-5 py-10 text-center text-[13px] text-ink-mute">
          今日の特売は、チラシの読み取りが終わりしだい掲載します。
        </p>
      ) : (
        <ol>
          {board.map((g, i) => {
            const off = discountRate(g);
            const top = i === 0;
            return (
              <li key={`${g.name}-${g.shop}`} className="border-b border-dashed border-ink/15">
                <button
                  type="button"
                  onClick={() => onOpen(g)}
                  className={`group grid w-full grid-cols-[1fr_auto] items-center gap-x-3 px-4 py-2 text-left transition-colors hover:bg-paper sm:grid-cols-[1fr_4.5rem_auto_8.5rem] sm:px-5 ${
                    top ? "bg-persimmon-tint/60" : ""
                  }`}
                >
                  <span className="min-w-0">
                    <span className="flex items-baseline gap-1.5">
                      {top && (
                        <span className="shrink-0 rounded bg-persimmon px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                          一押し
                        </span>
                      )}
                      <span className="truncate text-[14px] font-bold text-ink group-hover:text-persimmon">
                        {g.name}
                      </span>
                    </span>
                    {/* 2行目に注記。狭い画面では店と値下がりもここに入れる（広い画面では列に出す） */}
                    <span className="mt-0.5 flex flex-wrap items-baseline gap-x-2 text-[11px] text-ink-mute">
                      <span className="font-bold text-ink-soft sm:hidden">{g.shop}</span>
                      {off > 0 && (
                        <span className="font-bold text-leaf-deep sm:hidden">ふだん比 −{off}%</span>
                      )}
                      <Notes g={g} />
                    </span>
                  </span>
                  <span className="hidden text-right text-[12px] font-bold text-leaf-deep sm:block">
                    {off > 0 ? `−${off}%` : ""}
                  </span>
                  <Yen
                    value={g.price}
                    className={`text-right text-[1.45rem] leading-none ${top ? "text-persimmon" : "text-ink"}`}
                  />
                  <span className="hidden truncate text-right text-[12px] font-bold text-ink-soft sm:block">
                    {g.shop}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      )}
      <a
        href="#list"
        className="flex items-center justify-between px-4 py-2.5 text-[12px] font-bold text-ink hover:text-persimmon sm:px-5"
      >
        <span>今日の特売 {todayTotal}品をすべて見る</span>
        <span aria-hidden="true">↓</span>
      </a>
    </div>
  );
}

// 品名の下に添える小さな注記（本日限り・期限・ポイント・購入条件・単価）
function Notes({ g }: { g: GeneralItem }) {
  return (
    <>
      {g.is_one_day_sale ? (
        <span className="font-bold text-persimmon-deep">本日限り</span>
      ) : (
        g.sale_end_date && <span>{g.sale_end_date}</span>
      )}
      {g.bonus_points > 0 && <span className="font-bold text-plum">+{g.bonus_points}pt</span>}
      {g.purchase_condition && <span>{g.purchase_condition}</span>}
      {g.unit_price_text && <span>{g.unit_price_text}</span>}
    </>
  );
}

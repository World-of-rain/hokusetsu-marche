import { useCallback, useEffect, useMemo, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import type { GetStaticPaths, GetStaticProps } from "next";

import { fetchSaleData } from "../../lib/db";
import { useLiveDashboardData } from "../../lib/useLiveData";
import { SITE_URL, SITE_NAME, DEFAULT_AREA } from "../../lib/site";
import { ITEM_PAGES, itemBySlug, type ItemPage } from "../../lib/itemPages";
import { articleBySlug } from "../../lib/articles";
import { buildItemSummary } from "../../lib/itemSummary";
import { discountRate } from "../../lib/summary";
import { isoDate, jstToday, longJa } from "../../lib/dates";
import type { DashboardData, SelectedItem } from "../../lib/types";
import SiteHeader from "../../components/SiteHeader";
import SiteFooter from "../../components/SiteFooter";
import BottomSheet from "../../components/BottomSheet";
import DailyCarouselItem from "../../components/DailyCarouselItem";
import PriceSparkline from "../../components/PriceSparkline";
import ProductImage from "../../components/ProductImage";
import SectionHead from "../../components/SectionHead";
import Yen from "../../components/Yen";

type Props = { slug: string; data: DashboardData; builtOn: string };

const EMPTY: DashboardData = {
  lastUpdated: "取得失敗",
  daily: [],
  stocks: [],
  highlights: [],
  general: [],
};
const DAY_NAME: Record<string, string> = { today: "今日", tomorrow: "明日", week: "今週" };

// 品目ページ。1つの品目（卵・牛乳など）について、今週どこがいくらか・ふだんの値段・
// 過去30日の推移・買い方のヒントを1ページにまとめる
export default function ItemPageView({ slug, data: initialData, builtOn }: Props) {
  const page = itemBySlug(slug) as ItemPage;
  const data = useLiveDashboardData(initialData, DEFAULT_AREA);
  const [today, setToday] = useState(() => {
    const [y, m, d] = builtOn.split("-").map(Number);
    return new Date(y, m - 1, d);
  });
  useEffect(() => setToday(jstToday()), []);
  const [selected, setSelected] = useState<SelectedItem | null>(null);
  const close = useCallback(() => setSelected(null), []);

  const s = useMemo(() => buildItemSummary(page, data, longJa(today)), [page, data, today]);
  // 構造化データはビルド時のデータで作る（書き出した本文と一致させる）
  const initial = useMemo(
    () => buildItemSummary(page, initialData, builtOn),
    [page, initialData, builtOn]
  );

  const title = `${page.name}の特売・底値（豊中市 庄内・服部）｜${SITE_NAME}`;
  const description = `豊中市 庄内・服部エリアのスーパーで、${page.name}が今週どの店でいくらか。ふだんの平均価格、過去30日の値段の推移、買い方と保存のヒントをまとめています。`;
  const url = `${SITE_URL}/items/${slug}`;
  const prices = initial.deals.map((g) => g.price);
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: SITE_NAME, item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "品目から探す", item: `${SITE_URL}/items` },
        { "@type": "ListItem", position: 3, name: page.name, item: url },
      ],
    },
    ...(prices.length
      ? [
          {
            "@context": "https://schema.org",
            "@type": "Product",
            name: `${page.name}（豊中市 庄内・服部エリアの特売）`,
            offers: {
              "@type": "AggregateOffer",
              priceCurrency: "JPY",
              lowPrice: Math.min(...prices),
              highPrice: Math.max(...prices),
              offerCount: prices.length,
            },
          },
        ]
      : []),
  ];

  const others = ITEM_PAGES.filter((p) => p.slug !== slug);
  const articles = (page.articles ?? []).map(articleBySlug).filter((a) => !!a);

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={url} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content={SITE_NAME} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={url} />
        <meta property="og:image" content={`${SITE_URL}/og-image.png`} />
        <meta property="og:locale" content="ja_JP" />
        <meta name="twitter:card" content="summary_large_image" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </Head>

      <SiteHeader updated={data.lastUpdated} />

      <main id="main" className="mx-auto max-w-page px-4 sm:px-6 lg:px-10">
        <nav aria-label="パンくずリスト" className="pt-6 text-[12px] text-ink-mute">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="link-draw hover:text-ink">
                {SITE_NAME}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/items" className="link-draw hover:text-ink">
                品目から探す
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-ink-soft">
              {page.name}
            </li>
          </ol>
        </nav>

        <header className="grid gap-6 pb-4 pt-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <h1 className="font-display text-[2rem] leading-[1.15] text-ink md:text-[2.8rem]">
              {page.name}の特売・底値
              <span className="mt-2 block text-[14px] font-bold text-ink-soft md:text-[16px]">
                豊中市 庄内・服部エリアのスーパー
              </span>
            </h1>
            <p className="mt-4 max-w-2xl text-[14px] leading-[1.9] text-ink-soft">{s.text}</p>
          </div>
          <dl className="grid grid-cols-3 gap-px self-end overflow-hidden rounded-[14px] border border-ink/15 bg-ink/15 text-center lg:col-span-4">
            <div className="bg-paper-light px-2 py-3">
              <dt className="text-[11px] font-bold text-ink-mute">今週の最安</dt>
              <dd className="mt-1">
                {s.best ? (
                  <Yen value={s.best.price} className="text-[1.6rem] leading-none text-persimmon" />
                ) : (
                  <span className="text-ink-mute">—</span>
                )}
              </dd>
              {s.best && <dd className="mt-1 truncate text-[10px] text-ink-mute">{s.best.shop}</dd>}
            </div>
            <div className="bg-paper-light px-2 py-3">
              <dt className="text-[11px] font-bold text-ink-mute">ふだんの平均</dt>
              <dd className="mt-1">
                {s.avgPrice > 0 ? (
                  <Yen value={s.avgPrice} className="text-[1.6rem] leading-none text-ink" />
                ) : (
                  <span className="text-ink-mute">—</span>
                )}
              </dd>
            </div>
            <div className="bg-paper-light px-2 py-3">
              <dt className="text-[11px] font-bold text-ink-mute">30日の最安</dt>
              <dd className="mt-1">
                {s.minPrice30 > 0 ? (
                  <Yen value={s.minPrice30} className="text-[1.6rem] leading-none text-ink" />
                ) : (
                  <span className="text-ink-mute">—</span>
                )}
              </dd>
            </div>
          </dl>
        </header>

        {s.daily.length > 0 && (
          <section aria-labelledby="week-title" className="pt-8">
            <SectionHead
              id="week-title"
              title="今週の底値カレンダー"
              lead="日ごとのいちばん安い店と値段。柿色が今週の底値です。マスを押すと詳細が開きます。"
            />
            <div className="border-t-2 rule-strong">
              {s.daily.map((d, i) => (
                <DailyCarouselItem
                  key={d.name}
                  item={d}
                  index={i}
                  onClick={setSelected}
                  itemLink={false}
                />
              ))}
            </div>
          </section>
        )}

        {s.history.length >= 2 && (
          <section aria-labelledby="history-title" className="pt-8">
            <SectionHead id="history-title" title="過去30日の値段" />
            <div className="max-w-xl">
              <PriceSparkline history={s.history} avgPrice={s.avgPrice} />
            </div>
          </section>
        )}

        <section aria-labelledby="deals-title" className="pt-8">
          <SectionHead
            id="deals-title"
            title={`掲載中の${page.name}の特売`}
            lead="安い順。押すと詳細（条件・チラシへのリンク）が開きます。"
          />
          {s.deals.length === 0 ? (
            <p className="rounded-[14px] border border-dashed border-ink/25 py-8 text-center text-[13px] text-ink-mute">
              いま掲載中の{page.name}の特売はありません。
            </p>
          ) : (
            <ul className="grid border-t-2 rule-strong md:grid-cols-2 md:gap-x-10">
              {s.deals.map((g, i) => {
                const off = discountRate(g);
                return (
                  <li key={i}>
                    <button
                      type="button"
                      onClick={() => setSelected(g)}
                      className="group flex w-full items-center gap-3 border-b rule py-2.5 text-left hover:bg-paper-light"
                    >
                      <ProductImage
                        name={g.name}
                        category={g.category}
                        icon={g.icon}
                        photoUrl={g.photo_url}
                        width={100}
                        className="h-9 w-9 shrink-0 rounded-lg border rule"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[14px] font-bold leading-snug text-ink group-hover:text-persimmon">
                          {g.name}
                        </span>
                        <span className="flex flex-wrap gap-x-2 text-[11px] text-ink-mute">
                          <span className="font-bold text-ink-soft">{g.shop}</span>
                          <span>{DAY_NAME[g.day]}</span>
                          {g.is_one_day_sale ? (
                            <span className="font-bold text-persimmon-deep">本日限り</span>
                          ) : (
                            g.sale_end_date && <span>{g.sale_end_date}</span>
                          )}
                          {g.purchase_condition && <span>{g.purchase_condition}</span>}
                          {g.unit_price_text && <span>{g.unit_price_text}</span>}
                        </span>
                      </span>
                      <span className="shrink-0 text-right">
                        <Yen
                          value={g.price}
                          className="text-[1.4rem] leading-none text-persimmon"
                        />
                        {off > 0 && (
                          <span className="block text-[10px] font-bold text-leaf-deep">
                            ふだん比 −{off}%
                          </span>
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section aria-labelledby="tips-title" className="pt-10">
          <SectionHead id="tips-title" title={`${page.name}の買い方・保存のヒント`} />
          <div className="max-w-2xl space-y-4 text-[15px] leading-[1.95] text-ink-soft">
            {page.tips.map((t, i) => (
              <p key={i}>{t}</p>
            ))}
          </div>
          {articles.length > 0 && (
            <div className="mt-6 max-w-2xl">
              <p className="text-[12px] font-bold text-ink-mute">あわせて読みたい</p>
              <ul className="mt-2 space-y-1.5">
                {articles.map((a) => (
                  <li key={a!.slug}>
                    <Link
                      href={`/articles/${a!.slug}`}
                      className="text-[14px] font-bold text-ink underline decoration-persimmon/60 underline-offset-4 hover:text-persimmon"
                    >
                      {a!.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section aria-labelledby="others-title" className="pt-12">
          <h2
            id="others-title"
            className="border-t-2 rule-strong pt-3 text-[13px] font-bold text-ink-soft"
          >
            ほかの品目
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {others.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/items/${p.slug}`}
                  className="inline-block rounded-full border border-ink/20 px-3.5 py-1.5 text-[13px] font-bold text-ink-soft transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                >
                  {p.name}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-[12px] leading-relaxed text-ink-mute">
            掲載している値段は、各店舗の公開チラシをAIが読み取った参考値です。購入前に各店舗のチラシや店頭の表示をご確認ください。
          </p>
        </section>
      </main>

      <SiteFooter />
      <BottomSheet item={selected} onClose={close} />
    </>
  );
}

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: ITEM_PAGES.map((p) => ({ params: { slug: p.slug } })),
  fallback: false,
});

export const getStaticProps: GetStaticProps<Props> = async ({ params }) => {
  const slug = String(params?.slug);
  const data = await fetchSaleData();
  return { props: { slug, data: data || EMPTY, builtOn: isoDate(jstToday()) } };
};

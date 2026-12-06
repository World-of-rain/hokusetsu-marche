import { useEffect, useMemo, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import type { GetStaticProps } from "next";

import { fetchSaleData } from "../../lib/db";
import { useLiveDashboardData } from "../../lib/useLiveData";
import { SITE_URL, SITE_NAME, DEFAULT_AREA } from "../../lib/site";
import { ITEM_PAGES } from "../../lib/itemPages";
import { buildItemSummary } from "../../lib/itemSummary";
import { isoDate, jstToday, longJa } from "../../lib/dates";
import type { DashboardData } from "../../lib/types";
import SiteHeader from "../../components/SiteHeader";
import SiteFooter from "../../components/SiteFooter";
import Yen from "../../components/Yen";

type Props = { data: DashboardData; builtOn: string };

const EMPTY: DashboardData = {
  lastUpdated: "取得失敗",
  daily: [],
  stocks: [],
  highlights: [],
  general: [],
};

// 品目の一覧。よく買う品ごとに、今週の最安・ふだんの平均・掲載件数を1行で並べる
export default function ItemsIndex({ data: initialData, builtOn }: Props) {
  const data = useLiveDashboardData(initialData, DEFAULT_AREA);
  const [today, setToday] = useState(() => {
    const [y, m, d] = builtOn.split("-").map(Number);
    return new Date(y, m - 1, d);
  });
  useEffect(() => setToday(jstToday()), []);
  const rows = useMemo(
    () => ITEM_PAGES.map((p) => ({ p, s: buildItemSummary(p, data, longJa(today)) })),
    [data, today]
  );

  const title = `品目から探す（卵・牛乳・お米など）｜${SITE_NAME}`;
  const description =
    "豊中市 庄内・服部エリアのスーパーで、卵・牛乳・食パン・お肉・野菜・お米など、よく買う品が今週どの店でいくらか。品目ごとに底値・ふだんの平均・値段の推移をまとめています。";
  const url = `${SITE_URL}/items`;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: SITE_NAME, item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "品目から探す", item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "品目から探す",
      itemListElement: ITEM_PAGES.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: p.name,
        url: `${SITE_URL}/items/${p.slug}`,
      })),
    },
  ];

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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </Head>

      <SiteHeader updated={data.lastUpdated} />

      <main id="main" className="mx-auto max-w-page px-4 sm:px-6 lg:px-10">
        <nav aria-label="パンくずリスト" className="pt-6 text-[12px] text-ink-mute">
          <ol className="flex items-center gap-2">
            <li>
              <Link href="/" className="link-draw hover:text-ink">
                {SITE_NAME}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-ink-soft">
              品目から探す
            </li>
          </ol>
        </nav>
        <header className="border-b-2 rule-strong pb-6 pt-6">
          <h1 className="font-display text-[2rem] leading-[1.15] text-ink md:text-[2.6rem]">
            品目から探す
          </h1>
          <p className="mt-3 max-w-2xl text-[14px] leading-[1.9] text-ink-soft">
            よく買う品ごとに、今週いちばん安い店と値段、ふだんの平均をまとめました。品名を押すと、日ごとの底値・過去30日の推移・買い方のヒントが見られます（
            {longJa(today)}時点）。
          </p>
        </header>

        <table className="mt-2 w-full border-collapse text-left">
          <caption className="sr-only">品目ごとの今週の最安とふだんの平均</caption>
          <thead>
            <tr className="border-b rule text-[11px] font-bold text-ink-mute">
              <th scope="col" className="py-2">
                品目
              </th>
              <th scope="col" className="py-2 text-right">
                今週の最安
              </th>
              <th scope="col" className="hidden py-2 text-right sm:table-cell">
                ふだんの平均
              </th>
              <th scope="col" className="hidden py-2 text-right sm:table-cell">
                掲載
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ p, s }) => (
              <tr key={p.slug} className="border-b rule">
                <th scope="row" className="py-2.5">
                  <Link
                    href={`/items/${p.slug}`}
                    className="font-display text-[1.2rem] text-ink hover:text-persimmon"
                  >
                    {p.name}
                  </Link>
                </th>
                <td className="py-2.5 text-right">
                  {s.best ? (
                    <>
                      <Yen
                        value={s.best.price}
                        className="text-[1.3rem] leading-none text-persimmon"
                      />
                      <span className="block text-[10px] text-ink-mute">
                        {s.best.when ? `${s.best.when} ` : ""}
                        {s.best.shop}
                      </span>
                    </>
                  ) : (
                    <span className="text-[12px] text-ink-mute">特売なし</span>
                  )}
                </td>
                <td className="hidden py-2.5 text-right sm:table-cell">
                  {s.avgPrice > 0 ? (
                    <Yen value={s.avgPrice} className="text-[1.1rem] text-ink-soft" />
                  ) : (
                    <span className="text-ink-mute">—</span>
                  )}
                </td>
                <td className="hidden py-2.5 text-right text-[12px] text-ink-mute sm:table-cell">
                  {s.deals.length}件
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-6 text-[12px] leading-relaxed text-ink-mute">
          掲載している値段は、各店舗の公開チラシをAIが読み取った参考値です。購入前に各店舗のチラシや店頭の表示をご確認ください。
        </p>
      </main>
      <SiteFooter />
    </>
  );
}

export const getStaticProps: GetStaticProps<Props> = async () => {
  const data = await fetchSaleData();
  return { props: { data: data || EMPTY, builtOn: isoDate(jstToday()) } };
};

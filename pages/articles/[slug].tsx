import Link from "next/link";
import type { GetStaticPaths, GetStaticProps } from "next";

import DocPage from "../../components/DocPage";
import { ARTICLES, articleBySlug, type Article } from "../../lib/articles";
import { itemBySlug } from "../../lib/itemPages";
import { SITE_URL, SITE_NAME } from "../../lib/site";

type Props = { slug: string };

function ja(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  return `${y}年${m}月${d}日`;
}

// 読み物の1本。本文は lib/articles.ts に置き、ここでは組むだけ
export default function ArticlePage({ slug }: Props) {
  const a = articleBySlug(slug) as Article;
  const path = `/articles/${slug}`;
  const items = (a.items ?? []).map(itemBySlug).filter((x) => !!x);
  const others = ARTICLES.filter((x) => x.slug !== slug);
  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.description,
    datePublished: a.published,
    dateModified: a.updated ?? a.published,
    inLanguage: "ja",
    mainEntityOfPage: `${SITE_URL}${path}`,
    image: `${SITE_URL}/og-image.png`,
    author: { "@type": "Organization", name: SITE_NAME, url: `${SITE_URL}/about` },
    publisher: { "@type": "Organization", name: SITE_NAME, url: `${SITE_URL}/` },
  };

  return (
    <DocPage
      title={a.title}
      description={a.description}
      path={path}
      kicker="読み物"
      parent={{ name: "読み物", path: "/articles" }}
      structuredData={[articleLd]}
      meta={
        <>
          <time dateTime={a.published}>{ja(a.published)}</time>
          {a.updated && a.updated !== a.published && (
            <>
              （<time dateTime={a.updated}>{ja(a.updated)}</time>更新）
            </>
          )}
          ・{SITE_NAME}
        </>
      }
    >
      {a.body.map((b, i) =>
        b.type === "h2" ? (
          <h2 key={i}>{b.text}</h2>
        ) : b.type === "ul" ? (
          <ul key={i}>
            {b.items.map((t, j) => (
              <li key={j}>{t}</li>
            ))}
          </ul>
        ) : (
          <p key={i}>{b.text}</p>
        )
      )}

      {items.length > 0 && (
        <>
          <h2>この記事に出てきた品目</h2>
          <p>品目ごとのページで、今週どの店がいくらか・過去30日の値段の推移を見られます。</p>
          <ul>
            {items.map((p) => (
              <li key={p!.slug}>
                <Link href={`/items/${p!.slug}`}>{p!.name}の特売・底値</Link>
              </li>
            ))}
          </ul>
        </>
      )}

      <h2>ほかの読み物</h2>
      <ul>
        {others.map((o) => (
          <li key={o.slug}>
            <Link href={`/articles/${o.slug}`}>{o.title}</Link>
          </li>
        ))}
      </ul>
    </DocPage>
  );
}

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: ARTICLES.map((a) => ({ params: { slug: a.slug } })),
  fallback: false,
});

export const getStaticProps: GetStaticProps<Props> = async ({ params }) => ({
  props: { slug: String(params?.slug) },
});

import Link from "next/link";

import DocPage from "../../components/DocPage";
import { ARTICLES } from "../../lib/articles";
import { SITE_URL } from "../../lib/site";

// 読み物の一覧
export default function ArticlesIndex() {
  const listLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "読み物",
    itemListElement: ARTICLES.map((a, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: a.title,
      url: `${SITE_URL}/articles/${a.slug}`,
    })),
  };
  return (
    <DocPage
      title="読み物"
      description="チラシの値段の見方、まとめ買いの考え方、ポイントの比べ方、旬の野菜の目安など、特売を上手に使うための記事をまとめています。"
      path="/articles"
      kicker="読み物"
      structuredData={[listLd]}
    >
      {ARTICLES.map((a) => (
        <article key={a.slug} className="border-b border-ink/15 pb-5">
          <h2 className="!mt-6 !border-t-0 !pt-0">
            <Link href={`/articles/${a.slug}`}>{a.title}</Link>
          </h2>
          <p className="!mt-2 text-[14px]">{a.description}</p>
        </article>
      ))}
    </DocPage>
  );
}

import PortfolioPage from "@/components/PortfolioPage";
import { getNews } from "@/lib/news";
import { personJsonLd, safeJsonLd } from "@/lib/structured-data";

// Sayfa 30 dakikada bir yeniden oluşturulur (ISR)
export const revalidate = 1800;

export default async function Home() {
  const news = await getNews(6);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(personJsonLd()) }}
      />
      <PortfolioPage news={news} />
    </>
  );
}

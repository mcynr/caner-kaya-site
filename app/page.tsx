import PortfolioPage from "@/components/PortfolioPage";
import { getNews } from "@/lib/news";

// Sayfa 30 dakikada bir yeniden oluşturulur (ISR)
export const revalidate = 1800;

export default async function Home() {
  const news = await getNews(6);

  return <PortfolioPage news={news} />;
}

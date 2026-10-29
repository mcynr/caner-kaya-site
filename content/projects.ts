// Yeni uzantı eklemek için: zip'i public/downloads/ klasörüne koyun ve bu listeye bir kayıt ekleyin.

export type Project = {
  slug: string;
  name: string;
  summary: string;
  description: string;
  fileLabel: string;
  download: string;
  version: string;
  palette: "sun" | "rose" | "sky" | "leaf" | "grape" | "ember";
  features: string[];
  install: string[];
  customPage?: boolean;
};

const INSTALL_STEPS = [
  "Zip dosyasını indirip bir klasöre çıkarın.",
  "chrome://extensions → Geliştirici modu → Paketlenmemiş öğe yükle → klasörü seçin.",
  "İlgili sayfadayken uzantı simgesine tıklayın.",
];

export const PROJECTS: Project[] = [
  {
    slug: "koltuk-sayaci",
    name: "Koltuk Sayacı",
    summary:
      "Yolcu listesinden 18+ koltukları, INFT, WCH, CHLD ve refakatçileri tek tıkla sayan Chrome uzantısı.",
    description:
      "Yolcu listesindeki koltukları okur; 18. sıra ve gerisini, INFT, WCH ve CHLD kodlarını ve refakatçileri saniyesinde sayar. Sayım açık sekmede yapılır, hiçbir veri sunucuya gönderilmez.",
    fileLabel: "Chrome uzantısı · ZIP · 2 KB",
    download: "/downloads/koltuk-sayaci-v2.zip",
    version: "2.0",
    palette: "sun",
    features: [
      "18+ koltuk sayımı — eşik sıra ayarlanabilir.",
      "INFT — kucakta bebekle seyahat eden yolcular.",
      "WCH — WCHR, WCHC ve WCHS talepleri tek başlıkta.",
      "CHLD — çocuk yolcular.",
      "Refakatçi — grup koduyla eşleştirme, tekrarsız sayım.",
      "Sayfada kalır — veriler sunucuya gönderilmez.",
    ],
    install: INSTALL_STEPS,
    customPage: true,
  },
  {
    slug: "operasyon-ucus-plani",
    name: "Operasyon Uçuş Planı",
    summary:
      "Seçilen saat aralığındaki uçuşları getirip destinasyona göre filtreleyen, gate/zone/personel alanlarını dolduran Chrome uzantısı.",
    description:
      "Seçilen saat aralığındaki uçuşları getirir, destinasyona göre filtreler; gate, zone ve personel alanları doldurulup biçimlendirilmiş Excel olarak indirilir.",
    fileLabel: "Chrome uzantısı · ZIP · 259 KB",
    download: "/downloads/operasyon-ucus-plani-v8.zip",
    version: "8",
    palette: "sky",
    features: [
      "Saat aralığına göre uçuşları getirir.",
      "Destinasyona göre filtreler.",
      "Gate, zone ve personel alanlarını doldurur.",
      "ExcelJS ile biçimlendirilmiş Excel çıktısı üretir.",
    ],
    install: INSTALL_STEPS,
  },
];

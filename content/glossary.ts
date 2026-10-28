export type GlossaryCategory =
  | "Kodlar"
  | "Uçuş & Zaman"
  | "Yer Operasyonu"
  | "Özel Yolcu (SSR)"
  | "Ağırlık & Denge"
  | "Meteoroloji & Bilgilendirme";

export type GlossaryTerm = {
  term: string;
  full?: string;
  category: GlossaryCategory;
  definition: string;
  example?: string;
};

export const GLOSSARY_CATEGORIES: GlossaryCategory[] = [
  "Kodlar",
  "Uçuş & Zaman",
  "Yer Operasyonu",
  "Özel Yolcu (SSR)",
  "Ağırlık & Denge",
  "Meteoroloji & Bilgilendirme",
];

export const GLOSSARY: GlossaryTerm[] = [
  // Kodlar
  {
    term: "IATA",
    full: "International Air Transport Association",
    category: "Kodlar",
    definition:
      "Havayollarının büyük bölümünü temsil eden uluslararası ticaret birliği; havalimanı ve havayolu kodlarının standartlaştırılmasında önemli rol oynar.",
  },
  {
    term: "ICAO",
    full: "International Civil Aviation Organization",
    category: "Kodlar",
    definition:
      "Sivil havacılığın güvenli ve düzenli gelişmesi için uluslararası standartlar belirleyen Birleşmiş Milletler kuruluşu.",
  },
  {
    term: "IATA havalimanı kodu",
    full: "IATA airport code",
    category: "Kodlar",
    definition:
      "Havayollarının bilet, rezervasyon ve bagaj sistemlerinde kullandığı üç harfli havalimanı kodu.",
    example: "IST, SAW ve ESB birer IATA havalimanı kodudur.",
  },
  {
    term: "ICAO havalimanı kodu",
    full: "ICAO airport code",
    category: "Kodlar",
    definition:
      "Uçuş planlarında ve havacılık haberleşmesinde kullanılan dört harfli havalimanı kodu.",
    example: "LTFM, LTFJ ve LTAC birer ICAO havalimanı kodudur.",
  },
  {
    term: "PNR",
    full: "Passenger Name Record",
    category: "Kodlar",
    definition:
      "Bir yolcunun rezervasyonunu, uçuşlarını ve iletişim bilgilerini bir arada tutan kayıt; genellikle altı karakterlik bir kodla anılır.",
  },
  {
    term: "Uçuş numarası",
    full: "Flight number",
    category: "Kodlar",
    definition:
      "Bir havayolunun belirli bir tarifeli uçuşuna verdiği numara; genellikle havayolu kodu ve rakamlardan oluşur.",
  },

  // Uçuş & Zaman
  {
    term: "STD",
    full: "Scheduled Time of Departure",
    category: "Uçuş & Zaman",
    definition: "Uçuşun tarifede ilan edilen kalkış saati.",
  },
  {
    term: "STA",
    full: "Scheduled Time of Arrival",
    category: "Uçuş & Zaman",
    definition: "Uçuşun tarifede ilan edilen varış saati.",
  },
  {
    term: "ETD",
    full: "Estimated Time of Departure",
    category: "Uçuş & Zaman",
    definition:
      "Gecikme veya operasyonel değişiklik sonrasında uçuşun beklenen kalkış saati.",
  },
  {
    term: "ETA",
    full: "Estimated Time of Arrival",
    category: "Uçuş & Zaman",
    definition: "Uçuşun güncel tahminlere göre beklenen varış saati.",
  },
  {
    term: "ATD",
    full: "Actual Time of Departure",
    category: "Uçuş & Zaman",
    definition: "Uçuşun fiilen gerçekleşen kalkış zamanı.",
  },
  {
    term: "ATA",
    full: "Actual Time of Arrival",
    category: "Uçuş & Zaman",
    definition: "Uçuşun fiilen gerçekleşen varış zamanı.",
  },
  {
    term: "UTC/Zulu",
    full: "Coordinated Universal Time",
    category: "Uçuş & Zaman",
    definition:
      "Havacılıkta uçuş planları, hava raporları ve operasyon mesajları için ortak kullanılan zaman dilimi; saat sonuna eklenen “Z” harfiyle gösterilir.",
    example: "12:00Z, Türkiye saatiyle 15:00'e karşılık gelir.",
  },
  {
    term: "Slot",
    category: "Uçuş & Zaman",
    definition:
      "Yoğun havalimanlarında kalkış veya iniş için önceden ayrılan zaman aralığı.",
  },
  {
    term: "CTOT",
    full: "Calculated Take-Off Time",
    category: "Uçuş & Zaman",
    definition:
      "Hava trafik akış yönetimi tarafından verilen ve uçağın belirli bir tolerans içinde kalkması gereken hedef saat.",
  },
  {
    term: "TOBT",
    full: "Target Off-Block Time",
    category: "Uçuş & Zaman",
    definition:
      "Yer ekibinin uçağın park pozisyonundan ayrılmasını hedeflediği saat; TSAT hesaplanırken kullanılır.",
  },
  {
    term: "TSAT",
    full: "Target Start-Up Approval Time",
    category: "Uçuş & Zaman",
    definition:
      "Uçağın motor çalıştırma onayı almayı hedeflediği saat; TOBT ve trafik durumuna göre belirlenir.",
  },
  {
    term: "Blok süresi",
    full: "Block time",
    category: "Uçuş & Zaman",
    definition:
      "Uçağın park pozisyonundan ayrılışı ile varış meydanında park pozisyonuna bağlanması arasındaki süre.",
  },

  // Yer Operasyonu
  {
    term: "Apron",
    category: "Yer Operasyonu",
    definition:
      "Havalimanında uçakların park ettiği ve yer hizmetlerinin yürütüldüğü beton veya asfalt saha.",
  },
  {
    term: "Park pozisyonu (stand)",
    full: "Stand",
    category: "Yer Operasyonu",
    definition: "Apron üzerinde uçağın park etmesi için işaretlenmiş, numaralı alan.",
  },
  {
    term: "Gate",
    category: "Yer Operasyonu",
    definition:
      "Yolcuların uçağa binmek üzere terminalden ayrıldığı kapı ve bekleme alanı.",
  },
  {
    term: "Pushback",
    category: "Yer Operasyonu",
    definition:
      "Uçağın park pozisyonundan geri itilerek manevra sahasına yönlendirilmesi.",
  },
  {
    term: "Turnaround (dönüş)",
    full: "Turnaround",
    category: "Yer Operasyonu",
    definition:
      "Bir uçağın varışından bir sonraki kalkışına kadar geçen boşaltma, temizlik, yakıt ve yükleme süreci.",
  },
  {
    term: "Boarding",
    category: "Yer Operasyonu",
    definition: "Yolcuların uçağa alınması işlemi.",
  },
  {
    term: "GPU",
    full: "Ground Power Unit",
    category: "Yer Operasyonu",
    definition:
      "Uçak yerdeyken ve motorları kapalıyken elektrik ihtiyacını karşılayan yer güç ünitesi.",
  },
  {
    term: "Check-in",
    category: "Yer Operasyonu",
    definition:
      "Yolcunun uçuşa kabul edilmesi, bagajının kaydedilmesi ve biniş kartının verilmesi işlemi.",
  },
  {
    term: "Transfer yolcu",
    category: "Yer Operasyonu",
    definition:
      "Havalimanında bağlantı uçuşuna geçmek üzere aktarma yapacak yolcu.",
  },
  {
    term: "No-show",
    category: "Yer Operasyonu",
    definition:
      "Rezervasyonu olduğu halde uçuşa gelmeyen veya check-in süresini kaçıran yolcu.",
  },
  {
    term: "Overbooking",
    category: "Yer Operasyonu",
    definition:
      "Bir uçuşta mevcut koltuk sayısından fazla rezervasyon kabul edilmesi.",
  },
  {
    term: "Off-load",
    category: "Yer Operasyonu",
    definition:
      "Bir yolcu, bagaj veya kargonun uçaktan çıkarılması ya da uçuşa alınmaması.",
  },

  // Özel Yolcu (SSR)
  {
    term: "SSR",
    full: "Special Service Request",
    category: "Özel Yolcu (SSR)",
    definition:
      "Yolcunun uçuşta ihtiyaç duyduğu özel hizmeti belirten rezervasyon talebi kodu.",
  },
  {
    term: "INFT",
    full: "Infant",
    category: "Özel Yolcu (SSR)",
    definition: "2 yaşın altında, kucakta seyahat eden bebek yolcu.",
  },
  {
    term: "CHLD",
    full: "Child",
    category: "Özel Yolcu (SSR)",
    definition: "2–12 yaş arasındaki çocuk yolcu.",
  },
  {
    term: "UMNR",
    full: "Unaccompanied Minor",
    category: "Özel Yolcu (SSR)",
    definition:
      "Refakatsiz seyahat eden, havayolunun refakat hizmetiyle uçuş boyunca gözetilen çocuk yolcu.",
  },
  {
    term: "WCHR",
    full: "Wheelchair – Ramp",
    category: "Özel Yolcu (SSR)",
    definition:
      "Havalimanında uzun mesafelerde tekerlekli sandalyeye ihtiyaç duyan ancak merdiven çıkabilen ve kabinde koltuğuna yürüyebilen yolcu.",
  },
  {
    term: "WCHS",
    full: "Wheelchair – Steps",
    category: "Özel Yolcu (SSR)",
    definition:
      "Merdiven çıkamayan ancak kabine girdikten sonra koltuğuna yürüyebilen yolcu.",
  },
  {
    term: "WCHC",
    full: "Wheelchair – Cabin",
    category: "Özel Yolcu (SSR)",
    definition:
      "Tamamen hareketsiz olan ve koltuğuna kadar taşınması gereken yolcu.",
  },
  {
    term: "PRM",
    full: "Passenger with Reduced Mobility",
    category: "Özel Yolcu (SSR)",
    definition:
      "Hareket kabiliyeti kısıtlı olduğu için havalimanında özel desteğe ihtiyaç duyan yolcu.",
  },
  {
    term: "MEDA",
    full: "Medical Case",
    category: "Özel Yolcu (SSR)",
    definition:
      "Sağlık durumu nedeniyle tıbbi değerlendirme veya izin gerektiren yolcu.",
  },
  {
    term: "DEPA/DEPU",
    full: "Deportee Accompanied / Deportee Unaccompanied",
    category: "Özel Yolcu (SSR)",
    definition:
      "DEPA refakatçi eşliğinde, DEPU ise refakatsiz seyahat eden sınır dışı edilmiş yolcu için kullanılan SSR kodlarıdır.",
  },

  // Ağırlık & Denge
  {
    term: "MTOW",
    full: "Maximum Take-Off Weight",
    category: "Ağırlık & Denge",
    definition: "Uçağın kalkışta izin verilen azami ağırlığı.",
  },
  {
    term: "MLW",
    full: "Maximum Landing Weight",
    category: "Ağırlık & Denge",
    definition: "Uçağın inişte izin verilen azami ağırlığı.",
  },
  {
    term: "ZFW",
    full: "Zero Fuel Weight",
    category: "Ağırlık & Denge",
    definition:
      "Kullanılabilir yakıt hariç; uçak, yolcu, bagaj ve yükün toplam ağırlığı.",
  },
  {
    term: "Loadsheet",
    category: "Ağırlık & Denge",
    definition:
      "Uçağın ağırlık ve denge durumunu gösteren, uçuş öncesi hazırlanan yükleme belgesi.",
  },
  {
    term: "LIR",
    full: "Load Instruction Report",
    category: "Ağırlık & Denge",
    definition:
      "Bagaj ve kargonun uçakta hangi bölmelere, hangi sırayla yükleneceğini gösteren yükleme talimatı.",
  },
  {
    term: "NOTOC",
    full: "Notification to Captain",
    category: "Ağırlık & Denge",
    definition:
      "Kaptana, uçakta taşınan tehlikeli maddeler ve özel yükler hakkında verilen bildirim.",
  },
  {
    term: "Trim",
    category: "Ağırlık & Denge",
    definition:
      "Uçağın ağırlık merkezini istenen sınırlar içinde tutmak için yükün ve yakıtın dengelenmesi.",
  },

  // Meteoroloji & Bilgilendirme
  {
    term: "METAR",
    full: "Meteorological Aerodrome Report",
    category: "Meteoroloji & Bilgilendirme",
    definition:
      "Bir havalimanındaki güncel hava koşullarını bildiren rutin rapor; çoğu havalimanında 30 dakikada bir ya da saat başı yayımlanır.",
  },
  {
    term: "TAF",
    full: "Terminal Aerodrome Forecast",
    category: "Meteoroloji & Bilgilendirme",
    definition:
      "Bir havalimanı için verilen, genellikle 24–30 saatlik hava tahmini.",
  },
  {
    term: "NOTAM",
    full: "Notice to Air Missions",
    category: "Meteoroloji & Bilgilendirme",
    definition:
      "Havalimanı, pist, seyir yardımcısı veya hava sahasındaki geçici değişiklikleri duyuran havacılık bildirimi.",
  },
  {
    term: "ATIS",
    full: "Automatic Terminal Information Service",
    category: "Meteoroloji & Bilgilendirme",
    definition:
      "Havalimanındaki hava, pist ve yaklaşma bilgilerini içeren otomatik sesli veya yazılı bilgi servisi.",
  },
  {
    term: "CAVOK",
    full: "Ceiling and Visibility OK",
    category: "Meteoroloji & Bilgilendirme",
    definition:
      "Görüş, bulut tavanı ve hava koşullarının belirlenen eşiklerin üzerinde olduğunu belirten METAR/TAF kısaltması.",
  },
];

export function matchesGlossaryQuery(item: GlossaryTerm, query: string): boolean {
  const terms = query.toLocaleLowerCase("tr").split(/\s+/).filter(Boolean);
  if (terms.length === 0) return true;

  const haystack = `${item.term} ${item.full ?? ""} ${
    item.definition
  }`.toLocaleLowerCase("tr");
  return terms.every((term) => haystack.includes(term));
}

const TURKISH_CHARACTERS: Record<string, string> = {
  ç: "c",
  ğ: "g",
  ı: "i",
  ö: "o",
  ş: "s",
  ü: "u",
};

export function glossarySlug(term: string): string {
  return term
    .toLocaleLowerCase("tr")
    .replace(/[çğıöşü]/g, (character) => TURKISH_CHARACTERS[character] ?? character)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

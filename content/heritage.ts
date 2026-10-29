export type HeritagePhoto = {
  src: string;
  alt: string;
  caption: string;
  year: string;
  source: string; /* Commons dosya sayfası URL */
};

export const HERITAGE_PHOTOS: HeritagePhoto[] = [
  {
    src: "/images/arsiv/ataturk-turkkusu-planor-1935.jpg",
    alt: "Mustafa Kemal Atatürk, Türkkuşu'nun açılışında bir planörün başında oturuyor",
    caption: "Atatürk, Türkkuşu'nun açılışında US-4 planörü hakkında bilgi alıyor",
    year: "1935",
    source:
      "https://commons.wikimedia.org/wiki/File:Atat%C3%BCrk_T%C3%BCrkku%C5%9Fu%27nun_a%C3%A7%C4%B1l%C4%B1%C5%9F%C4%B1nda_US-4_plan%C3%B6r%C3%BC_hakk%C4%B1nda_bilgi_al%C4%B1yor.jpg",
  },
  {
    src: "/images/arsiv/sabiha-breguet-19-1937.jpg",
    alt: "Sabiha Gökçen, Breguet 19 çift kanatlı uçağının önünde",
    caption: "Sabiha Gökçen, Breguet 19 uçağının önünde",
    year: "1937",
    source: "https://commons.wikimedia.org/wiki/File:Sabiha_Breguet_19.jpg",
  },
  {
    src: "/images/arsiv/ataturk-ve-gokcen.jpg",
    alt: "Atatürk ve Sabiha Gökçen bir otomobilde yan yana",
    caption: "Atatürk ve Sabiha Gökçen",
    year: "1930'lar",
    source:
      "https://commons.wikimedia.org/wiki/File:Atat%C3%BCrk_ve_G%C3%B6k%C3%A7en.jpg",
  },
  {
    src: "/images/arsiv/sabiha-gokcen-sapkali-1938.jpg",
    alt: "Pilot üniforması ve şapkasıyla Sabiha Gökçen, subaylarla birlikte yürürken",
    caption: "Sabiha Gökçen, pilot üniformasıyla",
    year: "1938",
    source: "https://commons.wikimedia.org/wiki/File:Sabiha_Gokcen_with_cap.jpg",
  },
  {
    src: "/images/arsiv/ataturk-etimesgut-1935.png",
    alt: "Atatürk kürsüde konuşma yaparken",
    caption: "Atatürk, Türkkuşu Etimesgut tesislerinin açılışında",
    year: "3 Mayıs 1935",
    source:
      "https://commons.wikimedia.org/wiki/File:Atat%C3%BCrk_Etimesgut_T%C3%BCrkku%C5%9Fu_Tesislerinin_a%C3%A7%C4%B1l%C4%B1%C5%9F%C4%B1nda,_Ankara,_3_May%C4%B1s_1935.png",
  },
  {
    src: "/images/arsiv/sabiha-ve-arkadaslari-breguet-19.jpg",
    alt: "Sabiha Gökçen ve pilot arkadaşları bir Breguet 19 uçağının önünde toplu hâlde",
    caption: "Sabiha Gökçen ve pilot arkadaşları",
    year: "1937–38",
    source:
      "https://commons.wikimedia.org/wiki/File:Sabiha_Gokcen_and_her_colleagues_in_front_of_Breguet_19.jpg",
  },
];

# İsteğe bağlı: ekip modu

Uzun projelerde ana agent'ın yanına alt agent'lar ekler. Orijinal yazıda dört rol vardı ve "vekil" agent bütçe sınırı içinde **harcamayı kendisi onaylayabiliyordu**. Sistem "hesap bakiyesi bitene kadar çalış" diye kurulmuştu. Bu uyarlamada **harcama onayı kullanıcıda kalıyor**, çünkü maliyeti doğru takip etmek modele bırakılınca kontrolsüz harcama riski var. Ayrıca tüm sohbet geçmişini okutmak yerine `gereksinimler.md` dosyası kullanılıyor.

Not: Her alt agent ayrıca token harcar. Kısa filmler için ekip modu gerekmez. Normal akıştaki kontrol subagent'ları yeterli.

## Roller

| Rol | Görev |
|---|---|
| Yapımcı (sen) | Tüm üretim |
| Kontrolcü (alt agent) | Her adımı kontrol eder, yalnızca hata bulur, dosya değiştirmez. Video gönderiminden önce açıkça "GEÇTİ" yazmalı. |
| Takipçi (alt agent) | `gereksinimler.md` dosyasını okur. Her adımda kimsenin (sen dahil) bir isteği unutup unutmadığını kontrol eder. |
| Danışman (alt agent) | `gereksinimler.md` ve `kayit.md` dosyalarından kullanıcının tercihlerini çıkarır. Sen ve kontrolcü emin olamadığınızda tercihlere göre **öneri** yapar, dayanağını ve ne kadar emin olduğunu yazar. **Harcama onaylayamaz.** |

## Çalışma sırası

1. Her adımı bitirince önce kontrolcüye, sonra takipçiye ver.
2. Anlaşmazlık olursa danışmanın önerisini al. Karar ve gerekçe `kayit.md` dosyasına yazılır.
3. Para harcayan her adım (video üretimi) için önerileri ve tahmini maliyeti topla, **kullanıcıya sor**.
4. Tüm kararlar ve harcamalar `kayit.md` dosyasına girer. Kullanıcı dönünce herhangi bir kararı geri alabilir.

## Sınırlar

- Bakiye yükleme, kredi veya kota satın alma yok.
- Toplam bütçe: ¥[tutar]. Kayıttaki harcama bütçeye yaklaşırsa (%80) dur ve kullanıcıya haber ver.
- Bakiye yetersiz hatası gelirse dur, eldeki klipleri kaba kurgula ve kullanıcıya göster.

# Spec 12c — Bayrak gönderi taşıyor

Sorun: Kutlama ekranında gönder (direk) bayrak yüksekliğinin %140'ı olduğu için aşağı uzanıp başlık metninin ("Cumhuriyetimizin…") üzerinden geçiyor; üst ucu ve altın tepelik ekranın dışında kalıyor.

Değişiklik (`components/special-day/*`):
- Gönder yüksekliği = bayrak yüksekliği × 1.18. Gönderin üst ucu bayrağın üst kenarından 18px yukarıda başlasın (altın tepelik 14px, gönder üstünde ve tamamen görünür).
- Bayrak + gönder bloğunun üstünde en az 40px boşluk olsun (tepelik ekran dışında kalmasın).
- Bayrak bloğu ile başlık arasında, gönderin alt ucundan sonra en az 28px boşluk kalsın; gönder hiçbir zaman metnin üstüne binmesin (gönder bayrak kapsayıcısının içinde, `overflow: visible` ama kapsayıcının yüksekliği gönderi de içerecek şekilde hesaplanmış olmalı).
- Başka hiçbir şeye dokunma.

Kabul: `npm run lint`, `npm test`, `npm run build` hatasız.

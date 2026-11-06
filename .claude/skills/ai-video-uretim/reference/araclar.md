# Araçlar: çağrı komutları ve yardımcı komutlar

## Codex (görsel)

Bu bilgiler orijinal yazıdan alındı. Kendi kurulumunda doğrula.

```bash
codex exec --skip-git-repo-check -s read-only -i referans.png - < prompt.txt
```

- Promptun başına şunu ekle: `Use your image generation tool to create exactly ONE image. Do not run shell commands.`
- Çizilen görsel `~/.codex/generated_images/<log'daki session id>/` altına kaydedilir. Proje klasörüne kopyala ve doğru adı ver (`c01-son.png`).
- `-i` ile referans görsel verilir: karakter sayfası, stil örneği veya düzenlenecek önceki kare.
- Bu skill'i Codex çalıştırıyorsa Codex kendi görsel aracını kullanır.
- Görsel promptlarını İngilizce yaz. Stil cümlesini ve karakter tariflerini her seferinde aynen kopyala.
- Kota ChatGPT planına bağlı ve çabuk bitebiliyor. Bitince bekle, kota satın alma, aynı anda çok fazla görsel çizdirme.

## Seedance (video)

> **Doğrulanmadı:** Endpoint, model ID'leri ve fiyatlar orijinal yazıdan (Kasım 2026) alındı. Kullanmadan önce güncel Volcengine Ark dokümanından ve faturadan kontrol et. İstek gövdesinin formatı için dokümana bak, tahmin etme.

- Endpoint (Çin bölgesi): `POST https://ark.cn-beijing.volces.com/api/v3/contents/generations/tasks`
- Anahtar `ARK_API_KEY` ortam değişkeninde durur. **Değerini asla yazdırma veya log'a koyma.**
- Görev asenkron çalışır: önce görev oluşturulur, sonra sonucu sorgulanır. Sorgu aralığını makul tut.

| Model ID (yazıdaki) | 720p yaklaşık fiyat | Not |
|---|---|---|
| `doubao-seedance-2-5-260628` | ~¥1,5/sn | Zor çekimler için. "Müzik yok" yazılsa da müzik karıştırabilir. |
| `doubao-seedance-2-0-mini-260615` | ~¥0,5/sn | Çoğu çekim için yeterli. Kendi ses efektleri genelde kullanılabilir. |

- **Çin dışından erişim:** Volcengine hesabı Çin dışından zor açılabilir. Uluslararası karşılığı muhtemelen BytePlus ModelArk. Seedance'in orada sunulduğunu ve endpoint'i kendin kontrol et.
- **Başka model:** İlk ve son kare destekleyen başka bir video modeli (Veo, Kling, Runway vb.) kullanılabilir. Akış aynı kalır, yalnızca bu bölümdeki çağrı değişir. Hata tablosundaki Seedance'e özel satırları o modele göre güncelle.
- Her gönderimden sonra `kayit.md` dosyasına model, süre, çözünürlük, tahmini maliyet ve görev ID'sini yaz.

## ffmpeg: kontrol

```bash
# Renk etiketlerini ve kare sayısını gör
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate,nb_frames,color_space,color_primaries,color_transfer,color_range -of default=nw=1 klip.mp4

# Klipten saniyede 4 kare çıkar (gözle kontrol için)
ffmpeg -i 06-klipler/c01-v1.mp4 -vf fps=4 kontrol/c01-v1-%03d.png

# Kesme noktası N. karedeyse öncesinden ve sonrasından 3'er kare
ffmpeg -i final.mp4 -vf "select='between(n\,N-3\,N+2)'" -fps_mode passthrough kontrol/kesme-%02d.png
```

İlk ve son kare kontrolü için: `python3 scripts/kare_kontrol.py ilk.png son.png`

## ffmpeg: klip düzeltme

```bash
# Aşırı keskin ilk kareyi at (Seedance 2.5)
ffmpeg -i c01-v1.mp4 -vf "trim=start_frame=1,setpts=PTS-STARTPTS" -c:v ffv1 -an c01-v1-ilksiz.mkv

# N. karede dondur, sonrasını o kareyle K kare uzat (sondaki sıçrama için)
# end_frame ifade kabul etmez: M yerine N+1'in sonucunu yaz (N=40 ise M=41)
ffmpeg -i c02-v1.mp4 -vf "trim=end_frame=M,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop=K" -c:v ffv1 -an c02-v1-donmus.mkv

# Yazıldığı kadar belirgin olmayan yaklaşmayı güçlendir (D = kare sayısı - 1; 0.08 = %8 yaklaşma)
# Titremeyi önlemek için önce 4 kat büyütülür
ffmpeg -i c03-v1.mp4 -vf "scale=iw*4:ih*4:flags=lanczos,zoompan=z='1+0.08*on/D':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s=1280x720:fps=24" -c:v ffv1 -an c03-v1-yaklas.mkv
```

Komutlardaki `N`, `M`, `K` ve `D` değerlerini gerçek sayılarla değiştir.

## ffmpeg: ara dosya, birleştirme, teslim

```bash
# 1) Her klibi BT.601 olarak çöz, kayıpsız RGB ara dosyaya çevir
#    (önce ffprobe ile bak; etiket "unknown" ise yazara göre BT.601)
ffmpeg -i c01-v1.mp4 -vf "scale=in_color_matrix=bt601:in_range=tv,format=gbrp" -c:v ffv1 -an ara/c01.mkv

# 2) Birleştir (liste.txt satırları: file 'ara/c01.mkv')
ffmpeg -f concat -safe 0 -i liste.txt -c copy ara/birlesik.mkv

# 3) Teslim: lanczos ile 1080p, hafif keskinleştirme, BT.709 etiketi, müzik
ffmpeg -i ara/birlesik.mkv -i muzik.wav \
  -vf "scale=1920:1080:flags=lanczos:out_color_matrix=bt709:out_range=tv,unsharp=5:5:0.4,format=yuv420p" \
  -c:v libx264 -crf 16 -preset slow \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
  -c:a aac -b:a 192k -shortest final.mp4
```

Geçişleri, renk düzeltmeyi ve ölçüye göre kurguyu bu adımlar arasında, ara dosyalar üzerinde yap. Klibin tamamına kare enterpolasyonu (`minterpolate`) uygulama.

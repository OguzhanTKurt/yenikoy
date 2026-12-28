# Oyuna nasıl katkı yapılır

Git kurulu değilse https://git-scm.com adresinden kur. Komutları oyunun klasöründe çalıştır.

## İlk sefer

Depo sahibi seni eklediyse (Collaborators) doğrudan indir:

```
git clone https://github.com/OguzhanTKurt/yenikoy
cd yenikoy
```

Eklemediyse önce GitHub sayfasında **Fork** düğmesine bas, sonra kendi kopyanı indir:

```
git clone https://github.com/KULLANICI_ADIN/yenikoy
cd yenikoy
git remote add ana https://github.com/OguzhanTKurt/yenikoy
```

## Her yeni işte

1. Son hâli al. Fork kullanıyorsan ikinci satırda `git pull ana main` yaz.

   ```
   git switch main
   git pull
   ```

2. Kendine bir dal aç. Adı ne yaptığını anlatsın:

   ```
   git switch -c kocaeli-haritasi
   ```

3. Değişikliğini yap, `test.bat` dosyasına çift tıkla (Mac ve Linux: `./test.sh`). Kırmızı kalmasın.

4. Kaydet ve gönder:

   ```
   git add .
   git commit -m "Kocaeli haritası eklendi"
   git push -u origin kocaeli-haritasi
   ```

5. GitHub sayfasında çıkan **Compare & pull request** düğmesine bas, ne yaptığını iki cümleyle yaz, gönder.

Düzeltme istenirse aynı dalda 3. ve 4. adımı tekrarla, son komut olarak `git push` yeter. Pull request kendiliğinden güncellenir.

## Takılırsan

- **Neyi değiştirdim?** `git status`, satır satır görmek için `git diff`
- **Bir dosyayı son commit'teki hâline döndür:** `git restore js/araba.js` (o dosyadaki kaydedilmemiş değişikliklerin silinir)
- **Bu arada `main` değişti:** dalındayken `git pull origin main`, fork kullanıyorsan `git pull ana main`
- **Çakışma (conflict) çıktı:** dosyada `<<<<<<<` ile `>>>>>>>` arasında iki hâl de durur. Doğrusunu bırak, işaretleri sil, sonra `git add .` ve `git commit`

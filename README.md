# ZenFocus

Sakin bir çalışma istasyonu. Odak süresi, kısa mola, günlük hedefler, yerel hava durumu ve lo-fi radyo aynı ekranda durur.

**Canlı demo:** [kaan0x0.github.io/ZenFocus-Station](https://kaan0x0.github.io/ZenFocus-Station/)

## Ne yapar

- 25 dakikalık odak ve 5 dakikalık mola sayacı
- Sayaç bitince otomatik olarak diğer moda geçer
- Hedefleri tarayıcıda saklar
- Konuma göre hava durumunu gösterir
- Lo-fi yayını açıp kapatır, sesi ayarlar
- Masaüstü ve mobil düzende çalışır

## Çalıştırma

Kurulum gerekmez. Depoyu klonlayıp `index.html` dosyasını açın:

```bash
git clone https://github.com/kaan0x0/ZenFocus-Station.git
cd ZenFocus-Station
```

Yerel sunucu için:

```bash
python3 -m http.server 4174
```

Ardından `http://127.0.0.1:4174` adresini açın.

## Teknoloji

- HTML, CSS, JavaScript
- `localStorage`
- wttr.in hava durumu
- GitHub Pages

## Not

Radyo yayını üçüncü taraf bir akıştan gelir. Tarayıcı otomatik oynatmayı engellerse yayın düğmesine bir kez basmanız gerekir.

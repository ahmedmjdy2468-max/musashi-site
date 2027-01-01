# موقع MUSASHI

موقع عربي RTL لمنظومة موساشي: بوت واتساب، الألعاب، MUSASHI ANIME، المانجا، ومنصة الاستضافة.

المصدر القابل للتشغيل داخل `web/`. الحزمة `musashi-web.zip` وملف `musashi-web-source.conf` نسخة مؤرشفة من المصدر السابق.

## التشغيل

```bash
cd web
npm install
cp .env.example .env
npm run build
BOT_ADAPTER=mock npm start
npm test
```

## الصفحات

- `/` الرئيسية
- `/bot` بوت واتساب
- `/games` الألعاب
- `/anime` MUSASHI ANIME
- `/manga` المانجا
- `/host` الاستضافة
- `/dashboard` `/commands` `/chat` `/complaints` `/developer` `/channel` `/customize` `/dev` `/license`

الحالة غير المتاحة تُعرض بصدق. لا إحصاءات وهمية، ولا توكنات، ولا روابط موقّعة، ولا أرقام هواتف في الواجهة.
الروابط الداخلية تبقى صالحة تحت مسار اللوحة أو أي بادئة استضافة.

## الترخيص

MIT. النسبة إلى Al-Jin محفوظة في `LICENSE` وفي صفحة `/license`.

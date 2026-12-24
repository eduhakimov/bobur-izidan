# Bobur izidan: sxema

**G'oya:** o'quvchi Bobur o'rnida qaror qiladi, keyin Bobur aslida nima qilganini manbasi bilan ko'radi.

**Bitta sahna:** 5–8 daqiqa (mo'ljal, o'quvchida o'lchanmagan), 10 ta kadr.

```mermaid
flowchart LR
  A[Xarita va rasm] --> B[Siz tanlaysiz]
  B --> C[Taxmin: nima bo'lardi]
  C --> D[Bobur nima qilgan + varaq]
  D --> E[Tarixchi shubhasi]
  E --> F[Sinov]
  F --> G[Bahs savoli]
```

## 1. Kimga va qanday foyda

| Kim | Qanday ishlatadi | Nima oladi |
|---|---|---|
| Tarix darsi | Ekranda birga o'tiladi, tanlovga sinf ovoz beradi, oxirida bahs | Sabab-oqibat, manbaga savol berish |
| Ingliz tili darsi | Bitta voqea ikki darajada: A2 va B1. So'zni bossa, ma'nosi chiqadi | O'qish, 12 ta so'z, o'tgan zamonda hikoya |
| Mustaqil o'rganuvchi | Telefonda, joyi saqlanadi | Andijon tarixini rasm va xarita orqali |

## 2. Boblar va sahnalar

Varaqlar [MANBALAR.md](MANBALAR.md) da.

| No | Sahna | Tanlov | Yil | Holat |
|---|---|---|---|---|
| **Andijon** | | | | |
| 1 | Mirzo darvozasi oldida | Qal'aga, tog'ga yoki kutish | 1494 | **Tayyor** |
| 2 | Andijon qo'ldan ketdi | Samarqandda qolish, hammani olib qaytish yoki askarni bo'lish | 1498 | **Tayyor** |
| 3 | Andijonni qaytarish | Marg'ilonga borish, orqaga qaytish yoki avval elchi yuborish | 1499 | **Tayyor** |
| **Samarqand** | | | | |
| 4 | Yetti oylik qamal | Devor tagida qolish, yaqin qal'ada qishlash yoki uyga qaytish | 1497 | **Tayyor** |
| 5 | Och shahar podshohi | Talashga ruxsat, orqasidan odam yuborish yoki sabr so'rash | 1497–98 | **Tayyor** |
| 6 | Tungi narvonlar | Tunda hujum, bahorgacha kutish yoki xondan yordam | 1500 | **Tayyor** |
| 7 | Tomdagi podshoh | Sulh qilib chiqish, oxirigacha turish yoki yorib chiqish | 1501 | **Tayyor** |

Voqealar aralash yillarda, shuning uchun bosh sahifada yil bo'yicha yo'l chizig'i bor: 1, 4, 5, 2, 3, 6, 7.

## 3. Tanlov qanday ishlaydi

- Har sahnada bitta tanlov, 2–3 yo'l. Har birining foydasi ham, xavfi ham bor.
- "Noto'g'ri tanlov" yo'q, ball berilmaydi. Ball faqat sinovda.
- Tanlovdan keyin hikoya har doim haqiqiy tarixga qaytadi. Shu bilan sahnalar shoxlanib ketmaydi va tarix buzilmaydi.
- "Boshqa yo'lni sinash" tugmasi bor.

## 4. Fakt va o'yin qanday ajratiladi

| | Fakt | O'yin |
|---|---|---|
| Ko'rinishi | Qog'oz rangli varaqcha | Yashil uzuq chiziqli ramka |
| Yozuvi | "Boburnoma"da, varaq raqami, havola | "O'yin: bizning taxminimiz" |
| Qoida | Varaq raqamisiz fakt chiqmaydi | Taxmin manbaga zid bo'lmaydi |

Yana uch qoida:

- Qayta aytilgan gap iqtibos deb ko'rsatilmaydi, ostida izohi bor.
- Har sahnada "Tarixchi nimaga shubha qiladi" bo'limi bor.
- Sinovda "Manbada bormi yoki faqat o'yindami?" savoli bor.

## 5. Fayl va ma'lumot tuzilishi

```
index.html, uslub.css, sahna.js      umumiy dvijok
malumot/sahnalar.json                sahnalar ro'yxati va tayyorligi
malumot/xarita*.json                 shaharlar, daryolar, yo'llar
malumot/<sahna>.json                 bitta sahna = bitta fayl
rasm/, shrift/
```

Yangi sahna qo'shish: JSON fayl va rasm, keyin `sahnalar.json` da `"tayyor": true`. Havolasi: `?sahna=<id>`. Shahar ichidagi sxema ikkita: Andijonniki va Samarqandniki (`"shahar": "samarqand"`, yozuvlar kadrdagi `nishon` bilan tanlanadi).

| Maydon | Ma'nosi |
|---|---|
| `joylar` | Joy `id` lari |
| `lugat` | So'z, o'zbekchasi, inglizcha izohi |
| `kadrlar[].tur` | `matn`, `nuqtalar`, `tanlov`, `tarix`, `sinov`, `yakun` |
| `kadrlar[].matn` | `uz`, `a2`, `b1` |
| `kadrlar[].kamera` | Rasm yoki xaritaning ko'rinadigan qismi |
| `kadrlar[].manba` | Varaq raqami |

**"Tirik Andijon" bilan bog'lanish** (`tirik-andijon/malumot/obyektlar.json`, 24-dekabrda solishtirildi):

| `id` | U yerda bormi |
|---|---|
| `andijon-arki` | Bor, bir xil |
| `andijon-mirzo-darvozasi`, `andijon-namozgoh`, `andijon-chorbog`, `axsikent` | Yo'q, bizning taklif |

U yerda Bobur "o'n ikki yoshli" deyilgan, bu yerda "11 yosh". Ikkalasi bitta manbadan: Bobur "o'n ikkinchi yoshimda" deb yozgan, ya'ni 11 yosh to'lgan. Ikki saytda bir xil yozish kerak.

## 6. Bosqichlar

1. **Namuna** (tayyor): 1-sahna, sxema, manbalar.
2. **Andijon bobi** (tayyor): 2 va 3-sahna, bosh sahifa.
3. **Samarqand bobi** (tayyor): 4–7-sahnalar.
4. **Sinfda sinash:** bitta guruh, 1-sahna. Qayerda to'xtab qolishadi, nimani tushunmaydi.
5. **O'qituvchi varag'i:** har sahnaga bir betlik dars rejasi va javoblar.

## 7. Xavflar

| Xavf | Chorasi |
|---|---|
| Rasm huquqi | Har rasmga havola va litsenziya; shubhali bo'lsa, almashtiriladi |
| Faqat Beveridge tarjimasiga tayanish | Muhim jumlalar chig'atoycha matn bilan solishtiriladi, tarixchi ko'radi |
| O'yin tarixni buzib ko'rsatishi | 4-bo'limdagi qoidalar |
| Bobur o'zini oqlab yozgani | "Tarixchi shubhasi" bo'limi |
| Sekin internet | Birinchi ochilish 410–480 KB, chegara 600 KB. 50 KB/s tezlikda matn 3–5, rasm 10–12 soniyada chiqdi |
| Matn ko'payib ketishi | Bitta kadrda o'zbekcha 4–6 qisqa gap |

## 8. Qachon sahna "tayyor" deyiladi

- [ ] Har faktning varaq raqami bor va manbadan qayta o'qilgan
- [ ] Har rasmning havolasi va litsenziyasi MANBALAR.md da
- [ ] Uch matn bor: o'zbekcha, A2, B1
- [ ] Taxmin va fakt ko'rinishidan ajraladi
- [ ] 360, 390, 768, 1024, 1280, 1460 px da ko'rilgan, yozuv kesilmaydi
- [ ] Boshidan oxirigacha o'tilgan, uchala tanlov va sinov ishlaydi
- [ ] Haqiqiy telefonda ochilgan, ovoz eshitilgan
- [ ] Tarixchi va ingliz tili o'qituvchisi ko'rgan

**Yettala sahna bo'yicha:** oxirgi ikki band bajarilmagan, qolganlari bajarilgan.

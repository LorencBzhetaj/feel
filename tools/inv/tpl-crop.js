// Pret fotot nga JPEG-u i template-it (koordinata në pikselët e faqes së parë nga Read; k = shkalla). node tools/inv/tpl-crop.js <dosja e JPEG-ve>
const sharp = require('sharp'), path = require('path'), S = process.argv[2], OUT = path.resolve(__dirname, '../../burimi/img-tpl');
const H = 4628 / 945, C = 6498 / 1064;
const L = [   // burimi, k, emri, x, y, w, h (pa etiketat: ato janë brenda fotos, ndaj pritet mbi to)
  ['home-1', H, 'home-nature', 63, 415, 188, 92], ['home-1', H, 'home-water', 273, 411, 190, 101],
  ['home-1', H, 'place-theth', 57, 615, 131, 105], ['home-1', H, 'place-gjipe', 197, 615, 131, 105], ['home-1', H, 'place-vjosa', 337, 615, 131, 105], ['home-1', H, 'place-apollonia', 477, 615, 131, 105],
  ['home-1', H, 'place-narta', 617, 615, 131, 105], ['home-1', H, 'place-tirana', 757, 615, 131, 105], ['home-1', H, 'place-butrint', 57, 755, 131, 105], ['home-1', H, 'place-kruja', 197, 755, 131, 105], ['home-1', H, 'place-bunker', 337, 755, 131, 105],
  ['home-2', H, 'taste-lamb', 57, 358, 130, 116], ['home-2', H, 'taste-cheese', 197, 358, 130, 116], ['home-2', H, 'taste-sweet', 338, 358, 130, 116], ['home-2', H, 'taste-burek', 478, 358, 130, 116], ['home-2', H, 'taste-raki', 618, 358, 130, 116], ['home-2', H, 'taste-oil', 758, 358, 130, 116],
  ['home-2', H, 'home-coast', 275, 558, 612, 187],
  ['home-3', H, 'season-spring', 57, 145, 201, 97], ['home-3', H, 'season-summer', 267, 145, 201, 97], ['home-3', H, 'season-autumn', 477, 145, 201, 97], ['home-3', H, 'season-winter', 687, 145, 201, 97],
  ['home-3', H, 'home-creators', 506, 839, 381, 154],
  ['contact-1', C, 'contact-hero', 364, 67, 635, 174], ['contact-1', C, 'contact-lake', 589, 480, 410, 96],
];
(async () => { for (const [f, k, n, x, y, w, h] of L) { const o = { left: Math.round(x * k) + 4, top: Math.round(y * k) + 4, width: Math.round(w * k) - 8, height: Math.round(h * k) - 8 }; await sharp(`${S}/${f}.jpg`).extract(o).jpeg({ quality: 92 }).toFile(`${OUT}/${n}.jpg`); console.log(n, o.width + 'x' + o.height); } })();

// Makes the LenoTech logo files from logo-source.png (the emblem on a transparent background).
// Usage (inside the lenotech-frontend folder):
//   1) replace logo-source.png with the new logo, background removed
//   2) npm install sharp --no-save
//   3) node make-logo.mjs
import sharp from 'sharp';

const input = 'logo-source.png';
const out = 'public/assets';
const clear = { r: 0, g: 0, b: 0, alpha: 0 };

const emblem = (size) => sharp(input).resize(size, size, { fit: 'contain', background: clear }).png().toBuffer();

/** Emblem on a black tile, so the gold stays visible on light browser tabs and home screens. */
const tile = async (size, radius, fill) => {
    const bg = Buffer.from(`<svg width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${size * radius}" fill="#3b0f4a"/></svg>`);
    return sharp(bg).composite([{ input: await emblem(Math.round(size * fill)) }]).png();
};

await sharp(await emblem(144)).webp({ quality: 92 }).toFile(`${out}/logo.webp`);
// The large logo on the opening screen (index.html)
await sharp(await emblem(396)).webp({ quality: 88 }).toFile(`${out}/logo-intro.webp`);
await (await tile(192, 0.22, 0.84)).toFile(`${out}/icon-192.png`);
await (await tile(64, 0.2, 0.94)).toFile(`${out}/favicon-64.png`);
await (await tile(180, 0, 0.8)).toFile(`${out}/apple-touch-icon.png`);

console.log('Done. Created in public/assets: logo.webp, logo-intro.webp, icon-192.png, favicon-64.png, apple-touch-icon.png');

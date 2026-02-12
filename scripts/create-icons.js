import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';

const __dirname = dirname(fileURLToPath(import.meta.url));

const sizes = [72, 96, 128, 144, 152, 192, 384, 512];

console.log('🎨 Generating PWA icons from SVG...\n');

// Create icons directory
const iconsDir = join(__dirname, '../public/icons');
try {
  mkdirSync(iconsDir, { recursive: true });
} catch (err) {
  if (err.code !== 'EEXIST') throw err;
}

// Read SVG file
const svgPath = join(__dirname, '../public/icon.svg');
const svg = readFileSync(svgPath);

// Generate icons for each size
for (const size of sizes) {
  try {
    // Render SVG to PNG at the target size
    const resvg = new Resvg(svg, {
      fitTo: {
        mode: 'width',
        value: size,
      },
    });

    const pngData = resvg.render();
    const pngBuffer = pngData.asPng();

    // Ensure the image is exactly the right size
    const processedBuffer = await sharp(pngBuffer)
      .resize(size, size, {
        fit: 'contain',
        background: { r: 0, g: 0, b: 0, alpha: 0 }
      })
      .png()
      .toBuffer();

    // Write to file
    const outputPath = join(iconsDir, `icon-${size}x${size}.png`);
    writeFileSync(outputPath, processedBuffer);

    console.log(`✅ Generated icon-${size}x${size}.png`);
  } catch (error) {
    console.error(`❌ Failed to generate icon-${size}x${size}.png:`, error.message);
  }
}

// Also create favicon.ico from the 192x192 image
try {
  const resvg = new Resvg(svg, {
    fitTo: {
      mode: 'width',
      value: 32,
    },
  });

  const pngData = resvg.render();
  const pngBuffer = pngData.asPng();

  const processedBuffer = await sharp(pngBuffer)
    .resize(32, 32)
    .png()
    .toBuffer();

  const faviconPath = join(__dirname, '../public/favicon.png');
  writeFileSync(faviconPath, processedBuffer);

  console.log('✅ Generated favicon.png (32x32)');
} catch (error) {
  console.error('❌ Failed to generate favicon:', error.message);
}

console.log('\n✨ All PWA icons generated successfully!');
console.log('📱 Your app is now ready to be installed as a PWA.\n');

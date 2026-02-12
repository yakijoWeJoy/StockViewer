import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const sizes = [72, 96, 128, 144, 152, 192, 384, 512];

// Create icons directory
const iconsDir = path.join(__dirname, '../public/icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

console.log('🎨 PWA Icon Generator for StockViewer\n');
console.log('Since we cannot generate PNG files without additional tools,');
console.log('please use one of these methods:\n');

console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('METHOD 1: Online Generator (Recommended)');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('1. Go to: https://www.pwabuilder.com/imageGenerator');
console.log('2. Upload: public/icon.svg');
console.log('3. Download the generated icon package');
console.log('4. Extract all icons to: public/icons/\n');

console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('METHOD 2: Using ImageMagick (if installed)');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('Install ImageMagick: brew install imagemagick (on macOS)\n');
console.log('Then run these commands:\n');

sizes.forEach(size => {
  console.log(`convert public/icon.svg -resize ${size}x${size} public/icons/icon-${size}x${size}.png`);
});

console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('METHOD 3: Using Figma/Photoshop/Sketch');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('1. Open public/icon.svg in your design tool');
console.log('2. Export as PNG in the following sizes:');
sizes.forEach(size => {
  console.log(`   - ${size}x${size}px → icon-${size}x${size}.png`);
});
console.log('3. Save all files to: public/icons/\n');

console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('Required icon files:');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
sizes.forEach(size => {
  const filename = `icon-${size}x${size}.png`;
  const filepath = path.join(iconsDir, filename);
  const exists = fs.existsSync(filepath);
  const status = exists ? '✅' : '❌';
  console.log(`${status} ${filename}`);
});

console.log('\n✨ Once icons are generated, your PWA will be fully configured!\n');

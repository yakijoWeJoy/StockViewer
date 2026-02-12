# PWA Icons Directory

This directory contains the PWA icon files for StockViewer.

## Required Icons

The following PNG icons are needed for full PWA support:

- icon-72x72.png
- icon-96x96.png
- icon-128x128.png
- icon-144x144.png
- icon-152x152.png
- icon-192x192.png
- icon-384x384.png
- icon-512x512.png

## How to Generate Icons

### Method 1: Online Generator (Easiest)

1. Visit https://www.pwabuilder.com/imageGenerator
2. Upload `/public/icon.svg`
3. Download the generated icons
4. Extract all PNG files to this directory

### Method 2: ImageMagick (Command Line)

If you have ImageMagick installed:

```bash
cd ../..  # Go to project root
convert public/icon.svg -resize 72x72 public/icons/icon-72x72.png
convert public/icon.svg -resize 96x96 public/icons/icon-96x96.png
convert public/icon.svg -resize 128x128 public/icons/icon-128x128.png
convert public/icon.svg -resize 144x144 public/icons/icon-144x144.png
convert public/icon.svg -resize 152x152 public/icons/icon-152x152.png
convert public/icon.svg -resize 192x192 public/icons/icon-192x192.png
convert public/icon.svg -resize 384x384 public/icons/icon-384x384.png
convert public/icon.svg -resize 512x512 public/icons/icon-512x512.png
```

### Method 3: Design Tools

Open `/public/icon.svg` in Figma, Photoshop, or Sketch and export PNG files in the required sizes.

## Temporary Solution

For development, you can use placeholder icons or the SVG will be used as a fallback.
Modern browsers support SVG favicons and will gracefully handle missing PNG icons.

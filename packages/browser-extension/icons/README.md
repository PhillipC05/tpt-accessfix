# Icon Generation

The browser extension requires PNG icons in the following sizes:
- `icon16.png` (16x16)
- `icon48.png` (48x48)
- `icon128.png` (128x128)

## Converting SVG to PNG

### Using ImageMagick
```bash
convert icons/icon16.svg icons/icon16.png
convert icons/icon48.svg icons/icon48.png
convert icons/icon128.svg icons/icon128.png
```

### Using Inkscape
```bash
inkscape icons/icon16.svg --export-filename=icons/icon16.png -w 16 -h 16
inkscape icons/icon48.svg --export-filename=icons/icon48.png -w 48 -h 48
inkscape icons/icon128.svg --export-filename=icons/icon128.png -w 128 -h 128
```

### Using npm package (sharp)
```bash
npm install sharp-cli -g
sharp-cli -i icons/icon16.svg -o icons/icon16.png -w 16 -h 16
sharp-cli -i icons/icon48.svg -o icons/icon48.png -w 48 -h 48
sharp-cli -i icons/icon128.svg -o icons/icon128.png -w 128 -h 128
```

### Using online tools
- https://convertio.co/svg-png/
- https://cloudconvert.com/svg-to-png

## Icon Design

The icon features a checkmark symbol on a blue background, representing accessibility validation and compliance.

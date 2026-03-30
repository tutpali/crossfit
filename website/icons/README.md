# WOD Memory Lane - App Icons

## Required Icons for PWA

You need to create 3 app icon files for the PWA to work properly:

1. **icon-192.png** (192x192 pixels) - Android home screen icon
2. **icon-512.png** (512x512 pixels) - Android splash screen icon
3. **apple-touch-icon.png** (180x180 pixels) - iOS home screen icon

## Design Guidelines (Atari Retro Style)

### Colors
- **Background**: Dark blue-black (#0a0e27) - like old CRT monitor
- **Primary Text**: Electric green (#00ff00) - classic terminal green
- **Accent Colors**: Cyan (#00ffff), Magenta (#ff00ff), Yellow (#ffaa00)

### Style Elements
- Pixelated 8-bit font (blocky, monospace)
- Chunky pixelated border (3-4px solid green)
- No smooth gradients - keep it pixel art style
- Optional: Subtle horizontal scanlines for CRT effect

### Icon Concept

```
┌───────────────────────┐
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ │ <- Pixelated border (green)
│ ▓                   ▓ │
│ ▓   ████  ███  ██   ▓ │ <- "WOD" in blocky pixels
│ ▓   █  █  █  █ █ █  ▓ │
│ ▓   ████  ███  █  █ ▓ │
│ ▓                   ▓ │
│ ▓   MEMORY LANE     ▓ │ <- Subtitle
│ ▓                   ▓ │
│ ▓       ⏱          ▓ │ <- Pixel timer icon
│ ▓   [2015-2019]     ▓ │ <- Retro dates
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ │
└───────────────────────┘
```

## Quick Creation Tools

### Online Pixel Art Editors
- **Pixilart**: https://www.pixilart.com (free pixel art editor)
- **Piskel**: https://www.piskelapp.com (8-bit sprite editor)
- **Lospec**: https://lospec.com/palette-list (retro color palettes)
- **Photopea**: https://www.photopea.com (Photoshop alternative)

### PWA Icon Generator
- **PWA Builder**: https://www.pwabuilder.com/imageGenerator
  - Upload a base design
  - Automatically generates all required sizes

## Temporary Placeholder

For testing, you can use any square PNG images temporarily. The PWA will work with placeholder icons, but replace them with proper retro-styled icons for the final release.

### Simple Placeholder Creation
You can create a simple solid color square PNG with text overlay using any image editor, or use online tools like:
- **Placeholder.com**: https://placeholder.com/
- **DummyImage**: https://dummyimage.com/512x512/0a0e27/00ff00&text=WOD

## Installation

Once you create these 3 PNG files, simply place them in this `icons/` directory:
- `icon-192.png`
- `icon-512.png`
- `apple-touch-icon.png`

The PWA will automatically use them when users install the app to their home screen.

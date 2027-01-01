# ImageLab – Browser-Based Image Editor

**JIT ACM · 15 Days Dev Challenge 2026 · JavaScript**

## Project overview
ImageLab is a lightweight browser-based image editor. It works with local image files using JavaScript and the HTML5 Canvas API, so images do not need to be uploaded to an external service.

## Existing features
- Open PNG, JPEG and WebP images (up to 10 MiB).
- Adjust brightness with a slider.
- Apply grayscale or a warm sepia color effect.
- Reset all adjustments to the original image.
- Download the edited image as a PNG.
- Preserve source pixel dimensions and transparent alpha values during color adjustments.

Grayscale and Sepia are alternative color effects: enabling one turns the other off. Brightness is applied after the selected color effect. Every adjustment starts from the original pixels, so moving a slider back to zero does not accumulate changes.

## Technology stack
| Technology | Responsibility |
| --- | --- |
| HTML5 | Semantic controls and document structure |
| CSS3 | Responsive layout and local styling |
| Vanilla JavaScript | Image loading, pixel processing and interactions |
| File API and Canvas 2D | Decode local images, edit RGBA pixels and export PNG |

## How to run locally
1. Open the ImageLab directory.
2. Open [index.html](index.html) in a current browser, or use VS Code with Live Server.
3. Choose a local PNG, JPEG or WebP image and use the adjustment controls.
No packages or backend setup are required.

## User instructions
1. Select **Choose Image** and open a supported image.
2. Move the **Brightness** slider to lighten or darken the image.
3. Select **Grayscale** for neutral tones or **Sepia** for a warm, vintage look.
4. Select **Reset Image** to restore the original pixels and clear all adjustments.
5. Select **Download PNG** to save the edited result.

## Sepia calculation
For each pixel, the sepia effect calculates new red, green and blue values:
- Red = 0.393 × R + 0.769 × G + 0.189 × B
- Green = 0.349 × R + 0.686 × G + 0.168 × B
- Blue = 0.272 × R + 0.534 × G + 0.131 × B

The canvas pixel buffer clamps values to the valid 0–255 range. The alpha channel is not changed, so transparent pixels remain transparent. Brightness is then added to each color channel.

## Testing guidelines
| Scenario | Expected behavior |
| --- | --- |
| Open a transparent PNG and enable Sepia | Colors become warm and transparent areas remain transparent |
| Enable Grayscale after Sepia | Grayscale becomes active and Sepia turns off |
| Enable Sepia after Grayscale | Sepia becomes active and Grayscale turns off |
| Change brightness while Sepia is active | Sepia remains active and brightness changes |
| Select Reset Image | Original pixels return and both effects turn off |
| Download the edited image | A PNG is saved at the source pixel dimensions |

Also check the browser console and repeat the main interactions on a narrow viewport.

## Current limitations
One image is edited at a time. PNG export may omit original metadata. Large images require memory for multiple pixel buffers.

## Contribution guidelines
Keep image processing local, preserve alpha values and describe how a change was tested. See [CONTRIBUTING.md](CONTRIBUTING.md) for the project contribution workflow.
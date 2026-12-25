# EduDare 3D website

Open `index.html` in a modern browser. The eight static pages work locally with no build step, package installation or web server. Keep `assets/` and `blog/` alongside the two top-level HTML files.

## Publishing

The ZIP contains the site at its root. A static host can serve the extracted files directly. Publish the HTML files, `assets/`, `blog/`, `sitemap.xml` and `robots.txt`. The site's canonical URLs, social cards and structured data use the original domain `edudare.kryzo.space`. Update the absolute URLs throughout if the domain changes.

## How the site works

- **Motion.** Move the pointer over the opening illustration to tilt it. Click or tap the processor to separate its layers. The round button next to **Get in touch** pauses decorative motion. The demo controls work independently. Reduced motion starts paused, and the site remembers a manual pause where local storage is available.
- **Animation code.** `assets/processor.js` projects three rounded solids onto a canvas, with a spring response, moving reflections and orbiting lights. It stops rendering when the processor leaves the viewport or the tab is hidden. `assets/motion.js` handles the animation setting, scroll reveals and card tilt.
- **Demo.** Select **Try live demo** or open the Product section. Edit the queue, change the delay and target, then use the playback controls. Only the in-page simulation reads the sample comments. Reloading the page clears them. The demo never accesses a real EduTrack account.
- **Enquiries.** The plan buttons select the matching topic in the form. The form prepares a WhatsApp draft for the original number, +91 99969 47080. Visitors review the text and choose whether to send it in WhatsApp. No server collects submissions. To change the number, replace both `wa.me` URLs in `index.html`. The draft text is in `assets/site.js`.
- **Prices.** Starter is shown at a provisional ₹599 per month. Team pricing is custom. Update the plan cards, FAQ answers and JSON-LD together if the offer changes.
- **Blog.** `blog.html` contains the topic filters and six article links. The articles retain their original filenames. Swipe wide diagrams sideways on mobile.
- **Styling.** `assets/theme.css` controls typography and layout. `assets/depth.css` defines the soft shadows, recessed fields, raised buttons and motion. The bundled Geist font is licensed under the terms in `assets/Geist-LICENSE.txt`.

## Artwork

The red E mark is in `assets/mark.svg`. The main illustration renders in real time. The static fallback uses the previous artwork made with the built-in OpenAI image generation tool. Its two WebP sizes are `assets/processor-1536.webp` and `assets/processor-900.webp`. The social preview is `assets/og-image.jpg`.

<details>
<summary>Original illustration prompt</summary>

```text
Use case: stylized-concept. A high-end 3D product render to be used as the art on the right side of a luxury software landing page. Output JUST the illustration, landscape 3:2 frame, no UI, no captions, no words.
An iconic, physically detailed exploded view of a single small futuristic automation processor in a black void. Centered composition in this picture. Three thick floating perfectly aligned rounded-square plates, separated by narrow, clearly visible air gaps. Isometric three-quarter view from above, seeing the entire top face as a beautiful foreshortened diamond with soft corners and two visible front sides. Hero top slab: exquisite TRANSLUCENT CANDY RUBY RED GLASS, realistic sharp polished chamfer highlights, refracting deep scarlet light, rich ruby top face, glowing saturated red through the edges. Mounted on the center of the top face is a single large bright ivory-white raised *stylized letter E* emblem made from three parallel wide bold separated italic forward-slanted horizontal speed stripes (middle stripe slightly shorter, like a racing E, no upright stem), clean minimal geometric white logo with slight thickness, follows plane of top. Middle plate is smoked black optical glass with thin glowing red reflections and a luminous red core, bottom plate polished dark gunmetal and obsidian glass with red illuminated seams. Luxurious fine machined detail on sides. The distinct floating layers must be very clear. The plates float over a shadowy black reflective floor, a red caustic glow underneath.
From under the stack, understated hairline fiber-optic circuit traces with precise 45 degree bends and small pinpoint scarlet lights sweep outward into the dark on the ground plane in both directions, running off the sides. Very sparse dim red dust specks around. A stunning sharp hyperrealistic macro photo, ray-traced industrial design, refined, restrained, bold contrast. Solid pitch black background, subtle localized crimson light only around the object. Color palette is strictly pure black, silver, bright neutral white and red, no purple or pink, no orange. Object should occupy approximately 54% of image width and 71% of height, centered both horizontally and vertically, nothing cropped, with black breathing room above and dark negative space either side. Clean minimal silhouette, no other objects. Avoid game aesthetics, clutter, grids of icons, text, lettering other than the single racing E mark, frames, watermark.
```

</details>

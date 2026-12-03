# Image sources

`hero-atelier.jpg` and `hero-atelier.webp` are the hero still (1376x768). They were generated in Gemini (Nano Banana 2) from a text prompt plus two real photos of an atelier reception desk used only as a reference for the room, then the wall sign was set to "Gateling Atelier". They show no real person or brand other than ours.

Prompt used: see `atelier-campaign/gemini-site-image-prompts-FINAL.md` in the Jarvis project files ("Hero prompt").

Check Google's current terms for commercial use of Gemini-generated images, and note that Gemini adds an invisible SynthID watermark.

`edit-dress.jpg`, `edit-embroidery.jpg` and `edit-gown.jpg` are crops (no faces) of dress photos from the first client's public storefront. `story-desk.jpg` is a crop of a real photo of that client's reception desk, with the wall sign, the browser address bar and a side monitor cropped or blurred out. Real photos of the first client's shop; confirm they are fine with them being used, and keep names and signs out of them.

`phone-*.jpg`, `reservations.jpg` and `dresses.jpg` are real product screenshots.

## Motion

The slight movement on scroll is pure CSS, in `gg.css` (`.gg-hero-media img`): a named `view-timeline` on the hero (`--gg-hero`) with `animation-range: exit`, behind `@supports (animation-timeline: view())` and `prefers-reduced-motion: no-preference`. Browsers without scroll-driven animations, and users who prefer reduced motion, get the still image.

# News Gallery Grid Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make news galleries a responsive 4:3 grid with per-photo focal adjustment and a full-image viewer with captions.

**Architecture:** The admin stores a constrained focal-point class on each gallery image. The API sanitizer preserves only the approved focal classes. The site uses the same class and 4:3 crop, and its sanitized HTML renderer opens a keyboard-accessible viewer containing the original image and caption.

**Tech Stack:** React, TipTap, TypeScript, CSS, Go, bluemonday, DOMPurify.

---

## Files and responsibilities

- `ADMIN SENAC/src/components/forms/richTextExtensions.ts`: parse/render the image focal point as a finite class set.
- `ADMIN SENAC/src/components/forms/RichTextEditor.tsx`: expose a 3×3 focal selector for an image selected inside a gallery.
- `ADMIN SENAC/src/styles/utilities.css`: preview the 4:3 crop and focal point in the editor.
- `API SENAC/internal/sanitize/sanitize.go`: preserve only approved focal-point classes on images.
- `SITE SENAC/src/components/articlePage.css`: render the responsive 4:3 crop and viewer.
- `SITE SENAC/src/components/Html.jsx`: identify gallery image clicks and provide original source, position, and caption to the viewer.
- `SITE SENAC/src/components/GalleryLightbox.jsx`: accessible full-image viewer and gallery navigation.

## Task 1: Persist a constrained focal point

**Files:**
- Modify `ADMIN SENAC/src/components/forms/richTextExtensions.ts`.
- Modify `ADMIN SENAC/src/utils/sanitize.ts`.
- Modify `API SENAC/internal/sanitize/sanitize.go`.

- [x] Add a `GalleryFocus` union with `center`, `top-left`, `top`, `top-right`, `left`, `right`, `bottom-left`, `bottom`, and `bottom-right`.
- [x] Extend the image node so parse/render maps those values to `gallery-focus-*` classes, including images wrapped in `figure`; default to `center`.
- [x] Configure bluemonday to accept the exact finite `gallery-focus-*` class set on `img`. Keep the existing class whitelist on other elements unchanged.
- [x] Apply the same finite class validation in the admin DOMPurify hook so draft preview retains focus classes.

## Task 2: Add focus control and normalize the grid

**Files:**
- Modify `ADMIN SENAC/src/components/forms/RichTextEditor.tsx`.
- Modify `ADMIN SENAC/src/styles/utilities.css`.
- Modify `SITE SENAC/src/components/articlePage.css`.

- [x] Add a 3×3 button group that appears only when an image inside a gallery is selected; clicking a cell calls TipTap `updateAttributes('image', { focus })` and a center action resets it.
- [x] Label the nine controls with accessible names such as “Foco superior esquerdo” and show the current value as selected.
- [x] In grid mode, use `aspect-ratio: 4 / 3`, `object-fit: cover`, and object positions for the nine focus classes in both admin and site CSS.
- [x] Keep 2/3/4 column selection. At widths up to 900px cap at 2 columns; up to 560px use 1 column. Preserve Mosaic styles and original ratios.

## Task 3: Open the original photo from a gallery tile

**Files:**
- Modify `SITE SENAC/src/components/Html.jsx`.
- Create `SITE SENAC/src/components/GalleryLightbox.jsx`.
- Modify `SITE SENAC/src/components/articlePage.css`.

- [x] Delegate clicks from `.gallery.gallery-grid img` in the rendered sanitized HTML and ignore clicks outside grid galleries.
- [x] Pass the gallery's full-resolution image URLs, alt text, figure captions, and active index to the viewer.
- [x] Render the original image with `object-fit: contain`, its caption or alt text, previous/next buttons, a photo count, and a close button.
- [x] Support Escape to close and left/right arrows to navigate; trap focus while open, restore focus to the clicked thumbnail on close, and prevent background scrolling.
- [x] Keep image failure handling intact and do not change standalone article images.

## Task 4: Verify production builds

**Files:** no additional files.

- [x] Build `ADMIN SENAC` with its configured production command and confirm no TypeScript or bundler errors.
- [x] Build `API SENAC` with its configured production command and confirm no Go compile errors.
- [x] Build `SITE SENAC` with `npm run build` and confirm the gallery and viewer bundles compile.
- [x] Inspect the three diffs; no files were staged and unrelated dirty changes remain untouched.

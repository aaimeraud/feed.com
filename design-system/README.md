# Glass UI

The design system of RRSS, ready to copy into another project: Apple-style colours and type, "liquid glass" materials, motion, and React components.

## Requirements

- React 18 or 19
- [Tailwind CSS v4](https://tailwindcss.com/docs/installation)
- [lucide-react](https://lucide.dev/guide/packages/lucide-react) for icons
- [Base UI](https://base-ui.com/react/overview/quick-start) for the behaviour of `Dialog`, `ConfirmDialog`, `Sheet`, `Toaster` and `TextField` (focus, scroll lock, labels)
- [cva](https://cva.style/docs) for the variants of `Button` and `IconButton`

```sh
bun add lucide-react @base-ui/react class-variance-authority
```

It works with Next.js, Vite or any React setup. Components that use state or events start with `"use client"`, so they also work in Next.js server components.

## Install

1. Copy the `design-system/` folder to your project, for example at its root.
2. In your main stylesheet (`app/globals.css` in Next.js), import it after Tailwind:

   ```css
   @import "tailwindcss";
   @import "../design-system/styles.css";
   @source "../design-system";
   ```

   Paths are relative to the stylesheet. `@source` tells Tailwind to read the components' class names; without it, their styles are missing.
3. Optional: in your root client component, call `useInputModality()` once. It turns off motion for actions made with the keyboard.
4. Optional: open `showcase.tsx` in a page to see every component:

   ```tsx
   // app/design-system/page.tsx
   import { Showcase } from "../../design-system/showcase";
   export default function Page() {
     return <Showcase />;
   }
   ```

## Use

```tsx
import Link from "next/link";
import { Star } from "lucide-react";
import { Button, IconButton, buttonClasses } from "../design-system";

<Button onClick={save}>Save</Button>
<Button variant="glass" size="lg">Continue</Button>
<IconButton icon={Star} label="Star" />
<Link href="/signup" className={buttonClasses({ variant: "primary", size: "lg" })}>Get Started</Link>
```

| Component | What it is |
| --- | --- |
| `Button`, `buttonClasses` | Pill button: `primary` (blue glass), `glass`, `plain`, `destructive`, `plain-destructive`; sizes `md`, `lg` (full width) |
| `IconButton`, `IconButtonGroup` | Round icon button (`glass`, `dark` for pictures, `plain` inside a group) |
| `Chips` | Row of filter pills |
| `TabBar` | Floating glass tab bar: bottom on phones, top from 768px, sliding selection |
| `MediaCard`, `CardGrid` | 4:5 picture card with unread dot and actions, and its responsive grid |
| `Avatar`, `Monogram` | Round picture, or the first letter centred, with an optional corner icon |
| `LargeTitle`, `StickyHeading` | Screen title and section headings that stay on top while scrolling |
| `GroupedList`, `ListRow` | iOS settings-style list |
| `FieldGroup`, `TextField`, `SelectField`, `FieldError` | iOS-style form fields and error message |
| `BackButton` | Glass "‹ Back" pill, also used by `Sheet` |
| `Sheet` | Full-screen sheet with a Back button (reader, detail view) |
| `Dialog` | Centred glass dialog |
| `ConfirmDialog` | Asks before something that can't be undone |
| `Toaster`, `toast` | Short messages at the bottom: `toast.show("Saved")`, `toast.error("Couldn't save")` |
| `GlassPanel` | Large glass panel for landing or sign-in screens |
| `EmptyState` | Icon, title and sentence for an empty list |
| `CountBadge`, `Kbd`, `Dot` | Red counter, keyboard key, unread dot |

## Tokens

Use these as Tailwind classes (`text-label`, `bg-card`, `divide-separator`…). Each colour has a light and a dark value.

| Name | Light | Dark | Use |
| --- | --- | --- | --- |
| `canvas` | `#f2f2f7` | `#000000` | Page background |
| `card` | `#ffffff` | `#1c1c1e` | Cards, lists |
| `fill` | grey 12% | grey 24% | Placeholders, keys |
| `label` | `#000000` | `#ffffff` | Main text |
| `secondary` | grey 60% | grey 60% | Secondary text |
| `tertiary` | grey 30% | grey 30% | Placeholders |
| `separator` | grey 15% | grey 45% | Lines between rows |
| `tint` | `#007aff` | `#0a84ff` | Links, selection, actions |
| `destructive` | `#ff3b30` | `#ff453a` | Delete, errors |
| `highlight`, `selected` | black 5–6% | white 10–15% | Pressed row, selected pill |

Type scale: `text-large-title` (34px), `text-title` (20px), `text-body` (17px), `text-subhead` (15px), `text-footnote` (13px), `text-caption` (12px), `text-tab` (10px).

Motion curves: `ease-out` (enter and exit), `ease-in-out` (moving on screen), `ease-drawer` (sheets). They replace Tailwind's default `ease-out` and `ease-in-out`.

To change a colour, edit the `--ds-*` variables at the top of `styles.css`. The blue of `.glass-tint` is written in its gradient: change it there too.

## Materials and motion classes

- `.glass`, `.glass-dark`, `.glass-tint`: clear, smoked and blue glass.
- `.scroll-edge`: soft blur under a sticky header.
- `.press`, `.press-card`: shrink a little on press.
- `.enter-rise` (with `style={{ "--i": index }}` for a stagger), `.enter-push`, `.enter-pop`, `.materialize`, `.enter-fade-slow`: entrances.
- `.pop`: small bounce when something becomes active. Add it after a click, not on first render.

They follow a few rules:

- Only `transform` and `opacity` move, so animations stay smooth.
- Interface motion stays under 300ms, and exits are faster than entrances.
- Nothing moves after a keyboard action (needs `useInputModality`).
- With "Reduce motion" on, fades stay and movement goes. With "Reduce transparency" on, glass becomes solid. With "Increase contrast" on, it also gets a visible border.

## Dark mode

It follows the system. To force it, set `data-theme="dark"` or `data-theme="light"` on `<html>`.

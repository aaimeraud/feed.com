"use client";

/*
 * Live gallery of every component. Render <Showcase /> on any page to see and test them,
 * e.g. app/design-system/page.tsx: export default function Page() { return <Showcase />; }
 */
import { Check, ChevronDown, ChevronUp, Clapperboard, Inbox, Library, Music2, Play, Plus, Settings, Star, Sun } from "lucide-react";
import { useState } from "react";
import {
  Avatar,
  Button,
  CardGrid,
  Chips,
  CountBadge,
  Dialog,
  EmptyState,
  FieldError,
  FieldGroup,
  GlassPanel,
  GroupedList,
  IconButton,
  IconButtonGroup,
  Kbd,
  LargeTitle,
  ListRow,
  MediaCard,
  Sheet,
  StickyHeading,
  TabBar,
  TextField,
  useInputModality,
} from "./index";

// Placeholder pictures: inline SVG gradients, so the showcase needs no network.
const picture = (from: string, to: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="400" height="500" fill="url(#g)"/></svg>`,
  )}`;

const CARDS = [
  { id: "1", title: "Urban Rashomon, 2013", eyebrow: "Letterboxd", meta: "2 hours ago", image: picture("#1c1c1e", "#636366") },
  { id: "2", title: "Night drive", eyebrow: "SoundCloud", meta: "Yesterday · 3:42", image: picture("#ff9500", "#ff2d55") },
  { id: "3", title: "A card without a picture shows its title in the frame", eyebrow: "Blog", meta: "Monday" },
  { id: "4", title: "Blue hour", eyebrow: "Letterboxd", meta: "Sunday", image: picture("#5ac8fa", "#007aff") },
];

type Tab = "today" | "unread" | "starred" | "library";

export function Showcase() {
  useInputModality();
  const [tab, setTab] = useState<Tab>("today");
  const [folder, setFolder] = useState("all");
  const [unread, setUnread] = useState<Record<string, boolean>>({ "1": true, "2": true, "3": false, "4": true });
  // on: starred or not · clicks: how many times it was clicked (remounts the icon so the pop replays).
  const [stars, setStars] = useState<Record<string, { on: boolean; clicks: number }>>({});
  const [sheet, setSheet] = useState<string | null>(null);
  const [dialog, setDialog] = useState(false);
  const [error, setError] = useState("");
  const open = CARDS.find((c) => c.id === sheet);

  const toggleStar = (id: string) =>
    setStars((s) => {
      const star = s[id] ?? { on: false, clicks: 0 };
      return { ...s, [id]: { on: !star.on, clicks: star.clicks + 1 } };
    });

  return (
    <div className="min-h-dvh bg-canvas font-sans text-label">
      <div className="mx-auto max-w-5xl px-4 pb-40 sm:px-6 md:pt-16">
        <LargeTitle eyebrow="Design system" title="Glass UI" trailing={<IconButton icon={Settings} label="Settings" onClick={() => setDialog(true)} />} />

        <StickyHeading>Buttons</StickyHeading>
        <div className="flex flex-wrap items-center gap-3 py-4">
          <Button>Primary</Button>
          <Button variant="glass">Glass</Button>
          <Button variant="plain">Plain</Button>
          <Button variant="destructive">Delete</Button>
          <Button disabled>Disabled</Button>
          <Button>
            <Play className="size-4" fill="currentColor" /> Play
          </Button>
        </div>
        <div className="max-w-sm py-2">
          <Button size="lg">Full width</Button>
        </div>
        <div className="flex flex-wrap items-center gap-3 py-4">
          <IconButton icon={Plus} label="Add" />
          <IconButton icon={Star} label="Star" active filled />
          <IconButtonGroup>
            <IconButton variant="plain" icon={ChevronUp} label="Previous" />
            <IconButton variant="plain" icon={ChevronDown} label="Next" />
          </IconButtonGroup>
          <span className="rounded-2xl p-3" style={{ backgroundImage: `url("${picture("#34c759", "#007aff")}")` }}>
            <IconButton variant="dark" size="sm" icon={Play} label="Play" />
          </span>
        </div>

        <StickyHeading>Chips and badges</StickyHeading>
        <div className="flex flex-wrap items-center gap-4 py-4">
          <Chips
            label="Folders"
            value={folder}
            onChange={setFolder}
            items={[
              { id: "all", label: "All" },
              { id: "films", label: "Films" },
              { id: "music", label: "Music" },
            ]}
          />
          <CountBadge count={7} />
          <CountBadge count={240} />
          <span className="flex gap-1">
            <Kbd>j</Kbd>
            <Kbd>k</Kbd>
          </span>
        </div>

        <StickyHeading>Avatars</StickyHeading>
        <div className="flex flex-wrap items-end gap-4 py-4">
          <Avatar name="keith" size="size-6" />
          <Avatar name="@sharkeyflor" size="size-10" />
          <Avatar name="Letterboxd" badge={<Clapperboard strokeWidth={2.25} />} />
          <Avatar name="Night drive" src={picture("#ff9500", "#ff2d55")} badge={<Music2 strokeWidth={2.25} />} />
          <Avatar name="Big" size="size-24" />
        </div>

        <StickyHeading>Cards</StickyHeading>
        <div className="py-4">
          <CardGrid>
            {CARDS.map((card, index) => {
              const star = stars[card.id] ?? { on: false, clicks: 0 };
              return (
                <MediaCard
                  key={card.id}
                  index={index}
                  {...card}
                  unread={unread[card.id]}
                  onClick={() => {
                    setUnread((u) => ({ ...u, [card.id]: false }));
                    setSheet(card.id);
                  }}
                  actions={
                    <IconButton
                      variant="dark"
                      size="sm"
                      icon={Star}
                      label={star.on ? "Remove star" : "Star"}
                      filled={star.on}
                      pop={star.on ? star.clicks : 0}
                      onClick={() => toggleStar(card.id)}
                    />
                  }
                />
              );
            })}
          </CardGrid>
        </div>

        <StickyHeading>Lists and forms</StickyHeading>
        <div className="grid gap-x-8 md:grid-cols-2">
          <div>
            <GroupedList header="Feeds" footer="Rows are buttons when they have an action.">
              <ListRow leading={<Avatar name="Letterboxd" size="size-10" />} title="Letterboxd" subtitle="12 unread" trailing={<CountBadge count={12} />} onClick={() => {}} />
              <ListRow leading={<Avatar name="keith" size="size-10" />} title="keith" subtitle="SoundCloud" onClick={() => {}} />
              <ListRow title="Add a feed" tint onClick={() => {}} leading={<Plus className="size-5 text-tint" />} />
              <ListRow title="Sign out" destructive onClick={() => {}} />
            </GroupedList>
          </div>
          <form
            className="flex flex-col gap-4 pt-6"
            onSubmit={(e) => {
              e.preventDefault();
              setError("This is how an error looks.");
            }}>
            <FieldGroup>
              <TextField label="Email" type="email" autoComplete="off" />
              <TextField label="Password" type="password" autoComplete="off" />
            </FieldGroup>
            <FieldError>{error}</FieldError>
            <Button type="submit" size="lg">
              Log In
            </Button>
          </form>
        </div>

        <StickyHeading>Panels and empty states</StickyHeading>
        <div className="grid items-center gap-6 py-6 md:grid-cols-2">
          <div className="grid place-items-center rounded-[40px] p-6" style={{ backgroundImage: `url("${picture("#5856d6", "#ff2d55")}")` }}>
            <GlassPanel className="text-center">
              <Sun className="mx-auto size-8 text-label" />
              <p className="mt-3 text-title font-semibold">Glass panel</p>
              <p className="mt-1 text-subhead text-secondary">Blurs and tints what is behind it.</p>
            </GlassPanel>
          </div>
          <EmptyState icon={Inbox} title="All caught up" text="New items from your feeds will show up here." action={<Button variant="glass">Refresh</Button>} />
        </div>
      </div>

      <TabBar
        value={tab}
        onChange={setTab}
        items={[
          { id: "today", label: "Today", icon: Sun },
          { id: "unread", label: "Unread", icon: Inbox, badge: 120 },
          { id: "starred", label: "Starred", icon: Star },
          { id: "library", label: "Library", icon: Library },
        ]}
      />

      <Sheet
        open={!!open}
        onClose={() => setSheet(null)}
        label={open?.title ?? ""}
        actions={
          <IconButtonGroup>
            <IconButton variant="plain" icon={Check} label="Mark unread" active onClick={() => open && setUnread((u) => ({ ...u, [open.id]: true }))} />
          </IconButtonGroup>
        }>
        <p className="text-subhead text-secondary">{open?.eyebrow}</p>
        <h1 className="mt-2 text-large-title font-bold">{open?.title}</h1>
        <p className="mt-4 text-body leading-relaxed">Sheets enter in 300ms and leave in 200ms on Back. Escape closes them at once.</p>
      </Sheet>

      <Dialog open={dialog} onClose={() => setDialog(false)} title="Keyboard Shortcuts">
        <dl className="divide-y divide-separator text-subhead">
          {[
            ["j / k", "Next / previous"],
            ["o", "Open"],
            ["Esc", "Close"],
          ].map(([keys, label]) => (
            <div key={keys} className="flex items-center justify-between gap-4 py-2">
              <dd>{label}</dd>
              <dt className="flex gap-1">
                {keys.split(" / ").map((k) => (
                  <Kbd key={k}>{k}</Kbd>
                ))}
              </dt>
            </div>
          ))}
        </dl>
      </Dialog>
    </div>
  );
}

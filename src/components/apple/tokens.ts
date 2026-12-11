// iOS system palette as Tailwind classes (light / dark). Shared by every screen so the app stays consistent.
// Reference: https://developer.apple.com/design/human-interface-guidelines/color
export const c = {
  bg: "bg-[#f2f2f7] dark:bg-black",
  card: "bg-white dark:bg-[#1c1c1e]",
  fill: "bg-[#767680]/12 dark:bg-[#767680]/24",
  label: "text-black dark:text-white",
  secondary: "text-[#3c3c43]/60 dark:text-[#ebebf5]/60",
  tint: "text-[#007aff] dark:text-[#0a84ff]",
  tintBg: "bg-[#007aff] dark:bg-[#0a84ff]",
  divide: "divide-[#3c3c43]/15 dark:divide-[#545458]/45",
  ring: "ring-[#f2f2f7] dark:ring-black",
};

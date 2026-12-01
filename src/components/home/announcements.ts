export interface Announcement {
  id: string;
  badge?: string;
  title: string;
  body: string;
  deadline: string; // YYYY-MM-DD
  cta?: { label: string; href: string };
}

export const ANNOUNCEMENTS: Announcement[] = [
  {
    id: "appearing-list-launch",
    badge: "New",
    title: "Your appearing list is now in Anviksha",
    body: "Sign in and open the Appearing List tab to see every paper you are appearing in this semester, pulled live from the university exam portal along with the fee details.",
    deadline: "2027-01-04",
    cta: { label: "Open appearing list", href: "/rc" },
  },
  {
    id: "theme-toggle-launch",
    badge: "New",
    title: "Light & Dark Themes are now available",
    body: "Anviksha now supports both Light and Dark themes. Easily switch anytime using the theme button in the navigation bar for a comfortable view day or night.",
    deadline: "2027-01-04",
  },
  {
    id: "live-circulars-feed",
    badge: "Live Feed",
    title: "Real-Time Examination Circulars & Date-Sheets",
    body: "Stay updated with official GGSIPU notices, revised date-sheets, certified copy inspection schedules, and result declarations pulled directly from ipu.ac.in.",
    deadline: "2027-01-04",
    cta: { label: "Browse notices", href: "/notices" },
  },
];

// Formats a Date as YYYY-MM-DD in IST (Asia/Kolkata).
export function getISTDate(date: Date = new Date()): string {
  return date.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

export function isAnnouncementActive(announcement: Announcement, now: Date = new Date()): boolean {
  return getISTDate(now) <= announcement.deadline;
}

export function getActiveAnnouncements(list: Announcement[] = ANNOUNCEMENTS, now: Date = new Date()): Announcement[] {
  return list.filter((announcement) => isAnnouncementActive(announcement, now));
}

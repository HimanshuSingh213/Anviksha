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
    id: "internal-marks-viewer",
    badge: "New",
    title: "Check your Internal Assessment & NUES Marks",
    body: "View subject-wise internal marks right after signing in whenever the Internal Marks option is active on the GGSIPU portal.",
    deadline: "2027-01-10",
    cta: { label: "View internal marks", href: "/im" },
  },
  {
    id: "semester-simulator-launch",
    badge: "New",
    title: "Plan your target with the Semester & CGPA Simulator",
    body: "Simulate your Ordinance 11 CGPA across semesters or leave upcoming semesters blank to calculate the exact SGPA you need to hit your target.",
    deadline: "2027-01-04",
    cta: { label: "Open simulator", href: "/simulator" },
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

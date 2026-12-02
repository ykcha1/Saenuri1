type P = { className?: string };
const base = "h-6 w-6";
const svg = (path: React.ReactNode) =>
  function Icon({ className }: P) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}
        strokeLinecap="round" strokeLinejoin="round" className={className ?? base} aria-hidden>
        {path}
      </svg>
    );
  };

export const HomeIcon = svg(<><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h14V9.5" /><path d="M10 21v-6h4v6" /></>);
export const PrayIcon = svg(<><path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10Z" /></>);
export const CalendarIcon = svg(<><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>);
export const MenuIcon = svg(<><circle cx="12" cy="8" r="3.5" /><path d="M5 20c1-3.5 3.8-5.5 7-5.5s6 2 7 5.5" /></>);
export const PlusIcon = svg(<path d="M12 5v14M5 12h14" />);
export const BackIcon = svg(<path d="m15 5-7 7 7 7" />);
export const ChevronLeft = svg(<path d="m15 6-6 6 6 6" />);
export const ChevronRight = svg(<path d="m9 6 6 6-6 6" />);
export const PinIcon = svg(<><path d="M12 21s-6-5.3-6-11a6 6 0 0 1 12 0c0 5.7-6 11-6 11Z" /><circle cx="12" cy="10" r="2" /></>);
export const ClockIcon = svg(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>);
export const ChatIcon = svg(<path d="M4 5h16v11H9l-5 4V5Z" />);
export const LockIcon = svg(<><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>);
export const UsersIcon = svg(<><circle cx="9" cy="8" r="3" /><path d="M3 20c.8-3 3.2-5 6-5s5.2 2 6 5" /><path d="M16 5.5a3 3 0 0 1 0 5.5M18 15c1.6.6 2.7 2.4 3 5" /></>);

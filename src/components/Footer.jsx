const FOOTER_COLUMNS = [
  ['Audio Description', 'Investor Relations', 'Privacy', 'Contact Us'],
  ['Help Center', 'Jobs', 'Legal Notices', 'Ad Choices'],
  ['Gift Cards', 'Netflix Shop', 'Terms of Use', 'Do Not Sell Info'],
  ['Media Center', 'Ways to Watch', 'Corporate Information', 'Cookie Preferences'],
];

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-neutral-800/80 bg-netflix-black text-neutral-400">
      <div className="max-w-5xl mx-auto px-6 sm:px-10 py-12 space-y-8">
        <p className="text-sm">
          Questions? Call{' '}
          <a
            href="#contact"
            className="hover:underline text-neutral-300 focus:outline-none focus-visible:ring-1 focus-visible:ring-white rounded-sm"
          >
            000-800-919-1694
          </a>
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs sm:text-sm">
          {FOOTER_COLUMNS.map((column, colIdx) => (
            <ul key={colIdx} className="space-y-3">
              {column.map((label) => (
                <li key={label}>
                  <a
                    href={`#${label.toLowerCase().replace(/\s+/g, '-')}`}
                    className="hover:underline hover:text-neutral-200 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-white rounded-sm"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <span className="inline-block px-3 py-1.5 text-xs border border-neutral-600 text-neutral-400 tracking-wide">
            Service Code
          </span>

          <p className="text-xs text-neutral-500">
            Built with React + Tailwind CSS &middot; Backend-ready REST API architecture
          </p>
        </div>

        <p className="text-xs text-neutral-500">
          &copy; {new Date().getFullYear()} StreamFlix Demo &middot; Educational showcase
        </p>
      </div>
    </footer>
  );
}

// Small inline SVG icon set (stroke icons, 16px grid). No icon library needed.
function Icon({ size = 16, children, ...rest }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  );
}

export const PlusIcon = (p) => (
  <Icon {...p}>
    <path d="M8 3v10M3 8h10" />
  </Icon>
);

export const SearchIcon = (p) => (
  <Icon {...p}>
    <circle cx="7" cy="7" r="4.25" />
    <path d="m10.25 10.25 3 3" />
  </Icon>
);

export const CloseIcon = (p) => (
  <Icon {...p}>
    <path d="m4 4 8 8M12 4l-8 8" />
  </Icon>
);

export const MenuIcon = (p) => (
  <Icon {...p}>
    <path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" />
  </Icon>
);

export const MoonIcon = (p) => (
  <Icon {...p}>
    <path d="M13 9.5A5.5 5.5 0 0 1 6.5 3a5.5 5.5 0 1 0 6.5 6.5Z" />
  </Icon>
);

export const SunIcon = (p) => (
  <Icon {...p}>
    <circle cx="8" cy="8" r="2.75" />
    <path d="M8 1.75v1.5M8 12.75v1.5M1.75 8h1.5M12.75 8h1.5M3.6 3.6l1.06 1.06M11.34 11.34l1.06 1.06M3.6 12.4l1.06-1.06M11.34 4.66l1.06-1.06" />
  </Icon>
);

export const RefreshIcon = (p) => (
  <Icon {...p}>
    <path d="M13.25 8a5.25 5.25 0 1 1-1.54-3.71" />
    <path d="M13.25 2.75v2.5h-2.5" />
  </Icon>
);

export const EditIcon = (p) => (
  <Icon {...p}>
    <path d="M10.5 2.75 13.25 5.5 5.5 13.25H2.75V10.5Z" />
  </Icon>
);

export const TrashIcon = (p) => (
  <Icon {...p}>
    <path d="M2.75 4.25h10.5M6.25 4.25V2.75h3.5v1.5M4.25 4.25l.6 9h6.3l.6-9" />
  </Icon>
);

export const CommentIcon = (p) => (
  <Icon {...p}>
    <path d="M2.75 3.75h10.5v7h-6l-3 2.5v-2.5h-1.5Z" />
  </Icon>
);

export const LayersIcon = (p) => (
  <Icon {...p}>
    <path d="m8 2.25 5.75 3L8 8.25l-5.75-3Z" />
    <path d="m2.25 8.25 5.75 3 5.75-3" />
    <path d="m2.25 11 5.75 3 5.75-3" />
  </Icon>
);

// Brand mark: a bug silhouette reduced to geometry
export const BrandMark = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <rect width="24" height="24" rx="6" fill="var(--action)" />
    <ellipse cx="12" cy="13.5" rx="4.5" ry="5.5" fill="none" stroke="var(--action-ink)" strokeWidth="1.8" />
    <path d="M12 8v11M9.5 6.5 8 5M14.5 6.5 16 5M7.5 12H5.5M18.5 12h-2M7.8 16.5l-1.8 1M16.2 16.5l1.8 1" stroke="var(--action-ink)" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

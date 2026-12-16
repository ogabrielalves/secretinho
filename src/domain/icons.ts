export const GLYPHS = {
  all: ["M4 4h7v7H4z", "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7zM6.500 7.500h2M15.500 7.500h2M6.500 16.500h2M15.500 16.500h2"],
  favorite: ["M8 4h8v10l-4-3l-4 3z", "M6 3h12v18l-6-4.500L6 21z"],
  login: ["M4 6h16v4H4z", "M5 5h14l2 2v10l-2 2H5l-2-2V7zM3 10h18M7 14.500h5M16 14.500h1"],
  server: ["M4 4h16v6H4z", "M4 4h16v6H4zM4 14h16v6H4zM7 7h.01M10 7h.01M7 17h.01M10 17h.01M12 10v4"],
  note: ["M14 3l5 5h-5z", "M5 3h9l5 5v13H5zM14 3v5h5M8 12h8M8 16h5"],
  shield: ["M12 10a2.500 2.500 0 0 1 1 4.800V17h-2v-2.200a2.500 2.500 0 0 1 1-4.800z", "M12 3l8 3v6c0 5-4 8-8 9c-4-1-8-4-8-9V6zM12 10a2.500 2.500 0 0 1 1 4.800V17h-2v-2.200a2.500 2.500 0 0 1 1-4.800z"],
  gear: ["M12 9a3 3 0 1 0 .01 0z", "M10 3h4l.6 2.6l2.3 1.3l2.6-.8l2 3.500l-2 1.800v2.200l2 1.800l-2 3.500l-2.600-.8l-2.300 1.300L14 21h-4l-.6-2.600l-2.300-1.300l-2.600.8l-2-3.500l2-1.800v-2.200l-2-1.800l2-3.500l2.600.8l2.300-1.300zM12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6z"],
  dice: ["M7 7h2.500v2.500H7zM14.500 7H17v2.500h-2.500zM10.750 10.750h2.500v2.500h-2.500zM7 14.500h2.500V17H7zM14.500 14.500H17V17h-2.500z", "M6 3h12l3 3v12l-3 3H6l-3-3V6zM8.250 8.250h.01M15.750 8.250h.01M12 12h.01M8.250 15.750h.01M15.750 15.750h.01"],
  home: ["M10 14h4v7h-4z", "M3 11l9-8l9 8M5 9.500V21h14V9.500M10 21v-7h4v7"],
  building: ["M13 4h6v17h-6z", "M13 21V4h6v17M13 9H5v12M3 21h18M8 13h2M8 17h2M15.500 8h1M15.500 12h1M15.500 16h1"],
  tower: ["M9 9h6v4H9z", "M7 21l2-14l3-4l3 4l2 14M5 21h14M9 9h6M8.500 13h7M8 17h8"],
  case: ["M3 11h18v3H3z", "M4 7h16l1 2v10l-1 1H4l-1-1V9zM9 7V4h6v3M3 13h18M12 12v3"],
  rocket: ["M12 7a2 2 0 1 0 .01 0z", "M12 3c5 3 6 8 4 13H8c-2-5-1-10 4-13zM8 12l-4 4v3l4-2M16 12l4 4v3l-4-2M10 19v2M14 19v2"],
} as const;

export type GlyphName = keyof typeof GLYPHS;

export const ICONS = {
  plus: "M12 5v14M5 12h14",
  close: "M6 6l12 12M18 6L6 18",
  minimize: "M5 12h14",
  maximize: "M6 6h12v12H6z",
  search: "M10 4a6 6 0 1 0 0 12a6 6 0 0 0 0-12zM15 15l6 6",
  exit: "M11 4H5v16h6M15 8l4 4l-4 4M19 12H9",
  back: "M11 6l-6 6l6 6M5 12h14",
  refresh: "M19 8a8 8 0 1 0 1 6M20 3v6h-6",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1",
} as const;

export type IconName = keyof typeof ICONS;

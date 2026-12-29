import React from "react";

interface IconProps {
  className?: string;
  size?: number;
}

/** Lock Icon */
export function LockIcon({ className = "", size = 16 }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      width={size}
      height={size}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="4" y="8" width="12" height="10" rx="3" fill="currentColor" opacity="0.8" />
      <path
        d="M7 8V6C7 4.34 8.34 3 10 3C11.66 3 13 4.34 13 6V8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="10" cy="13" r="1.5" fill="#FFFFFF" />
    </svg>
  );
}

/** Honey Drop Icon */
export function HoneyDropIcon({ className = "", size = 20 }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 3C12 3 6 10.5 6 15C6 18.3 8.7 21 12 21C15.3 21 18 18.3 18 15C18 10.5 12 3 12 3Z"
        fill="#F5A524"
        stroke="#B36B00"
        strokeWidth="1.8"
      />
      {/* Soft highlight reflection */}
      <path
        d="M9.5 13.5C9.5 12 10.5 10 12 8.5"
        stroke="#FFFDF7"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Speaker / Audio Wave Icon (Web Speech read-aloud) */
export function SpeakerIcon({ className = "", size = 20 }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M11 5L6 9H3C2.45 9 2 9.45 2 10V14C2 14.55 2.45 15 3 15H6L11 19V5Z"
        fill="currentColor"
      />
      <path
        d="M15.5 8.5C16.8 9.8 17.5 11.5 17.5 13C17.5 14.5 16.8 16.2 15.5 17.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M19 6C20.8 7.8 22 10.3 22 13C22 15.7 20.8 18.2 19 20"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Checkmark Icon (Teal / White) */
export function CheckIcon({ className = "", size = 18 }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      width={size}
      height={size}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M4.5 10.5L8 14L15.5 6.5"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Retry / Not Yet Icon (Rose) */
export function RetryIcon({ className = "", size = 18 }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      width={size}
      height={size}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M3.5 10C3.5 6.41 6.41 3.5 10 3.5C13.2 3.5 15.86 5.8 16.4 8.8"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M16.5 10C16.5 13.59 13.59 16.5 10 16.5C6.8 16.5 4.14 14.2 3.6 11.2"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <polyline points="18,5 16.5,9 12.5,7.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Settings / Gear / Comfort Icon */
export function SettingsIcon({ className = "", size = 20 }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Sliders / controls symbol for calm accessible comfort */}
      <path d="M4 6H14M18 6H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="16" cy="6" r="2.5" fill="currentColor" />
      <path d="M4 12H8M12 12H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="10" cy="12" r="2.5" fill="currentColor" />
      <path d="M4 18H16M20 18H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="18" cy="18" r="2.5" fill="currentColor" />
    </svg>
  );
}

/** Printer Icon (Grownups report) */
export function PrinterIcon({ className = "", size = 18 }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M6 9V3H18V9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M6 18H4C2.9 18 2 17.1 2 16V11C2 9.9 2.9 9 4 9H20C21.1 9 22 9.9 22 11V16C22 17.1 21.1 18 20 18H18"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <rect x="6" y="14" width="12" height="7" rx="1" fill="#FFFFFF" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

/** Close / X Icon */
export function CloseIcon({ className = "", size = 18 }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      width={size}
      height={size}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M5 5L15 15M15 5L5 15" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}


export function PauseIcon({ className = "", size = 24 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" className={className} aria-hidden="true">
      <rect x="5" y="4" width="5" height="16" rx="2" />
      <rect x="14" y="4" width="5" height="16" rx="2" />
    </svg>
  );
}

export function PlayIcon({ className = "", size = 24 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" className={className} aria-hidden="true">
      <path d="M7 5.2c0-1.2 1.3-1.9 2.3-1.3l10 6.8c.9.6.9 2 0 2.600l-10 6.800c-1 .6-2.300-.1-2.300-1.300z" />
    </svg>
  );
}

/** The voice is off. */
export function SpeakerOffIcon({ className = "", size = 24 }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" className={className} aria-hidden="true">
      <path d="M11 5L6 9H3C2.45 9 2 9.45 2 10V14C2 14.55 2.45 15 3 15H6L11 19V5Z" fill="currentColor" />
      <path d="M16 9.500L21.500 15M21.500 9.500L16 15" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" />
    </svg>
  );
}

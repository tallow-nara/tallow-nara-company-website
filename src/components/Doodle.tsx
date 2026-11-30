export default function Doodle({ className = "" }) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="m59 10 9 34 36-17-27 28 31 13-36 2 7 36-22-29-29 27 13-36-31-9 35-9-9-30 23 24Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

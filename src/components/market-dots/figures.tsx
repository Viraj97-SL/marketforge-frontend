/** Renders text where *asterisks* mark a highlighted figure. */
export function Figures({ text }: { text: string }) {
  return <>{text.split("*").map((part, index) => (index % 2 ? <b key={index}>{part}</b> : part))}</>;
}

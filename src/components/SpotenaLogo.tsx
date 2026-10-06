type Props = {
  size?: number;
  className?: string;
  showWordmark?: boolean;
};

export default function SpotenaLogo({ size = 32, className = '', showWordmark = false }: Props) {
  return (
    <span className={`inline-flex items-center gap-2 shrink-0 ${className}`}>
      <img
        src="/spotena-icon.png"
        alt="Spotena"
        width={size}
        height={size}
        className="rounded-full object-cover aspect-square"
        draggable={false}
      />
      {showWordmark ? (
        <span className="text-lg font-extrabold text-gray-900 tracking-tight">Spotena</span>
      ) : null}
    </span>
  );
}

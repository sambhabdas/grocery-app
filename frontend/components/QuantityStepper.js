export default function QuantityStepper({ value, onChange, min = 1, max = 99 }) {
  const current = Number(value) || min;

  return (
    <div className="inline-flex items-center rounded-lg border border-primary/20 bg-white">
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={current <= min}
        onClick={() => onChange(Math.max(min, current - 1))}
        className="flex h-9 w-9 items-center justify-center text-lg text-primary transition hover:bg-background disabled:cursor-not-allowed disabled:text-gray-300"
      >
        −
      </button>
      <span className="w-8 text-center text-sm font-semibold tabular-nums">{current}</span>
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={current >= max}
        onClick={() => onChange(Math.min(max, current + 1))}
        className="flex h-9 w-9 items-center justify-center text-lg text-primary transition hover:bg-background disabled:cursor-not-allowed disabled:text-gray-300"
      >
        +
      </button>
    </div>
  );
}

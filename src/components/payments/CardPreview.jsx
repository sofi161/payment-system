export default function CardPreview({
  cardName,
  cardNumber,
  expiry,
  cardType,
}) {
  return (
    <div className="w-full max-w-sm mx-auto mb-5">
      <div className="rounded-lg bg-slate-900 border border-slate-800 p-4 sm:p-5 h-40 sm:h-44 flex flex-col justify-between text-white">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-block w-7 h-5 rounded-sm border border-slate-600 bg-slate-800"
            />
            <span className="text-[11px] font-medium tracking-wider uppercase text-slate-400">
              Virtual Card
            </span>
          </div>

          <span className="text-xs font-semibold tracking-wider uppercase text-slate-200">
            {cardType || "CARD"}
          </span>
        </div>

        <p className="font-mono text-base sm:text-lg tracking-wider text-slate-50 truncate">
          {cardNumber || "•••• •••• •••• ••••"}
        </p>

        <div className="flex items-end justify-between gap-4 pt-1 border-t border-slate-800/80">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wider text-slate-400">
              Cardholder
            </p>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-100 truncate mt-0.5">
              {cardName || "YOUR NAME"}
            </p>
          </div>

          <div className="shrink-0 text-right">
            <p className="text-[10px] uppercase tracking-wider text-slate-400">
              Expires
            </p>
            <p className="font-mono text-xs font-medium text-slate-100 mt-0.5">
              {expiry || "MM/YY"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

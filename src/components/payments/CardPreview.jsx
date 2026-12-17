
export default function CardPreview({
  cardName,
  cardNumber,
  expiry,
  cardType,
}) {
  return (
    <div className="w-full max-w-md mx-auto mb-8">
      <div className="relative overflow-hidden rounded-2xl p-6
        h-52 sm:h-56
        bg-gradient-to-br from-slate-800 via-slate-900 to-black
        text-white shadow-xl">

        {/* Decorative circles */}
        <div className="absolute -right-12 -top-12
          w-48 h-48 rounded-full bg-white/5" />

        <div className="absolute -right-4 -bottom-20
          w-48 h-48 rounded-full bg-white/5" />

        <div className="relative z-10 flex justify-between">
          <span className="text-sm text-gray-300">
            MOCK BANK
          </span>

          <span className="font-bold text-sm">
            {cardType || "CARD"}
          </span>
        </div>

        <div className="relative z-10 mt-8">
          <p className="text-xl sm:text-2xl tracking-widest font-medium">
            {cardNumber || "•••• •••• •••• ••••"}
          </p>
        </div>

        <div className="relative z-10 flex justify-between items-end mt-7">
          <div className="min-w-0">
            <p className="text-[10px] text-gray-400 uppercase mb-1">
              Cardholder
            </p>

            <p className="text-sm uppercase tracking-wider truncate">
              {cardName || "YOUR NAME"}
            </p>
          </div>

          <div>
            <p className="text-[10px] text-gray-400 uppercase mb-1">
              Expires
            </p>

            <p className="text-sm">
              {expiry || "MM/YY"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

import { Check } from "lucide-react";

export function BookingSteps({ step }: { step: 1 | 2 | 3 }) {
  return (
    <ol aria-label="Booking progress" className="booking-steps">
      {["Wishlist", "Details", "Deposit"].map((label, i) => (
        <li key={label} aria-current={step === i + 1 ? "step" : undefined} data-complete={step > i + 1}>
          <span>{step > i + 1 ? <Check size={15} /> : `0${i + 1}`}</span>
          {label}
        </li>
      ))}
    </ol>
  );
}

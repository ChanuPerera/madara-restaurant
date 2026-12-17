/**
 * Soft wisps of steam rising from a hot dish.
 * CSS-only (transform + opacity keyframes, soft radial gradients instead of blur filters).
 * Hidden for reduced motion. Not tied to the festive season.
 */
export default function Steam({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`dish-steam pointer-events-none ${className}`}>
      <span className="dish-steam__wisp" style={{ left: "30%", animationDelay: "0s" }} />
      <span className="dish-steam__wisp" style={{ left: "48%", animationDelay: "1.4s" }} />
      <span className="dish-steam__wisp" style={{ left: "64%", animationDelay: "2.7s" }} />
    </div>
  );
}

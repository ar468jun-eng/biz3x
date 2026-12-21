import React from "react";
import "./christmas-overlay.css";

// Flip this single switch to remove the seasonal layer immediately.
export const ENABLE_CHRISTMAS_OVERLAY = true;

const SNOWFLAKES = Array.from({ length: 26 }, (_, index) => ({
  id: index,
  left: (index * 37 + 11) % 100,
  delay: -((index * 1.7) % 18),
  duration: 13 + ((index * 7) % 11),
  size: 9 + ((index * 5) % 10),
  opacity: 0.35 + ((index * 13) % 55) / 100,
}));

export default function ChristmasOverlay() {
  const today = new Date();
  const expiry = new Date("2027-01-02T23:59:59");
  const isWithinSeason = today <= expiry;

  if (!ENABLE_CHRISTMAS_OVERLAY || !isWithinSeason) return null;

  return (
    <div className="biz3x-christmas-overlay" aria-hidden="true">
      <div className="biz3x-christmas-snow">
        {SNOWFLAKES.map((flake) => (
          <span
            className="biz3x-christmas-flake"
            key={flake.id}
            style={{
              left: `${flake.left}%`,
              animationDelay: `${flake.delay}s`,
              animationDuration: `${flake.duration}s`,
              fontSize: `${flake.size}px`,
              opacity: flake.opacity,
            }}
          >
            ❄
          </span>
        ))}
      </div>
      <div className="biz3x-christmas-sleigh">🎅 🛷 🦌🦌</div>
    </div>
  );
}

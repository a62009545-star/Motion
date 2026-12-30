import { Animate } from "flowmotion/react";

const places = ["Lisbon", "Kyoto", "Oaxaca", "Bergen", "Jaipur", "Hobart", "Tbilisi", "Dakar"];

export function Shelf() {
  return (
    <ul className="shelf" tabIndex={0} aria-label="Places">
      {places.map((place) => (
        <Animate as="li" key={place} enter="slide" when="view">{place}</Animate>
      ))}
    </ul>
  );
}

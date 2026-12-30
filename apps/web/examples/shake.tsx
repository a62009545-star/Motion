import { shake } from "flowmotion";
import { useState } from "react";

export function GiftCode() {
  const [error, setError] = useState("");
  return (
    <form
      className="gift"
      onSubmit={(event) => {
        event.preventDefault();
        setError("That code doesn't work. Check it and try again.");
        shake(event.currentTarget);
      }}
    >
      <label>Gift code <input autoComplete="off" /></label>
      <button className="button">Apply</button>
      <p className="gift-error" role="alert">{error}</p>
    </form>
  );
}

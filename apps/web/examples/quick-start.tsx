import { Animate } from "flowmotion/react";
import { useState } from "react";

export function Greeting() {
  const [show, setShow] = useState(true);
  return (
    <>
      <Animate as="h1" enter="slide" exit="fade" show={show}>Good morning</Animate>
      <Animate as="button" hover={{ scale: 1.1 }} onClick={() => setShow(!show)}>
        {show ? "Hide" : "Show"}
      </Animate>
    </>
  );
}

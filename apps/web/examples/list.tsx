import { Animate } from "flowmotion/react";

export function Inbox() {
  return (
    <Animate as="ul" enter={{ x: -60, opacity: 0 }} each={80}>
      <li>Inbox</li>
      <li>Starred</li>
      <li>Drafts</li>
      <li>Sent</li>
    </Animate>
  );
}

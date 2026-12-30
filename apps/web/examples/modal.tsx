import { Modal } from "flowmotion/react";
import { useState } from "react";

export function DeleteProject() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="button" onClick={() => setOpen(true)}>Delete project</button>
      <Modal open={open} onClose={() => setOpen(false)} title="Delete this project?" closeLabel="Keep it">
        <p>You can&apos;t undo this.</p>
      </Modal>
    </>
  );
}

/**
 * One moment from a sample log, shown while the engine packages are missing.
 * When packages/core lands, the engine supplies this shape for any time and
 * FlowFrame and Tape render it unchanged.
 */
export type NodeFrame = { name: string; status: string; failed: boolean };
export type Mark = { at: number; label: string; failed?: boolean };
export type Frame = {
  time: number;
  duration: number;
  message: string;
  nodes: readonly NodeFrame[];
  marks: readonly Mark[];
};

export const heroFrame: Frame = {
  time: 3.8,
  duration: 8,
  message: "Database timed out",
  nodes: [
    { name: "Client", status: "Waiting", failed: false },
    { name: "API", status: "Backing off", failed: false },
    { name: "Database", status: "Timed out", failed: true },
  ],
  marks: [
    { at: 0.4, label: "Client requests order 42" },
    { at: 1.2, label: "API queries the database" },
    { at: 1.8, label: "Database is not answering" },
    { at: 3.6, label: "Database timed out", failed: true },
    { at: 4.4, label: "API retries" },
    { at: 5.6, label: "Database returns the order" },
    { at: 6.4, label: "API responds 200 OK" },
    { at: 7, label: "Client shows the order" },
  ],
};

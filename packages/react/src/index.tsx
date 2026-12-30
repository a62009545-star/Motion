"use client";

import { createPlayer, type EventMap, type Frame, type Player, type PlayerOptions } from "@flowmotion/core";
import { mount, type MountOptions, nodeStyles } from "@flowmotion/core/dom";
import {
  type ComponentProps,
  createContext,
  type CSSProperties,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

/**
 * Creates a player and cleans it up when the component goes away.
 * A new `log` or `scene` makes a new player, so keep both outside the component or in state.
 */
export function usePlayer<E extends EventMap>(options: PlayerOptions<E>): Player<E> {
  const { log, scene } = options;
  const [made, setMade] = useState(() => ({ log, scene, player: createPlayer(options) }));

  let current = made;
  if (made.log !== log || made.scene !== scene) {
    current = { log, scene, player: createPlayer(options) };
    setMade(current);
  }

  const { player } = current;
  const latest = useRef(options);
  useEffect(() => {
    latest.current = options;
  });
  const destroyed = useRef<Player<E>>(undefined);
  useEffect(() => {
    // React can run an effect again after cleaning it up, as strict mode does. The old player is gone by then.
    if (destroyed.current === player) {
      const { log, scene } = latest.current;
      setMade({ log, scene, player: createPlayer(latest.current) });
    }
    return () => {
      destroyed.current = player;
      player.destroy();
    };
  }, [player]);

  return player;
}

/**
 * Reads something from a player and re-renders when it changes. Return a string,
 * number or boolean, such as `(p) => p.state.status`, not a new object.
 */
export function usePlayerValue<E extends EventMap, T extends string | number | boolean | undefined>(
  player: Player<E>,
  read: (player: Player<E>) => T,
): T {
  const get = () => read(player);
  return useSyncExternalStore(player.subscribe, get, get);
}

// The components only read frames, so the event types don't matter here.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyPlayer = Player<any>;

const Context = createContext<{ player: AnyPlayer; labels: Record<string, string> } | null>(null);

function useFlow(component: string) {
  const flow = useContext(Context);
  if (!flow) throw new Error(`<${component}> must be inside <Flow>.`);
  return flow;
}

const none = {};

export type FlowProps = ComponentProps<"div"> & MountOptions & { player: AnyPlayer };

/** Draws a player onto the nodes and links inside it. Add or remove nodes by giving it a new `key`. */
export function Flow({ player, labels = none, reducedMotion = "auto", pauseOffscreen = true, ...props }: FlowProps) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(
    () => mount(player, root.current!, { labels, reducedMotion, pauseOffscreen }),
    [player, labels, reducedMotion, pauseOffscreen],
  );
  return (
    <Context.Provider value={{ player, labels }}>
      <div {...props} ref={root} />
    </Context.Provider>
  );
}

/** The first frame is real markup, so it shows before JavaScript loads. After that the engine draws. */
function useFirstFrame(player: AnyPlayer): Frame {
  const [first] = useState(() => player.frame);
  return first;
}

export type FlowNodeProps = ComponentProps<"div"> & {
  /** The node's name in the scene. */
  node: string;
};

export function FlowNode({ node, style, ...props }: FlowNodeProps) {
  const { player } = useFlow("FlowNode");
  const frame = useFirstFrame(player).nodes[node];
  if (!frame) throw new Error(`<FlowNode> can't find a node "${node}" in the scene.`);
  return (
    <NodeContext.Provider value={node}>
      <div
        {...props}
        data-flow-node={node}
        data-state={frame.state}
        style={{ ...style, ...(nodeStyles(frame) as CSSProperties) }}
      />
    </NodeContext.Provider>
  );
}

const NodeContext = createContext<string | null>(null);

/** The text for its node's state, from the `labels` you gave `<Flow>`. */
export function FlowLabel(props: ComponentProps<"span">) {
  const { player, labels } = useFlow("FlowLabel");
  const node = useContext(NodeContext);
  const first = useFirstFrame(player);
  if (node === null) throw new Error("<FlowLabel> must be inside <FlowNode>.");
  const { state } = first.nodes[node]!;
  return (
    <span {...props} data-flow-label="">
      {labels[state] ?? state}
    </span>
  );
}

export type FlowLinkProps = ComponentProps<"div"> & {
  from: string;
  to: string;
  /** "y" for a link that runs down the page. Default "x". */
  axis?: "x" | "y";
};

/** Packets travel along this in both directions. It needs a CSS `position`, such as `relative`. */
export function FlowLink({ from, to, axis = "x", ...props }: FlowLinkProps) {
  useFlow("FlowLink");
  return <div {...props} data-flow-link={`${from} ${to}`} data-flow-axis={axis} />;
}

export type FlowTimelineProps = Omit<ComponentProps<"input">, "type" | "min" | "max" | "value" | "defaultValue"> & {
  player: AnyPlayer;
  /** What screen readers hear for the current moment. Default: the latest event's type. */
  describe?: (frame: Frame) => string;
};

const eventType = (frame: Frame) => frame.event?.type ?? "Start";

/** A range input that follows the player, and pauses and seeks when moved. */
export function FlowTimeline({ player, describe = eventType, onInput, step = 10, ...props }: FlowTimelineProps) {
  const input = useRef<HTMLInputElement>(null);
  const [first] = useState(() => ({ ...player.state, text: describe(player.frame) }));
  const latest = useRef(describe);
  useEffect(() => {
    latest.current = describe;
  });

  useEffect(() => {
    const range = input.current!;
    const draw = () => {
      const { time, duration } = player.state;
      range.max = String(duration);
      range.value = String(time);
      range.setAttribute("aria-valuetext", latest.current(player.frame));
    };
    draw();
    return player.subscribe(draw);
  }, [player]);

  return (
    <input
      aria-label="Timeline"
      {...props}
      ref={input}
      type="range"
      min={0}
      max={first.duration}
      step={step}
      defaultValue={first.time}
      aria-valuetext={first.text}
      onInput={(event) => {
        // Read it first: pausing redraws this input at the player's old time.
        const time = Number(event.currentTarget.value);
        player.pause();
        player.seek(time);
        onInput?.(event);
      }}
    />
  );
}

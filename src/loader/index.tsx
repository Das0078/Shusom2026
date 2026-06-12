import * as React from "react";
import styles from "./style.module.css";

const MESSAGE_INTERVAL_MS = 1500;
const LOADER_MESSAGES = [
  "We met in 2022.",
  "Remember our first kiss?",
  "It's been 4 years!",
  "I love you always :) ❤️",
] as const;
const MIN_LOADER_TIME_MS = LOADER_MESSAGES.length * MESSAGE_INTERVAL_MS;

export function PageLoader({ progress }: { progress: number }) {
  const [show, setShow] = React.useState(true);
  const [minTimeElapsed, setMinTimeElapsed] = React.useState(false);
  const [messageIndex, setMessageIndex] = React.useState(0);
  const visualRef = React.useRef(0);
  const [visualProgress, setVisualProgress] = React.useState(0);

  React.useEffect(() => {
    const timer = setTimeout(() => setMinTimeElapsed(true), MIN_LOADER_TIME_MS);
    return () => clearTimeout(timer);
  }, []);

  React.useEffect(() => {
    if (messageIndex >= LOADER_MESSAGES.length - 1) {
      return;
    }

    const timer = window.setTimeout(() => setMessageIndex(messageIndex + 1), MESSAGE_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [messageIndex]);

  React.useEffect(() => {
    let raf: number;

    const animate = () => {
      const diff = progress - visualRef.current;

      if (diff > 0.1) {
        // Lerp toward target, faster when further behind
        visualRef.current += diff * 0.08;
        setVisualProgress(visualRef.current);
        raf = requestAnimationFrame(animate);
      } else {
        // Snap when close enough
        visualRef.current = progress;
        setVisualProgress(progress);
      }
    };

    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [progress]);

  React.useEffect(() => {
    if (minTimeElapsed && progress === 100 && visualProgress >= 99.5) {
      const t = setTimeout(() => setShow(false), 200);
      return () => clearTimeout(t);
    }
  }, [minTimeElapsed, progress, visualProgress]);

  if (!show) {
    return null;
  }

  const isHidden = minTimeElapsed && progress === 100 && visualProgress >= 99.5;

  return (
    <div className={`${styles.overlay} ${isHidden ? styles.hidden : styles.visible}`}>
      <div className={styles.loaderContent}>
        <p key={messageIndex} className={styles.message} aria-live="polite">
          {LOADER_MESSAGES[messageIndex]}
        </p>
        <div className={styles.progressBarContainer}>
          <div className={styles.progressBarFill} style={{ transform: `scaleX(${visualProgress / 100})` }} />
        </div>
      </div>
    </div>
  );
}

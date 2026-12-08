import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export default function Preloader({ onDone }: { onDone: () => void }) {
  const [progress, setProgress] = useState(0);
  const [show, setShow] = useState(true);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setShow(false);
      onDone();
      return;
    }
    let value = 0;
    const id = window.setInterval(() => {
      value += Math.random() * 14 + 6;
      if (value >= 100) {
        value = 100;
        window.clearInterval(id);
        window.setTimeout(() => setShow(false), 380);
      }
      setProgress(Math.min(100, Math.floor(value)));
    }, 90);
    return () => window.clearInterval(id);
  }, [onDone]);

  return (
    <AnimatePresence onExitComplete={onDone}>
      {show && (
        <motion.div
          className="preloader"
          exit={{ y: "-100%" }}
          transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="pre-top">
            <span>Parth Desai</span>
            <span>Software developer</span>
          </div>
          <h1>
            Building
            <br />
            <em>with intent.</em>
          </h1>
          <div>
            <div className="pre-bottom">
              <span>Jersey City</span>
              <span>{progress.toString().padStart(3, "0")}</span>
            </div>
            <div className="bar" aria-hidden="true">
              <i style={{ width: `${progress}%` }} />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

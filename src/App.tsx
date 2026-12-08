import { useCallback, useState } from "react";
import { MotionConfig } from "framer-motion";
import CanvasField from "./components/CanvasField";
import Cursor from "./components/Cursor";
import Preloader from "./components/Preloader";
import Site from "./components/Site";

export default function App() {
  const [booted, setBooted] = useState(false);
  const finish = useCallback(() => setBooted(true), []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="aurora" aria-hidden="true" />
      <div className="grid-bg" aria-hidden="true" />
      <CanvasField />
      <div className="grain" aria-hidden="true" />
      <Cursor />
      {!booted && <Preloader onDone={finish} />}
      <Site booted={booted} />
    </MotionConfig>
  );
}

"use client";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

// Shared reveal timing lives in ./timing.js, a non-client module, so server
// components can read the values. Re-exported here for convenience.
export { timing, sectionDelay } from "./timing";

export const ease = [0.5, 0, 0, 1];

// Fades a block up into place the first time it scrolls into view. Visitors
// who ask their system for reduced motion get the content straight away:
// .fade-in-up in globals.css overrides the starting style. (Done in CSS, not
// with useReducedMotion, so the server and browser render the same markup.)
export const FadeInUpInView = ({
  children,
  className,
  style,
  duration = 0.6,
  delay = 0.2,
  margin = "0px 0px -200px 0px",
}) => {
  return (
    <motion.div
      initial={{ y: 60, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }}
      transition={{ delay, duration, ease }}
      viewport={{ once: true, margin }}
      className={cn("fade-in-up", className)}
      style={style}
    >
      {children}
    </motion.div>
  );
};

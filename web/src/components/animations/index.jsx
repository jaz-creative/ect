"use client";
import { useState, useRef, useLayoutEffect } from "react";
import { motion, useTransform, useSpring } from "framer-motion";

// Shared reveal timing lives in ./timing.js — a non-client module, so server
// components can read the values. Re-exported here for convenience.
export { timing, sectionDelay } from "./timing";

export const Parallax = ({ children, offset = 50 }) => {
  const [elementTop, setElementTop] = useState(0);
  const [clientHeight, setClientHeight] = useState(0);
  const ref = useRef(null);

  const { scrollY } = useScroll();

  // start animating our element when we've scrolled it into view
  const initial = elementTop - clientHeight;
  // end our animation when we've scrolled the offset specified
  const final = elementTop + offset;

  const yRange = useTransform(scrollY, [initial, final], [offset, -offset]);
  // apply a spring to ease the result
  const y = useSpring(yRange, { stiffness: 600, damping: 90 });

  useLayoutEffect(() => {
    const element = ref.current;
    // save our layout measurements in a function in order to trigger
    // it both on mount and on resize
    const onResize = () => {
      // use getBoundingClientRect instead of offsetTop in order to
      // get the offset relative to the viewport
      setElementTop(
        element.getBoundingClientRect().top + window.scrollY ||
          window.pageYOffset,
      );
      setClientHeight(window.innerHeight);
    };
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [ref]);

  return (
    <motion.div ref={ref} style={{ y }}>
      {children}
    </motion.div>
  );
};

export const easing = [0.6, -0.05, 0.01, 0.99];
export const ease = [0.5, 0, 0, 1];

const container = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: {
      delayChildren: 0.2,
      staggerChildren: 0.4,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      delayChildren: 0.2,
    },
  },
};
const item = {
  initial: { x: -60, opacity: 0 },
  animate: {
    x: 0,
    opacity: 1,
    transition: {
      ease: easing,
      duration: 0.5,
    },
  },
  exit: {
    x: -60,
    opacity: 0,
    transition: {
      ease: easing,
      duration: 0.5,
    },
  },
};

export const StaggerParent = ({
  className,
  duration = 0.2,
  delay = 0,
  children,
  margin = "0px 0px -200px 0px",
}) => {
  return (
    <motion.div
      initial="initial"
      whileInView="animate"
      viewport={{ once: true, margin: margin }}
      exit="exit"
      variants={container}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const ChildFadeInRightInView = ({ children, className }) => {
  return (
    <motion.div variants={item} className={className}>
      {children}
    </motion.div>
  );
};
const item4 = {
  initial: { x: 60, opacity: 0 },
  animate: {
    x: 0,
    opacity: 1,
    transition: {
      ease: easing,
      duration: 0.5,
    },
  },
  exit: {
    x: 60,
    opacity: 0,
    transition: {
      ease: easing,
      duration: 0.5,
    },
  },
};
export const ChildFadeInLeftInView = ({ children, className }) => {
  return (
    <motion.div variants={item4} className={className}>
      {children}
    </motion.div>
  );
};

export const FadeInRightInView = ({
  className,
  duration = 0.2,
  delay = 0,
  children,
  margin = "0px 0px -200px 0px",
}) => {
  return (
    <motion.div
      initial={{
        x: -60,
        opacity: 0,
      }}
      whileInView={{
        x: 0,
        opacity: 1,
      }}
      exit={{
        x: -60,
        opacity: 0,
      }}
      transition={{ delay: delay, duration: duration, ease: ease }}
      viewport={{ once: true, margin: margin }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const FadeInLeftInView = ({
  children,
  className,
  duration = 0.2,
  delay = 0,
  margin = "0px 0px -200px 0px",
}) => {
  return (
    <motion.div
      initial={{ x: 60, opacity: 0 }}
      whileInView={{
        x: 0,
        opacity: 1,
      }}
      exit={{ x: 60, opacity: 0 }}
      viewport={{ once: true, margin: margin }}
      transition={{ delay: delay, duration: duration, ease: ease }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

const item2 = {
  initial: { y: -60, opacity: 0, transition: { delay: 1 } },
  animate: {
    y: 0,
    opacity: 1,
    transition: {
      ease: easing,

      duration: 0.5,
    },
  },
  exit: {
    y: -60,
    opacity: 0,
    transition: {
      ease: easing,
      duration: 0.3,
    },
  },
};
export const ChildFadeInDownInView = ({ children, className, delay }) => {
  return (
    <motion.div variants={item2} className={className}>
      {children}
    </motion.div>
  );
};
export const FadeInDownInView = ({
  children,
  className,
  duration = 0.6,
  delay = 0,
  margin = "0px 0px -200px 0px",
}) => {
  return (
    <motion.div
      initial={{
        y: -60,
        opacity: 0,
      }}
      whileInView={{
        y: 0,
        opacity: 1,
      }}
      exit={{
        y: -60,
        opacity: 0,
      }}
      offset={-100}
      transition={{ delay: delay, duration: duration, ease: ease }}
      viewport={{ once: true, margin: margin }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const FadeInDown = ({
  children,
  className,
  duration = 0.6,
  delay = 0,
  margin = "0px 0px -200px 0px",
}) => {
  return (
    <motion.div
      initial={{
        y: -60,
        opacity: 0,
      }}
      animate={{
        y: 0,
        opacity: 1,
      }}
      exit={{
        y: -60,
        opacity: 0,
      }}
      transition={{ delay: delay, duration: duration, ease: ease }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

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
      exit={{ y: 60, opacity: 0 }}
      transition={{ delay: delay, duration: duration, ease: ease }}
      viewport={{ once: true, margin: margin }}
      className={className}
      style={style}
    >
      {children}
    </motion.div>
  );
};
export const FadeInInView = ({
  children,
  className,
  duration = 0.6,
  delay = 0.2,
  margin = "0px 0px -200px 0px",
}) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ delay: delay, duration: duration, ease: ease }}
      viewport={{ once: true, margin: margin }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

const item3 = {
  initial: { scaleX: 1 },
  animate: {
    scaleX: 0,
    transition: {
      ease: easing,
      duration: 0.2,
    },
  },
  exit: {
    scaleX: 1,
    transition: {
      ease: easing,
      duration: 0.2,
    },
  },
};
export const ChildCurtainRightInView = ({ children, className }) => {
  return (
    <motion.div variants={item3} className={className} style={{ originX: 0 }}>
      {children}
    </motion.div>
  );
};

export const CurtainRightInView = ({
  duration = 1,
  delay = 0.2,
  style,
  children,
  margin = "0px 0px -200px 0px",
}) => {
  return (
    <motion.div
      initial={{ scaleX: 1 }}
      whileInView={{ scaleX: 0 }}
      exit={{ scaleX: 1 }}
      transition={{ delay: delay, duration: duration, ease: ease }}
      style={{ originX: 1 }}
      viewport={{ once: true, margin: margin }}
      className={`absolute w-full h-full z-10 ${style && style}`}
    />
  );
};

export const CurtainLeftInView = ({
  duration = 1,
  delay = 0.2,
  style,
  children,
  margin = "0px 0px -200px 0px",
}) => {
  return (
    <motion.div
      initial={{ scaleX: 1 }}
      whileInView={{ scaleX: 0 }}
      exit={{ scaleX: 1 }}
      transition={{ delay: delay, duration: duration, ease: ease }}
      style={{ originX: 0 }}
      viewport={{ once: true, margin: margin }}
      className={`absolute w-full h-full z-10 ${style && style}`}
    />
  );
};

export const ScaleSpring = ({
  children,
  className,
  delay = 0.2,
  margin = "0px 0px -200px 0px",
}) => {
  return (
    <motion.div
      className={className}
      initial={{ scale: 0 }}
      whileInView={{
        scale: 1,
        transition: {
          type: "spring",
          stiffness: 100,
          damping: 10,
          delay: delay,
        },
      }}
      viewport={{ once: true, margin: margin }}
      exit={{ opacity: 0 }}
    >
      {children}
    </motion.div>
  );
};

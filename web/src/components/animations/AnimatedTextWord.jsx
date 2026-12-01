import {motion} from 'framer-motion';
import React from 'react';

const AnimatedTextWord = ({text, fontSize = '2rem', delay = 0.2}) => {
  const words = text.split(' ');
  // Variants for Container of words.
  const container = {
    hidden: {opacity: 0},
    visible: (i = 1) => ({
      opacity: 1,
      transition: {
        delay: delay,
        staggerChildren: 0.12,
        delayChildren: 0.04 * i,
      },
    }),
  };

  // Variants for each word.

  const child = {
    visible: {
      opacity: 1,
      x: 0,
      transition: {
        // delay: delay,
        type: 'spring',
        damping: 12,
        stiffness: 100,
      },
    },
    hidden: {
      opacity: 0,
      x: 20,
      transition: {
        type: 'spring',
        damping: 12,
        stiffness: 100,
      },
    },
    exit: {
      opacity: 0,
      x: 20,
      transition: {
        type: 'spring',
        damping: 12,
        stiffness: 100,
      },
    },
  };

  return (
    <motion.div
      style={{overflow: 'hidden', display: 'flex', fontSize: fontSize}}
      variants={container}
      initial='hidden'
      animate='visible'
      exit='hidden'>
      {words.map((word, index) => (
        <motion.span variants={child} style={{marginRight: '5px'}} key={index}>
          {word}
        </motion.span>
      ))}
    </motion.div>
  );
};

export default AnimatedTextWord;

import React from 'react';
import { motion } from 'framer-motion';

const BackgroundBlobs = () => {
  return (
    <div className="fixed inset-0 w-full h-full overflow-hidden pointer-events-none -z-10">
      {/* Dark Base */}
      <div className="absolute inset-0 bg-[#0a0a1a]"></div>
      
      {/* Animated Blobs using Framer Motion */}
      <motion.div
        animate={{
          x: [0, 100, -50, 0],
          y: [0, -100, 50, 0],
          scale: [1, 1.2, 0.9, 1],
          rotate: [0, 90, 180, 360]
        }}
        transition={{
          duration: 20,
          ease: "linear",
          repeat: Infinity,
        }}
        className="absolute top-[10%] left-[20%] w-96 h-96 bg-purple-600/20 rounded-full mix-blend-screen filter blur-[100px] opacity-70"
      />
      
      <motion.div
        animate={{
          x: [0, -100, 50, 0],
          y: [0, 100, -50, 0],
          scale: [1, 0.8, 1.1, 1],
          rotate: [360, 180, 90, 0]
        }}
        transition={{
          duration: 25,
          ease: "linear",
          repeat: Infinity,
        }}
        className="absolute top-[40%] right-[20%] w-[30rem] h-[30rem] bg-pink-600/20 rounded-full mix-blend-screen filter blur-[120px] opacity-60"
      />
      
      <motion.div
        animate={{
          x: [0, 50, -100, 0],
          y: [0, 50, -100, 0],
          scale: [1, 1.3, 0.8, 1],
        }}
        transition={{
          duration: 22,
          ease: "linear",
          repeat: Infinity,
        }}
        className="absolute bottom-[-10%] left-[40%] w-[40rem] h-[40rem] bg-blue-600/15 rounded-full mix-blend-screen filter blur-[150px] opacity-50"
      />
      
      {/* Mesh/Noise overlay for texture (optional, subtle) */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSIjZmZmIiBmaWxsLW9wYWNpdHk9IjAuMDUiLz4KPC9zdmc+')] opacity-20"></div>
    </div>
  );
};

export default BackgroundBlobs;

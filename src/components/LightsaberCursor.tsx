import { useEffect, useState } from "react";

export const LightsaberCursor = () => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const updatePosition = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
      setIsVisible(true);
    };
    
    const handleLeave = () => setIsVisible(false);

    window.addEventListener("mousemove", updatePosition);
    window.addEventListener("mouseleave", handleLeave);
    
    return () => {
      window.removeEventListener("mousemove", updatePosition);
      window.removeEventListener("mouseleave", handleLeave);
    };
  }, []);

  if (!isVisible) return null;

  return (
    <>
      {/* Asosiy Nur */}
      <div 
        className="fixed w-4 h-4 bg-white rounded-full pointer-events-none z-[100] mix-blend-difference"
        style={{ 
            left: position.x, 
            top: position.y, 
            transform: 'translate(-50%, -50%)',
            boxShadow: '0 0 10px #2dd4bf, 0 0 20px #2dd4bf'
        }}
      />
      {/* Orqada qoladigan "dum" (CSS orqali qilinadi) */}
      <style>{`
        body { cursor: none; } /* Oddiy kursorni yashiramiz */
      `}</style>
    </>
  );
};
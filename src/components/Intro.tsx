import { useState, useEffect } from "react";

export const Intro = ({ onFinish }: { onFinish: () => void }) => {
  const [show, setShow] = useState(true);

  useEffect(() => {
    // 10 sekunddan keyin avtomatik yopiladi
    const timer = setTimeout(() => {
      handleSkip();
    }, 12000); // Matn uzunligiga qarab vaqtni to'g'irlang
    return () => clearTimeout(timer);
  }, []);

  const handleSkip = () => {
    setShow(false);
    setTimeout(onFinish, 500); // Animatsiya tugashi uchun biroz kutish
  };

  if (!show) return null;

  return (
    <div 
      className="fixed inset-0 z-[100] bg-black flex items-center justify-center overflow-hidden cursor-pointer"
      onClick={handleSkip}
    >
      {/* Yulduzlar foni */}
      <div className="absolute inset-0 bg-[url('https://wallpaperaccess.com/full/11801.jpg')] bg-cover opacity-50"></div>

      <div className="relative w-full max-w-3xl h-full flex justify-center perspective-[300px]">
        <div className="crawl-content text-[#ffe81f] text-justify font-bold tracking-widest leading-loose text-2xl sm:text-4xl uppercase">
          <div className="space-y-10 text-center">
            <h1 className="text-6xl mb-8">EPISODE VII</h1>
            <h2 className="text-5xl mb-8">THE REACT AWAKENS</h2>
            <p>
              It is a period of coding war. Rebel developers, striking from a hidden base, have won their first victory against the bugs.
            </p>
            <p>
              During the battle, spies managed to steal secret plans to the ultimate weapon, the TODO APP, an armored space station with enough power to organize an entire planet.
            </p>
            <p>
              Pursued by the Empire's sinister bugs, the Developer races home aboard his starship, custodian of the stolen plans that can save the people and restore freedom to the galaxy....
            </p>
          </div>
        </div>
      </div>

      <div className="absolute bottom-10 text-gray-500 text-sm animate-pulse">
        Click anywhere to skip
      </div>

      <style>{`
        .perspective-\\[300px\\] {
          perspective: 300px;
        }
        .crawl-content {
          position: relative;
          top: 90%;
          transform-origin: 50% 100%;
          animation: crawl 25s linear forwards;
        }
        @keyframes crawl {
          0% {
            top: 100%;
            transform: rotateX(20deg) translateZ(0);
            opacity: 1;
          }
          90% {
            opacity: 1;
          }
          100% {
            top: -200%;
            transform: rotateX(25deg) translateZ(-2500px);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
};
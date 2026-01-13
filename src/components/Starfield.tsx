import { useEffect, useRef } from "react";

interface StarfieldProps {
  isWarp: boolean;
}

export const Starfield = ({ isWarp }: StarfieldProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const stars = Array.from({ length: 800 }, () => ({
      x: Math.random() * width - width / 2,
      y: Math.random() * height - height / 2,
      z: Math.random() * width,
      pz: 0,
    }));

    let animationFrameId: number;

    const render = () => {
      ctx.fillStyle = isWarp ? "rgba(0, 0, 0, 0.2)" : "black";
      ctx.fillRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;

      const speed = isWarp ? 40 : 0.5;

      stars.forEach((star) => {
        star.z -= speed;

        if (star.z <= 1) {
          star.z = width;
          star.x = Math.random() * width - width / 2;
          star.y = Math.random() * height - height / 2;
          star.pz = star.z;
        }

        const sx = (star.x / star.z) * width + cx;
        const sy = (star.y / star.z) * height + cy;

        const r = (1 - star.z / width) * (isWarp ? 4 : 2);

        const px = (star.x / (star.z + speed)) * width + cx;
        const py = (star.y / (star.z + speed)) * height + cy;

        ctx.beginPath();
        if (isWarp) {
          ctx.moveTo(px, py);
          ctx.lineTo(sx, sy);
          ctx.strokeStyle = "rgba(200, 230, 255, 0.8)";
          ctx.lineWidth = r;
          ctx.stroke();
        } else {
          ctx.arc(sx, sy, r, 0, Math.PI * 2);
          ctx.fillStyle = "white";
          ctx.fill();
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };

    window.addEventListener("resize", handleResize);
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
    };
  }, [isWarp]);

  return <canvas ref={canvasRef} className="fixed inset-0 z-0" />;
};

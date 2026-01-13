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

    // Yulduzlar massivi
    const stars = Array.from({ length: 800 }, () => ({
      x: Math.random() * width - width / 2,
      y: Math.random() * height - height / 2,
      z: Math.random() * width, // Chuqurlik
      pz: 0 // Oldingi Z (chiziq chizish uchun)
    }));

    let animationFrameId: number;

    const render = () => {
      // Ekranni tozalash (Warp paytida xira iz qoldirish)
      ctx.fillStyle = isWarp ? "rgba(0, 0, 0, 0.2)" : "black";
      ctx.fillRect(0, 0, width, height);

      // Markaz
      const cx = width / 2;
      const cy = height / 2;

      // Tezlik
      const speed = isWarp ? 40 : 0.5;

      stars.forEach((star) => {
        // Z bo'yicha harakat (yaqinlashish)
        star.z -= speed;

        // Agar yulduz ekrandan o'tib ketsa, uni orqaga qaytarish
        if (star.z <= 1) {
          star.z = width;
          star.x = Math.random() * width - width / 2;
          star.y = Math.random() * height - height / 2;
          star.pz = star.z;
        }

        // 3D dan 2D ga o'tkazish (Perspektiva)
        const sx = (star.x / star.z) * width + cx;
        const sy = (star.y / star.z) * height + cy;

        // Yulduz o'lchami (yaqinlashgan sari kattaradi)
        const r = (1 - star.z / width) * (isWarp ? 4 : 2);

        // Oldingi pozitsiyasi (Warp effekti uchun)
        const px = (star.x / (star.z + speed)) * width + cx;
        const py = (star.y / (star.z + speed)) * height + cy;

        ctx.beginPath();
        if (isWarp) {
            // Tezlikda chiziq bo'lib ko'rinadi
            ctx.moveTo(px, py);
            ctx.lineTo(sx, sy);
            ctx.strokeStyle = "rgba(200, 230, 255, 0.8)";
            ctx.lineWidth = r;
            ctx.stroke();
        } else {
            // Tinch holatda dumaloq yulduz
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
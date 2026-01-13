import React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { X } from "lucide-react";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Lightsaber Button ---
export const Button = ({
  className,
  variant = "primary",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "danger" | "ghost" }) => {
  const variants = {
    primary: "bg-black border border-[#ffe81f] text-[#ffe81f] hover:bg-[#ffe81f] hover:text-black hover:shadow-[0_0_15px_#ffe81f]",
    danger: "bg-black border border-red-600 text-red-600 hover:bg-red-600 hover:text-black hover:shadow-[0_0_15px_red]",
    ghost: "text-gray-400 hover:text-[#ffe81f]",
  };
  
  return (
    <button
      className={cn(
        "px-4 py-2 rounded uppercase tracking-widest text-xs font-bold transition-all duration-300 active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2",
        variants[variant],
        className
      )}
      {...props}
    />
  );
};

// --- Holo Input ---
export const Input = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input
    className="w-full bg-black/50 border border-blue-500/30 rounded px-4 py-3 text-blue-300 placeholder:text-blue-500/30 focus:outline-none focus:border-blue-400 focus:shadow-[0_0_10px_#60a5fa] transition-all"
    {...props}
  />
);

// --- Death Star Modal ---
export const Modal = ({
  isOpen,
  onClose,
  title,
  children,
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-300">
      <div className="w-full max-w-md bg-black border border-gray-700 rounded-none shadow-[0_0_30px_rgba(255,255,255,0.1)] p-6 relative">
        <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-[#ffe81f]"></div>
        <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-[#ffe81f]"></div>
        <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-[#ffe81f]"></div>
        <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-[#ffe81f]"></div>
        
        <div className="flex justify-between items-center mb-6 border-b border-gray-800 pb-2">
          <h3 className="text-xl font-bold text-[#ffe81f] tracking-widest uppercase">{title}</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-red-500 transition-colors">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

// --- Lightsaber Progress Bar ---
export const ProgressBar = ({ value }: { value: number }) => (
  <div className="relative h-4 w-full bg-gray-900 rounded-full border border-gray-700 overflow-hidden mt-4 shadow-inner">
    {/* Lightsaber Core */}
    <div 
      className="h-full bg-white relative z-10 transition-all duration-500"
      style={{ width: `${value}%`, boxShadow: "0 0 10px #2dd4bf, 0 0 20px #2dd4bf, 0 0 40px #2dd4bf" }}
    >
        {/* Lightsaber Color Overlay */}
        <div className="absolute inset-0 bg-teal-400 opacity-80 mix-blend-overlay"></div>
    </div>
  </div>
);
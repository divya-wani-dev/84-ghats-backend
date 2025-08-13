import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SpiritualCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}

export function SpiritualCard({ children, className, hover = true }: SpiritualCardProps) {
  return (
    <div className={cn(
      "divine-card rounded-2xl p-6 transition-all duration-500",
      hover && "hover:shadow-2xl",
      className
    )}>
      {children}
    </div>
  );
}

interface SpiritualButtonProps {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  size?: "sm" | "md" | "lg";
  variant?: "primary" | "secondary";
}

export function SpiritualButton({ 
  children, 
  onClick, 
  className, 
  size = "md",
  variant = "primary"
}: SpiritualButtonProps) {
  const sizeClasses = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-3 text-base",
    lg: "px-8 py-4 text-lg"
  };

  const variantClasses = {
    primary: "divine-button text-white font-semibold",
    secondary: "glass-effect text-white border-2 border-sacred-gold/50 hover:border-sacred-gold"
  };

  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-xl transition-all duration-400 cursor-pointer",
        sizeClasses[size],
        variantClasses[variant],
        className
      )}
    >
      {children}
    </button>
  );
}

interface SpiritualTextProps {
  children: ReactNode;
  className?: string;
  variant?: "title" | "subtitle" | "body" | "sacred";
}

export function SpiritualText({ children, className, variant = "body" }: SpiritualTextProps) {
  const variantClasses = {
    title: "text-4xl font-bold sacred-text",
    subtitle: "text-2xl font-semibold text-white",
    body: "text-white/90",
    sacred: "sacred-text font-bold"
  };

  return (
    <div className={cn(variantClasses[variant], className)}>
      {children}
    </div>
  );
}

interface DivineBadgeProps {
  children: ReactNode;
  className?: string;
  color?: "gold" | "orange" | "purple" | "pink";
}

export function DivineBadge({ children, className, color = "gold" }: DivineBadgeProps) {
  const colorClasses = {
    gold: "bg-gradient-to-r from-yellow-400 to-amber-500 text-black",
    orange: "bg-gradient-to-r from-orange-400 to-red-500 text-white",
    purple: "bg-gradient-to-r from-purple-400 to-indigo-500 text-white",
    pink: "bg-gradient-to-r from-pink-400 to-rose-500 text-white"
  };

  return (
    <span className={cn(
      "inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold",
      "shadow-lg border border-white/20",
      colorClasses[color],
      className
    )}>
      {children}
    </span>
  );
}

interface SacredIconWrapperProps {
  children: ReactNode;
  className?: string;
  glow?: boolean;
}

export function SacredIconWrapper({ children, className, glow = true }: SacredIconWrapperProps) {
  return (
    <div className={cn(
      "relative inline-flex items-center justify-center",
      "w-12 h-12 rounded-full",
      "bg-gradient-to-br from-sacred-gold/20 to-sacred-orange/20",
      "border-2 border-sacred-gold/50",
      "backdrop-filter blur-sm",
      glow && "hover:shadow-lg hover:shadow-sacred-gold/50",
      "transition-all duration-300",
      className
    )}>
      <div className="text-sacred-gold">
        {children}
      </div>
      {glow && (
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-sacred-gold/10 to-transparent animate-pulse" />
      )}
    </div>
  );
}

export function DivineLoadingSpinner() {
  return (
    <div className="relative inline-flex items-center justify-center w-16 h-16">
      <div className="absolute inset-0 rounded-full border-4 border-sacred-gold/20"></div>
      <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-sacred-gold animate-spin"></div>
      <div className="absolute inset-2 rounded-full border-2 border-sacred-orange/30"></div>
      <div className="absolute inset-2 rounded-full border-2 border-transparent border-t-sacred-orange animate-spin animate-reverse" style={{ animationDuration: '1.5s' }}></div>
      <div className="text-sacred-gold text-xl">🕉️</div>
    </div>
  );
}

interface FloatingOmSymbolProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function FloatingOmSymbol({ className, size = "md" }: FloatingOmSymbolProps) {
  const sizeClasses = {
    sm: "text-2xl",
    md: "text-4xl", 
    lg: "text-6xl"
  };

  return (
    <div className={cn(
      "absolute opacity-20 text-sacred-gold",
      "animate-pulse",
      sizeClasses[size],
      className
    )} style={{
      textShadow: '0 0 20px rgba(255, 215, 0, 0.8), 0 0 40px rgba(255, 215, 0, 0.4)',
      animation: 'divineFloat 8s ease-in-out infinite'
    }}>
      🕉️
    </div>
  );
}
import { forwardRef } from "react";
import { cn } from "@/lib/utils.js";
import { Type, Image as ImageIcon, Layout, Box, MousePointer2 } from "lucide-react";

// === COMPONENT IMPLEMENTATIONS ===

const Container = forwardRef(({ children, className, padding, gap, background, ...props }, ref) => (
  <div 
    ref={ref}
    className={cn("flex flex-col min-h-[100px] border border-dashed border-transparent hover:border-primary/50 transition-colors", className)}
    style={{ 
      padding: `${padding || 16}px`, 
      gap: `${gap || 16}px`,
      backgroundColor: background || 'transparent'
    }}
    {...props}
  >
    {children}
  </div>
));
Container.displayName = "Container";

const TextBlock = forwardRef(({ content, fontSize, color, align, fontWeight, ...props }, ref) => (
  <div 
    ref={ref}
    style={{ 
      fontSize: `${fontSize || 16}px`, 
      color: color || 'inherit', 
      textAlign: align || 'left',
      fontWeight: fontWeight || 'normal'
    }}
    className="min-w-[50px] min-h-[24px]"
    {...props}
  >
    {content || "Double click to edit text"}
  </div>
));
TextBlock.displayName = "TextBlock";

const ImageBlock = forwardRef(({ src, alt, borderRadius, ...props }, ref) => (
  <img 
    ref={ref}
    src={src || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=1000"} 
    alt={alt || "Placeholder"}
    className="w-full h-auto object-cover max-h-[400px]"
    style={{ borderRadius: `${borderRadius || 0}px` }}
    {...props}
  />
));
ImageBlock.displayName = "ImageBlock";

const ButtonBlock = forwardRef(({ label, variant, fullWidth, ...props }, ref) => (
  <button 
    ref={ref}
    className={cn(
      "px-4 py-2 rounded-md font-medium transition-colors",
      variant === 'outline' ? "border border-current" : "bg-primary text-primary-foreground",
      fullWidth ? "w-full" : "w-auto"
    )}
    {...props}
  >
    {label || "Click Me"}
  </button>
));
ButtonBlock.displayName = "ButtonBlock";

const HeroSection = forwardRef(({ title, subtitle, bgImage, ...props }, ref) => (
  <div 
    ref={ref}
    className="relative py-20 px-6 flex flex-col items-center justify-center text-center overflow-hidden min-h-[400px] text-white"
    style={{
        backgroundImage: bgImage ? `url(${bgImage})` : 'linear-gradient(to bottom right, #3B82F6, #8B5CF6)',
        backgroundSize: 'cover',
        backgroundPosition: 'center'
    }}
    {...props}
  >
    <div className="absolute inset-0 bg-black/40 z-0" />
    <div className="relative z-10 max-w-3xl mx-auto space-y-6">
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight">{title || "Build Something Amazing"}</h1>
        <p className="text-xl text-white/90">{subtitle || "Create beautiful websites in minutes without writing code."}</p>
        <div className="flex gap-4 justify-center pt-4">
            <button className="px-6 py-3 bg-white text-black font-bold rounded-full hover:bg-white/90 transition">Get Started</button>
            <button className="px-6 py-3 bg-white/10 backdrop-blur-sm border border-white/20 text-white font-bold rounded-full hover:bg-white/20 transition">Learn More</button>
        </div>
    </div>
  </div>
));
HeroSection.displayName = "HeroSection";

// === REGISTRY ===

export const COMPONENT_MAP = {
  container: {
    type: "container",
    label: "Container",
    icon: Box,
    defaultProps: { padding: 24, gap: 16, background: "transparent" },
    render: Container
  },
  text: {
    type: "text",
    label: "Text Block",
    icon: Type,
    defaultProps: { content: "Edit this text", fontSize: 16, color: "#e2e8f0", align: "left" },
    render: TextBlock
  },
  image: {
    type: "image",
    label: "Image",
    icon: ImageIcon,
    defaultProps: { src: "", borderRadius: 8 },
    render: ImageBlock
  },
  button: {
    type: "button",
    label: "Button",
    icon: MousePointer2,
    defaultProps: { label: "Action", variant: "solid", fullWidth: false },
    render: ButtonBlock
  },
  hero: {
    type: "hero",
    label: "Hero Section",
    icon: Layout,
    defaultProps: { title: "Your Big Idea", subtitle: "Explain your value proposition here." },
    render: HeroSection
  }
};

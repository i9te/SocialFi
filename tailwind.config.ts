import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./client/index.html", "./client/src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        card: {
          DEFAULT: "var(--card)",
          foreground: "var(--card-foreground)",
        },
        popover: {
          DEFAULT: "var(--popover)",
          foreground: "var(--popover-foreground)",
        },
        primary: {
          DEFAULT: "var(--primary)",
          foreground: "var(--primary-foreground)",
        },
        secondary: {
          DEFAULT: "var(--secondary)",
          foreground: "var(--secondary-foreground)",
        },
        muted: {
          DEFAULT: "var(--muted)",
          foreground: "var(--muted-foreground)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          foreground: "var(--accent-foreground)",
        },
        destructive: {
          DEFAULT: "var(--destructive)",
          foreground: "var(--destructive-foreground)",
        },
        border: "var(--border)",
        input: "var(--input)",
        ring: "var(--ring)",
        chart: {
          "1": "var(--chart-1)",
          "2": "var(--chart-2)",
          "3": "var(--chart-3)",
          "4": "var(--chart-4)",
          "5": "var(--chart-5)",
        },
        sidebar: {
          DEFAULT: "var(--sidebar-background)",
          foreground: "var(--sidebar-foreground)",
          primary: "var(--sidebar-primary)",
          "primary-foreground": "var(--sidebar-primary-foreground)",
          accent: "var(--sidebar-accent)",
          "accent-foreground": "var(--sidebar-accent-foreground)",
          border: "var(--sidebar-border)",
          ring: "var(--sidebar-ring)",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Inter", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
        mono: ["var(--font-mono)", "Menlo", "monospace"],
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in": "fadeIn 0.3s ease-out",
        "share-bounce": "shareAnimation 0.6s ease-in-out",
        "spin": "spin 1s linear infinite",
      },
      keyframes: {
        "accordion-down": {
          from: {
            height: "0",
          },
          to: {
            height: "var(--radix-accordion-content-height)",
          },
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)",
          },
          to: {
            height: "0",
          },
        },
        fadeIn: {
          from: {
            opacity: "0",
            transform: "translateY(10px)",
          },
          to: {
            opacity: "1",
            transform: "translateY(0)",
          },
        },
        shareAnimation: {
          "0%, 20%, 50%, 80%, 100%": {
            transform: "translateY(0)",
          },
          "40%": {
            transform: "translateY(-10px)",
          },
          "60%": {
            transform: "translateY(-5px)",
          },
        },
        spin: {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
      },
      backdropBlur: {
        xs: "2px",
      },
      backgroundImage: {
        "gradient-primary": "linear-gradient(135deg, hsl(262, 80%, 50%) 0%, hsl(214, 100%, 60%) 100%)",
        "gradient-secondary": "linear-gradient(135deg, hsl(42, 93%, 56%) 0%, hsl(147, 79%, 42%) 100%)",
        "gradient-accent": "linear-gradient(135deg, hsl(262, 90%, 70%) 0%, hsl(214, 100%, 80%) 100%)",
      },
      boxShadow: {
        "glow": "0 0 20px rgba(142, 68, 173, 0.3)",
        "glow-lg": "0 0 30px rgba(142, 68, 173, 0.4)",
      },
    },
  },
  plugins: [
    require("tailwindcss-animate"), 
    require("@tailwindcss/typography"),
    function({ addUtilities }: { addUtilities: any }) {
      const newUtilities = {
        ".gradient-bg": {
          background: "linear-gradient(135deg, hsl(262, 80%, 50%) 0%, hsl(214, 100%, 60%) 100%)",
        },
        ".glass-effect": {
          "backdrop-filter": "blur(10px)",
          background: "rgba(255, 255, 255, 0.9)",
        },
        ".token-highlight": {
          background: "linear-gradient(135deg, hsl(42, 93%, 56%) 0%, hsl(147, 79%, 42%) 100%)",
          "-webkit-background-clip": "text",
          "-webkit-text-fill-color": "transparent",
          "background-clip": "text",
          "font-weight": "600",
        },
        ".verification-glow": {
          filter: "drop-shadow(0 0 4px currentColor)",
        },
        ".post-action-btn": {
          transition: "all 0.2s ease",
          "&:hover": {
            transform: "scale(1.05)",
          },
          "&:active": {
            transform: "scale(0.95)",
          },
        },
        ".creator-card": {
          transition: "all 0.3s ease",
          "&:hover": {
            transform: "translateY(-2px)",
            "box-shadow": "0 8px 25px rgba(0, 0, 0, 0.1)",
          },
        },
        ".custom-scrollbar": {
          "&::-webkit-scrollbar": {
            width: "6px",
          },
          "&::-webkit-scrollbar-track": {
            background: "hsl(var(--muted))",
            "border-radius": "3px",
          },
          "&::-webkit-scrollbar-thumb": {
            background: "hsl(var(--muted-foreground) / 0.3)",
            "border-radius": "3px",
          },
          "&::-webkit-scrollbar-thumb:hover": {
            background: "hsl(var(--muted-foreground) / 0.5)",
          },
        },
      };
      addUtilities(newUtilities);
    },
  ],
} satisfies Config;

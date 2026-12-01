import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "cursor-pointer text-center inline-flex items-center justify-center gap-2 whitespace-nowrap font-bold transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-button-default text-white border-b-[5px] border-brand-primary",
        destructive:
          "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
        outline:
          "border border-input bg-transparent shadow-sm hover:bg-brand-primary-dark hover:text-brand-primary",
        // Peninsula brand variants. These names match the Freestyle
        // `buttonStyle` tokens and the Sanity `button.variant` list, so a
        // value coming from the CMS resolves here as well as in ButtonLink.
        accent:
          "border-2 border-brand-accent bg-brand-accent text-brand-primary-dark rounded-full hover:bg-transparent hover:text-brand-accent transition-colors",
        primary:
          "border-2 border-brand-primary bg-brand-primary text-white rounded-full hover:bg-brand-primary-dark hover:border-brand-primary-dark transition-colors",
        outlinePrimary:
          "border-2 border-brand-primary text-brand-primary bg-transparent rounded-full hover:bg-brand-primary hover:text-white transition-colors",
        white:
          "border-2 border-white/80 text-white bg-transparent rounded-full hover:bg-white hover:text-brand-primary-dark transition-colors",
        // Legacy aliases kept so the template's existing hardcoded call sites
        // (contact form, subscribe, portable-text buttons) stay styled.
        "outline-orange":
          "border-2 border-brand-primary text-brand-primary bg-transparent rounded-full hover:bg-brand-primary hover:text-white transition-colors",
        "outline-light":
          "border-2 border-white/80 text-white bg-transparent rounded-full hover:bg-white hover:text-brand-primary-dark transition-colors",
        secondary:
          "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "md:h-11 h-9 px-8 py-2 text-[15px] md:text-[16px]",
        sm: "h-8 px-3 text-[13px]",
        lg: "h-10 px-8 text-[20px]",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

// Define the Arrow icon component with customizable styling
const ArrowIcon = ({ className, color = "white", ...props }) => (
  <svg
    width="11"
    height="17"
    viewBox="0 0 11 17"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    {...props}
  >
    <path
      d="M2.40479 2L8.80975 8.40497L2.40479 14.8099"
      stroke={color}
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const Button = React.forwardRef(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      withIcon = false,
      iconProps = {},
      children,
      ...props
    },
    ref,
  ) => {
    const Comp = asChild ? Slot : "button";

    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      >
        {children}
        {withIcon && <ArrowIcon {...iconProps} />}
      </Comp>
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants, ArrowIcon };

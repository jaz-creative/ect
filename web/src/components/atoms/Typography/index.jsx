import { clsx } from "clsx";

// Typography components using comprehensive typography system
// Styles defined in globals.css with responsive breakpoints

export const H1 = ({ className, children, ...props }) => (
  <h1 className={clsx("text-h1", className)} {...props}>
    {children}
  </h1>
);

export const H2 = ({ className, children, ...props }) => (
  <h2 className={clsx("text-h2", className)} {...props}>
    {children}
  </h2>
);

export const H3 = ({ className, children, ...props }) => (
  <h3 className={clsx("text-h3", className)} {...props}>
    {children}
  </h3>
);

export const H4 = ({ className, children, ...props }) => (
  <h4 className={clsx("text-h4", className)} {...props}>
    {children}
  </h4>
);

export const H5 = ({ className, children, ...props }) => (
  <h5 className={clsx("text-h5", className)} {...props}>
    {children}
  </h5>
);

export const H6 = ({ className, children, ...props }) => (
  <h6 className={clsx("text-h6", className)} {...props}>
    {children}
  </h6>
);

export const P = ({ className, children, ...props }) => (
  <p className={clsx("text-body", className)} {...props}>
    {children}
  </p>
);

export const Small = ({ className, children, ...props }) => (
  <small className={clsx("text-small", className)} {...props}>
    {children}
  </small>
);

export const Large = ({ className, children, ...props }) => (
  <span className={clsx("text-large", className)} {...props}>
    {children}
  </span>
);

export const Caption = ({ className, children, ...props }) => (
  <span className={clsx("text-caption", className)} {...props}>
    {children}
  </span>
);

export const NavigationText = ({ className, children, ...props }) => (
  <span className={clsx("text-nav text-white", className)} {...props}>
    {children}
  </span>
);

export const ButtonText = ({ className, children, ...props }) => (
  <span className={clsx("text-button", className)} {...props}>
    {children}
  </span>
);

export const Label = ({ className, children, ...props }) => (
  <label className={clsx("text-label", className)} {...props}>
    {children}
  </label>
);

export const InputText = ({ className, children, ...props }) => (
  <span className={clsx("text-input", className)} {...props}>
    {children}
  </span>
);

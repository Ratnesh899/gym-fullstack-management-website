export default function Button({ children, variant = "primary", size = "md", loading, disabled, className = "", ...props }) {
  const variants = {
    primary: "btn-primary",
    secondary: "btn-secondary",
    ghost: "btn-ghost",
    outline: "btn-outline",
    error: "btn-error",
  };

  const sizes = {
    sm: "btn-sm",
    md: "",
    lg: "btn-lg",
    xs: "btn-xs",
  };

  return (
    <button
      className={`btn ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <span className="loading loading-spinner loading-xs" />}
      {children}
    </button>
  );
}

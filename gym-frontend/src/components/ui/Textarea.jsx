import { forwardRef } from "react";

const Textarea = forwardRef(({ label, error, ...props }, ref) => {
  return (
    <div className="form-control">
      {label && (
        <label className="label">
          <span className="label-text font-medium">{label}</span>
        </label>
      )}
      <textarea
        ref={ref}
        className={`textarea textarea-bordered ${error ? "textarea-error" : ""}`}
        {...props}
      />
      {error && (
        <label className="label">
          <span className="label-text-alt text-error">{error}</span>
        </label>
      )}
    </div>
  );
});

Textarea.displayName = "Textarea";
export default Textarea;

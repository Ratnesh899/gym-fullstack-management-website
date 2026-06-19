import { forwardRef } from "react";

const Select = forwardRef(({ label, error, options = [], placeholder, ...props }, ref) => {
  return (
    <div className="form-control">
      {label && (
        <label className="label">
          <span className="label-text font-medium">{label}</span>
        </label>
      )}
      <select
        ref={ref}
        className={`select select-bordered ${error ? "select-error" : ""}`}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && (
        <label className="label">
          <span className="label-text-alt text-error">{error}</span>
        </label>
      )}
    </div>
  );
});

Select.displayName = "Select";
export default Select;

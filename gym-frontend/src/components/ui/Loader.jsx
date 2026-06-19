export default function Loader({ size = "md" }) {
  const sizes = { sm: "loading-sm", md: "loading-md", lg: "loading-lg" };

  return (
    <div className="flex justify-center items-center py-20">
      <span className={`loading loading-spinner loading-${sizes[size] || sizes.md} text-primary`} />
    </div>
  );
}

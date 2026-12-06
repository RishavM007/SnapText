import Image from "next/image";
import Link from "next/link";

export default function BrandMark({
  href = "/",
  className = "",
  eager = false,
  imageClassName = "",
  variant = "gradient",
  onClick,
}: {
  href?: string;
  className?: string;
  eager?: boolean;
  imageClassName?: string;
  variant?: "gradient" | "white";
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-label="SnapText home"
      className={`inline-flex items-center ${className}`}
    >
      <Image
        src={
          variant === "white"
            ? "/brand/snaptext-white.png"
            : "/brand/snaptext-gradient.png"
        }
        alt="SnapText"
        width={1299}
        height={301}
        loading={eager ? "eager" : "lazy"}
        className={`h-7 w-auto object-contain ${imageClassName}`}
      />
    </Link>
  );
}

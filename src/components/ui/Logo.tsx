import Image from "next/image";
import Link from "next/link";

export function Logo({ dark }: { dark?: boolean }) {
  return (
    <Link href="/" className="inline-flex items-center" aria-label="AlgoZenith SRMCEM Chapter home">
      <Image
        src={dark ? "/algozenith-banner-dark.svg" : "/algozenith-banner.svg"}
        alt="AlgoZenith SRMCEM Chapter"
        width={432}
        height={104}
        unoptimized
        className="h-11 w-auto"
      />
    </Link>
  );
}

export function Crest({ className = "h-auto w-16" }: { className?: string }) {
  return (
    <Image
      src="/srmcem.png"
      alt="Shri Ramswaroop Memorial College of Engineering and Management, Lucknow"
      width={225}
      height={223}
      unoptimized
      className={className}
    />
  );
}

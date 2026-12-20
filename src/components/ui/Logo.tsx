import Image from "next/image";
import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="inline-flex bg-black" aria-label="AlgoZenith SRMCEM Chapter home">
      <Image src="/algozenith-logo.webp" alt="AlgoZenith SRMCEM Chapter" width={692} height={164} unoptimized className="h-auto w-48" />
    </Link>
  );
}

export function Crest() {
  return <Image src="/srmcem.jpeg" alt="Shri Ramswaroop Memorial College of Engineering and Management, Lucknow" width={225} height={223} unoptimized className="h-auto w-16" />;
}

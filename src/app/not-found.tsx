import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";

export default function NotFound() {
  return (
    <Container className="py-28 text-center">
      <h1 className="text-5xl font-extrabold">Page not found</h1>
      <p className="mx-auto mt-4 max-w-md text-slate-600">The page you are looking for does not exist or has moved.</p>
      <div className="mt-8 flex justify-center"><ButtonLink href="/">Back to home</ButtonLink></div>
    </Container>
  );
}

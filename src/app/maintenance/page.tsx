import { Container } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { fetchRows } from "@/lib/data";

export const metadata = { title: "Maintenance", robots: { index: false } };

export default async function Maintenance() {
  const { rows } = await fetchRows<{ value: string }>("site_settings", { eq: { key: "maintenance_message" } });
  return (
    <Container className="space-y-5 py-20 text-center">
      <h1 className="text-4xl font-bold">We’ll be back soon</h1>
      <p>{rows[0]?.value || "The chapter is updating the website. Please try again later."}</p>
      <ButtonLink href="/">Check again</ButtonLink>
      <ButtonLink variant="secondary" href="/admin/login">Organizer login</ButtonLink>
    </Container>
  );
}

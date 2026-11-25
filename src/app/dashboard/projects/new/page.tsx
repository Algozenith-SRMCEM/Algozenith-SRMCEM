import type { Metadata } from "next";
import { ProjectForm } from "@/features/forms/ProjectForm";

export const metadata: Metadata = { title: "Submit a project", robots: { index: false } };

export default function NewProjectPage() {
  return (
    <div className="max-w-2xl">
      <h1 className="mb-2 text-3xl font-extrabold">Submit a project</h1>
      <p className="mb-6 text-sm text-slate-600">An admin reviews every project before it appears publicly.</p>
      <ProjectForm />
    </div>
  );
}

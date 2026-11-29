import { ImportClient } from "@/components/ImportClient";
import { listImportJobs } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function ImportPage() {
  const jobs = await listImportJobs();
  return (
    <div className="app-shell">
      <ImportClient initialJobs={jobs} />
    </div>
  );
}

import { AccountsClient } from "@/components/AccountsClient";
import { listAccounts, listGroups } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function AccountsPage() {
  const [accounts, groups] = await Promise.all([listAccounts(), listGroups()]);
  return (
    <div className="app-shell">
      <AccountsClient initialAccounts={accounts} groups={groups} />
    </div>
  );
}

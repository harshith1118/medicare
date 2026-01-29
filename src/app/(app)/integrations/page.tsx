import { AdoIntegrationCard } from "@/components/integrations/ado-integration-card";
import { JiraIntegrationCard } from "@/components/integrations/jira-integration-card";

export default function IntegrationsPage() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Integrations</h1>
        <p className="text-muted-foreground">
          Connect MediTestAI with your favorite enterprise tools.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <JiraIntegrationCard />
        <AdoIntegrationCard />
      </div>
    </div>
  );
}

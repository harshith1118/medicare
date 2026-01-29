import { FlaskConical } from "lucide-react";

export const Icons = {
  Logo: (props: React.SVGProps<SVGSVGElement>) => (
    <div className="flex items-center gap-2" {...props}>
      <FlaskConical className="h-6 w-6 text-primary" />
      <span className="text-lg font-bold text-primary">MediTestAI</span>
    </div>
  ),
};

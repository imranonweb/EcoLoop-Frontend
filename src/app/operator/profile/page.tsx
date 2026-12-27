import { ProfileSettingsCard } from "@/components/shared/ProfileSettingsCard";

export default function OperatorProfilePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F3D2E]">
          Operator Profile
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Keep your field contact details and operator avatar up to date.
        </p>
      </div>
      <ProfileSettingsCard />
    </div>
  );
}

import { ProfileSettingsCard } from "@/components/shared/ProfileSettingsCard";

export default function AdminProfilePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F3D2E]">
          Administrator Profile
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Update your display name, contact number, and profile avatar.
        </p>
      </div>
      <ProfileSettingsCard />
    </div>
  );
}

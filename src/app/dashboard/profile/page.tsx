import { ProfileSettingsCard } from "@/components/shared/ProfileSettingsCard";

export default function CustomerProfilePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F3D2E]">
          My Profile
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          View and update your personal details, phone number, default pickup
          address, and profile image.
        </p>
      </div>
      <ProfileSettingsCard />
    </div>
  );
}

import { ProfileForm } from "@/components/profile/profile-form";

export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Smart Profile Builder</h1>
        <p className="text-muted">Complete your profile to unlock eligibility & predictions</p>
      </div>
      <ProfileForm />
    </div>
  );
}

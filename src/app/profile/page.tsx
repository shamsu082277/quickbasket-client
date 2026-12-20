import { ProfileView, ProtectedRoute } from "@/features/auth";

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <ProfileView />
    </ProtectedRoute>
  );
}

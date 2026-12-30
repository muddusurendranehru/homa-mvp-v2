import { Suspense } from "react";
import VolunteerCertificate from "@/components/VolunteerCertificate";

export const metadata = {
  title: "Health Volunteer Certificate | HOMA Healthcare Center",
};

export default function VolunteerCertificatePage() {
  return (
    <Suspense fallback={null}>
      <VolunteerCertificate />
    </Suspense>
  );
}

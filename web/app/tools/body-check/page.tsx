import { Metadata } from "next";
import BodyCheck from "@/components/BodyCheck";

export const metadata: Metadata = {
  title: "HOMA Body Check: Measure. Know. Act. | Dr. Muddu HOMA Gachibowli",
  description:
    "Free body check for BMI, waist, muscle, grip, HOMA-IR and TyG. Nothing is saved. Screening only. Dr. Muddu Surendra Nehru, MD, Hyderabad.",
};

export default function BodyCheckPage() {
  return <BodyCheck />;
}

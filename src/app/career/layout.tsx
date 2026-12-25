import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/career",
  title: "AI Career Gap Analyser",
  description:
    "Compare your skills or CV with UK AI and machine learning jobs. See your skill gaps and get a 90-day plan.",
});

export default function CareerLayout({ children }: { children: React.ReactNode }) {
  return children;
}

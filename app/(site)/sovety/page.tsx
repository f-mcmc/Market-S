import { BlogArchive } from "@/components/blog/BlogArchive";

export const metadata = {
  title: "Советы - BuildMart",
};

export default function SovetyCategoryPage() {
  return <BlogArchive category="sovety" page={1} basePath="/sovety" />;
}

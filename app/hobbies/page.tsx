import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { HobbyCard } from "@/components/hobbies/HobbyCard";
import site from "@/content/site";
import hobbies from "@/content/hobbies";

export const metadata: Metadata = {
  title: site.hobbiesHeading,
  description: site.hobbiesIntro,
  alternates: { canonical: "/hobbies" },
  openGraph: { type: "website" },
};

export default function HobbiesPage() {
  return (
    <main id="main" className="py-16 md:py-24">
      <Container>
        <h1 className="text-[2rem] md:text-5xl font-heading font-extrabold tracking-tight">
          {site.hobbiesHeading}
        </h1>
        <p className="mt-3 max-w-xl text-base text-foreground-secondary">{site.hobbiesIntro}</p>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {hobbies.map((hobby) => (
            <HobbyCard key={hobby.name} hobby={hobby} />
          ))}
        </div>
      </Container>
    </main>
  );
}

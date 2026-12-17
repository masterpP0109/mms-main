import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getProject } from "@/lib/get-project";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";
import { PROJECTS_ENABLED } from "@/lib/site-flags";
import { InteractiveGalleryGrid } from "@/app/components/ImageLightbox";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  if (!PROJECTS_ENABLED) return { title: "Project not found | MMS" };
  const item = await getProject((await params).slug);
  return item
    ? { title: item.seoTitle || `${item.title} | MMS Projects`, description: item.seoDescription || item.description }
    : { title: "Project not found | MMS" };
}

export default async function ProjectDetail({ params }: Props) {
  if (!PROJECTS_ENABLED) notFound();
  const project = await getProject((await params).slug);
  if (!project) notFound();

  const galleryItems = project.gallery.map((src, index) => ({
    src,
    alt: project.galleryAlts[index] || `${project.title} detail ${index + 1}`,
    caption: `${project.title} — Photo ${index + 1}`,
  }));

  const lightboxItems = [
    { src: project.heroImage, alt: project.heroAlt || project.title, caption: project.title },
    ...galleryItems,
  ];

  return (
    <div className="min-h-screen bg-[#e4e4e4] text-[#050507]">
      <Navbar />
      <main>
        <section className="relative min-h-[72vh] overflow-hidden pt-28 bg-black">
          <Image
            src={project.heroImage}
            alt={project.heroAlt || project.title}
            fill
            sizes="100vw"
            preload
            className="object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-[#050507]/40 to-black/35" />
          <div className="relative z-10 mx-auto flex min-h-[62vh] max-w-[1400px] flex-col justify-end px-6 pb-16 sm:px-10 lg:px-16">
            <Link href="/projects" className="mb-8 flex items-center gap-2 text-xs uppercase tracking-widest text-brand-accent">
              <ArrowLeft className="h-4 w-4" />
              All projects
            </Link>
            <div className="flex gap-3 text-xs uppercase tracking-[.25em] text-brand-accent">
              <span>{project.category}</span>
              <span className="text-white/45">{project.year}</span>
            </div>
            <h1 className="mt-4 max-w-4xl text-4xl font-semibold text-white sm:text-6xl lg:text-7xl">{project.title}</h1>
          </div>
        </section>
        <section className="mx-auto max-w-[1400px] px-6 py-20 sm:px-10 lg:px-16">
          <div className="grid gap-12 lg:grid-cols-[.75fr_1.25fr]">
            <div>
              <p className="text-xs uppercase tracking-[.3em] text-[#7f141f] font-semibold">The project</p>
              <p className="mt-5 text-lg leading-8 text-[#050507]/90">{project.description}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[#050507]/15 bg-[#efefef] px-3 py-1.5 text-xs font-medium text-[#7f141f]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <Link href="/contact" className="mms-button mt-8 inline-flex items-center px-7 py-3 text-sm font-semibold">
                Start a similar project
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </div>
            <InteractiveGalleryGrid items={galleryItems} lightboxItems={lightboxItems} variant="project" />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

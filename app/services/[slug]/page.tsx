import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle } from "lucide-react";
import { getService } from "@/lib/get-service";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";
import { InteractiveGalleryGrid } from "@/app/components/ImageLightbox";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = await getService((await params).slug);
  return item
    ? { title: item.seoTitle || `${item.title} | MMS`, description: item.seoDescription || item.description }
    : { title: "Service not found | MMS" };
}

export default async function ServiceDetail({ params }: Props) {
  const service = await getService((await params).slug);
  if (!service) notFound();

  const galleryItems = service.gallery.map((src, index) => ({
    src,
    alt: service.galleryAlts[index] || `${service.title} ${index + 1}`,
    caption: `${service.title} — Photo ${index + 1}`,
  }));

  const lightboxItems = [
    { src: service.heroImage, alt: service.heroAlt || service.title, caption: service.title },
    ...galleryItems,
  ];

  return (
    <div className="min-h-screen bg-[#e4e4e4] text-[#050507]">
      <Navbar />
      <main>
        <section className="relative min-h-[68vh] overflow-hidden pt-28 bg-black">
          <Image
            src={service.heroImage}
            alt={service.heroAlt || service.title}
            fill
            sizes="100vw"
            preload
            className="object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-[#050507]/45 to-black/35" />
          <div className="relative z-10 mx-auto flex min-h-[58vh] max-w-[1400px] flex-col justify-end px-6 pb-16 sm:px-10 lg:px-16">
            <Link href="/services" className="mb-8 flex items-center gap-2 text-xs uppercase tracking-widest text-brand-accent">
              <ArrowLeft className="h-4 w-4" />
              All services
            </Link>
            <span className="text-xs uppercase tracking-[.35em] text-brand-accent">{service.category}</span>
            <h1 className="mt-4 max-w-4xl text-4xl font-semibold text-white sm:text-6xl lg:text-7xl">{service.title}</h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-brand-foreground/80">{service.description}</p>
          </div>
        </section>
        <section className="mx-auto grid max-w-[1400px] gap-12 px-6 py-20 sm:px-10 lg:grid-cols-[.8fr_1.2fr] lg:px-16">
          <div data-reveal="left">
            <p className="text-xs uppercase tracking-[.3em] text-[#7f141f] font-semibold">What&apos;s included</p>
            <div data-stagger className="mt-6 space-y-4">
              {service.features.map((feature) => (
                <div
                  key={feature}
                  className="flex items-center gap-3 rounded-xl border border-[#050507]/12 bg-[#efefef] p-4 text-[#050507] font-medium"
                >
                  <CheckCircle className="h-5 w-5 text-[#7f141f]" />
                  <span>{feature}</span>
                </div>
              ))}
            </div>
            <Link
              data-lead-cta
              href={`/contact?service=${encodeURIComponent(service.title)}&origin=${encodeURIComponent(`/services/${service.slug}`)}`}
              className="mms-button mt-8 inline-flex items-center px-7 py-3 text-sm font-semibold"
            >
              {service.ctaLabel}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </div>
          <InteractiveGalleryGrid items={galleryItems} lightboxItems={lightboxItems} variant="service" />
        </section>
      </main>
      <Footer />
    </div>
  );
}

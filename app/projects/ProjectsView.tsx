"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, X, ZoomIn } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useModalFocus } from "../components/useModalFocus";
import ImageLightbox, { deduplicateLightboxItems, type LightboxItem } from "../components/ImageLightbox";

const primaryButton = "mms-button group";


import type { ProjectCardData } from "@/lib/content-types";
type Category = string;



const categories: Category[] = ["All", "Conference", "Wedding", "Brand", "Immersive"];

export default function ProjectsView({ projects }: { projects: ProjectCardData[] }) {
  const [active, setActive] = useState<Category>("All");
  const [showAll, setShowAll] = useState(false);
  const [selected, setSelected] = useState<typeof projects[0] | null>(null);
  const [lightbox, setLightbox] = useState<{ items: LightboxItem[]; index: number } | null>(null);
  const allFiltered = active === "All" ? projects : projects.filter((p) => p.category === active);
  const displayed = showAll ? allFiltered : allFiltered.slice(0, 6);

  const modalRef = useRef<HTMLDivElement>(null);
  useModalFocus(selected !== null && lightbox === null, modalRef, () => setSelected(null));

  const openProjectLightbox = (p: typeof projects[0], targetSrc: string) => {
    const pool = deduplicateLightboxItems([
      { src: p.image, alt: p.heroAlt || p.title, caption: p.title },
      ...p.images.map((img, i) => ({
        src: img,
        alt: p.galleryAlts?.[i] || `${p.title} detail ${i + 1}`,
        caption: `${p.title} — Photo ${i + 1}`,
      })),
    ]);
    const idx = pool.findIndex((item) => item.src === targetSrc);
    setLightbox({ items: pool, index: idx >= 0 ? idx : 0 });
  };

  const photoStripItems: LightboxItem[] = [
    { src: "/mms/DSC_7550.jpg", alt: "MMS production highlight 1" },
    { src: "/mms/DSC_1821.jpg", alt: "MMS production highlight 2" },
    { src: "/mms/DSC_2475.jpg", alt: "MMS production highlight 3" },
    { src: "/mms/DSC_7551.jpg", alt: "MMS production highlight 4" },
    { src: "/mms/AllanLinda-31.jpg", alt: "MMS production highlight 5" },
  ];

  return (
    <div className="min-h-screen bg-[#e4e4e4] text-[#050507] font-sans">
      <Navbar />

      {/* Hero */}
      <section className="relative min-h-[60vh] flex items-end overflow-hidden bg-black pt-28 pb-12">
        <div className="absolute inset-0 z-0">
          <Image src="/mms/DSC_9244.jpg" alt="MMS Projects" fill sizes="100vw" className="object-cover object-center" style={{ opacity: 0.5 }} preload />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-[#050507]/50 to-[#050507]/10 z-10" />
        <div className="relative z-20 max-w-[1400px] mx-auto mms-gutter w-full">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="max-w-2xl space-y-5">
            <span className="text-[10px] tracking-[0.4em] text-brand-accent uppercase font-bold block font-heading">Our Featured Work</span>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-semibold text-white font-heading">
              Stories That Became Memories
            </h1>
            <p className="text-sm md:text-base text-brand-foreground/75 font-light leading-relaxed">
              A selection of weddings, corporate productions and immersive experiences brought to life through cinematic storytelling.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Filter */}
      <div className="sticky top-[72px] z-30 bg-[#e4e4e4]/95 backdrop-blur-md border-b border-[#050507]/12 py-4">
        <div className="max-w-[1400px] mx-auto mms-gutter flex items-center gap-3 overflow-x-auto scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => { setActive(cat); setShowAll(false); }}
              className={`shrink-0 px-5 py-2 rounded-full text-[10px] uppercase tracking-[0.2em] font-semibold transition-all duration-300 cursor-pointer ${
                active === cat
                  ? "bg-[#981b28] text-white shadow-sm"
                  : "border border-[#050507]/20 text-[#050507]/75 hover:border-[#7f141f] hover:text-[#7f141f]"
              }`}
            >
              {cat}
            </button>
          ))}
          <span className="ml-auto text-[10px] text-[#050507]/65 font-medium pl-4 border-l border-[#050507]/15 shrink-0">{allFiltered.length} projects</span>
        </div>
      </div>

      {/* Grid — each card has a primary image + two small sub-images */}
      <section className="py-14 md:py-20 max-w-[1400px] mx-auto mms-gutter">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {displayed.map((project, idx) => (
            <motion.div
              key={project.title}
              layout
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, delay: (idx % 3) * 0.08 }}
              className="group bg-[#efefef] rounded-3xl border border-[#050507]/12 shadow-sm overflow-hidden hover:border-[#7f141f]/40 transition-all duration-300 cursor-pointer"
              role="button"
              tabIndex={0}
              aria-label={`Preview ${project.title}`}
              onKeyDown={(event) => { if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); setSelected(project); } }}
              onClick={() => setSelected(project)}
            >
              {/* Primary image */}
              <div className="relative aspect-[4/3] overflow-hidden">
                <Image
                  src={project.image}
                  alt={project.heroAlt || project.title}
                  fill sizes="(max-width:767px) 100vw, (max-width:1279px) 50vw, 33vw"
                  className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-[#050507]/25 to-transparent" />
                <div className="absolute top-4 left-4">
                  <span className="text-[9px] uppercase tracking-[0.2em] bg-black/50 backdrop-blur-sm text-brand-accent border border-brand-accent/25 px-2.5 py-1 rounded-full">
                    {project.category}
                  </span>
                </div>
                <div className="absolute top-4 right-4">
                  <span className="text-[9px] text-white/50 font-mono">{project.year}</span>
                </div>
              </div>

              {/* Two secondary thumbnails */}
              <div className="grid grid-cols-2 gap-1 px-1 pt-1">
                {project.images.map((img, i) => (
                  <div key={i} className="relative aspect-[16/9] overflow-hidden rounded-lg">
                    <Image src={img} alt={`${project.title} detail ${i + 1}`} fill sizes="(max-width:767px) 50vw, (max-width:1279px) 25vw, 17vw" className="object-cover object-center transition-transform duration-500 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-[#050507]/20" />
                  </div>
                ))}
              </div>

              {/* Content */}
              <div className="p-6 space-y-3">
                <h3 className="text-lg font-semibold text-[#050507] font-heading">{project.title}</h3>
                <p className="text-xs text-[#050507]/85 leading-relaxed font-normal">{project.desc}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {project.tags.map((tag) => (
                    <span key={tag} className="text-[9px] uppercase tracking-[0.15em] bg-[#7f141f]/10 text-[#7f141f] font-medium border border-[#7f141f]/20 px-2.5 py-1 rounded-full">
                      {tag}
                    </span>
                  ))}
                </div>
                <Link
                  href={`/projects/${project.slug}`}
                  onClick={(event) => event.stopPropagation()}
                  className="inline-flex items-center gap-2 pt-2 text-[10px] uppercase tracking-[0.2em] text-[#7f141f] font-semibold hover:text-[#b8161d] transition-colors"
                >
                  View case study <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>

        {allFiltered.length > 6 && !showAll && (
          <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
            <span className="text-xs text-[#050507]/75 font-medium">
              Showing {displayed.length} of {allFiltered.length} projects
            </span>
            <button
              type="button"
              onClick={() => setShowAll(true)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#7f141f]/35 text-[#050507] text-[11px] uppercase tracking-[0.18em] font-semibold hover:border-[#7f141f] hover:bg-[#7f141f] hover:text-white transition-all duration-300 cursor-pointer"
            >
              View More Projects
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </section>

      {/* Full-bleed image strip */}
      <section className="overflow-hidden border-y border-[#050507]/12">
        <div className="photo-strip flex h-48 md:h-64">
          {photoStripItems.map((item, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setLightbox({ items: photoStripItems, index: i })}
              aria-label={`View ${item.alt}`}
              className="group relative flex-1 overflow-hidden cursor-pointer"
            >
              <Image src={item.src} alt={item.alt} fill sizes="(max-width:639px) 50vw, 20vw" className="object-cover object-center group-hover:scale-105 transition-transform duration-700" />
            </button>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-[#e4e4e4]">
        <div className="max-w-[1400px] mx-auto mms-gutter">
          <div data-stagger className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { number: "50+", label: "Events Produced" },
              { number: "200+", label: "Hours of Film Delivered" },
              { number: "30+", label: "Institutional Clients" },
              { number: "5★", label: "Average Client Rating" },
            ].map((stat) => (
              <div key={stat.label} className="space-y-2">
                <p className="text-3xl md:text-4xl font-semibold text-[#7f141f] font-heading">{stat.number}</p>
                <p className="text-xs uppercase tracking-[0.15em] text-[#050507]/80 font-medium">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image src="/mms/Zambia-Zimbabwe-Victoria-Falls-Impressive-View-1.jpg" alt="" fill sizes="100vw" className="object-cover object-center opacity-30" />
          <div className="absolute inset-0 bg-[#050507]/80" />
        </div>
        <div data-reveal="scale" className="relative z-10 max-w-[700px] mx-auto px-6 text-center space-y-6">
            <span className="text-[10px] tracking-[0.4em] text-brand-accent uppercase font-semibold block font-heading">Start Your Project</span>
            <h2 className="text-3xl md:text-4xl font-semibold text-white font-heading">Your story deserves to be told beautifully.</h2>
          <p className="text-sm text-brand-foreground/60 font-light leading-relaxed">Let&apos;s discuss your vision and build something worth remembering.</p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link data-lead-cta href="/contact" className={`${primaryButton} px-8 py-3.5 text-[11px] uppercase tracking-[0.18em]`}>
              <span className="relative z-10">Start a Project</span>
              <ArrowRight className="relative z-10 ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <Link href="/services" className="inline-flex items-center px-8 py-3.5 rounded-full border border-brand-accent/30 text-brand-foreground/80 text-[11px] uppercase tracking-[0.18em] hover:border-brand-accent hover:text-white transition-all duration-300">
              Explore Services
            </Link>
          </div>
        </div>
      </section>

      {/* Project detail modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            key="project-detail"
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="detail-overlay fixed inset-0 z-[200] flex items-center justify-center bg-black/92 backdrop-blur-lg"
            onClick={() => setSelected(null)}
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="modal-close absolute z-10 w-11 h-11 rounded-full bg-white/10 hover:bg-brand-accent hover:text-[#050507] text-white flex items-center justify-center transition-all duration-300"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>

            <motion.div
              key={selected.title}
              initial={{ opacity: 0, scale: 0.96, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 20 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl detail-panel overflow-y-auto glass-panel rounded-3xl border border-brand-accent/20 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => openProjectLightbox(selected, selected.image)}
                aria-label={`View ${selected.heroAlt || selected.title} full screen`}
                className="group relative block w-full aspect-[16/9] overflow-hidden rounded-t-3xl text-left cursor-pointer"
              >
                <Image src={selected.image} alt={selected.heroAlt || selected.title} fill sizes="(max-width:960px) 100vw, 896px" className="object-cover object-center" />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050507]/80 via-transparent to-transparent" />
                <div className="pointer-events-none absolute top-4 left-4 flex items-center gap-3">
                  <span className="text-[9px] uppercase tracking-[0.2em] bg-black/55 backdrop-blur-sm text-brand-accent border border-brand-accent/25 px-3 py-1.5 rounded-full">
                    {selected.category}
                  </span>
                  <span className="text-[9px] text-white/60 font-mono">{selected.year}</span>
                </div>
                <span className="pointer-events-none absolute bottom-4 right-4 z-20 opacity-80 group-hover:opacity-100 inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/90 text-[#050507] shadow">
                  <ZoomIn className="w-4 h-4" aria-hidden="true" />
                </span>
              </button>

              <div className="p-5 sm:p-9 space-y-5">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-semibold text-white font-heading">{selected.title}</h2>
                </div>
                <p className="text-sm text-brand-foreground/70 leading-relaxed font-light">{selected.desc}</p>

                <div className="flex flex-wrap gap-2">
                  {selected.tags.map((tag) => (
                    <span key={tag} className="text-[9px] uppercase tracking-[0.15em] bg-brand-accent/10 text-brand-foreground/70 border border-brand-accent/15 px-2.5 py-1 rounded-full">
                      {tag}
                    </span>
                  ))}
                </div>

                {selected.images.length > 0 && (
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    {selected.images.map((img, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => openProjectLightbox(selected, img)}
                        aria-label={`View ${selected.title} detail ${i + 1}`}
                        className="group relative aspect-[16/9] overflow-hidden rounded-xl border border-brand-accent/10 cursor-pointer"
                      >
                        <Image src={img} alt={`${selected.title} detail ${i + 1}`} fill sizes="(max-width:960px) 50vw, 448px" className="object-cover object-center transition-transform duration-500 group-hover:scale-105" />
                        <div className="pointer-events-none absolute inset-0 bg-[#050507]/20 group-hover:bg-[#050507]/30 transition-colors flex items-end justify-end p-2">
                          <span className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center justify-center w-7 h-7 rounded-full bg-white/90 text-[#050507] shadow">
                            <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-3">
                  <Link href={`/projects/${selected.slug}`} className="px-6 py-3 rounded-full border border-brand-accent/30 text-brand-foreground/80 text-[11px] uppercase tracking-[0.18em] hover:border-brand-accent hover:text-white transition-all duration-300">
                    Full case study
                  </Link>
                  <Link href="/contact" className={`${primaryButton} px-6 py-3 text-[11px] uppercase tracking-[0.18em] inline-flex items-center`}>
                    <span className="relative z-10">Start a Project</span>
                    <ArrowRight className="relative z-10 ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    className="px-6 py-3 rounded-full border border-brand-accent/30 text-brand-foreground/80 text-[11px] uppercase tracking-[0.18em] hover:border-brand-accent hover:text-white transition-all duration-300"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ImageLightbox
        items={lightbox?.items ?? []}
        activeIndex={lightbox?.index ?? null}
        onClose={() => setLightbox(null)}
        onChangeIndex={(index) => setLightbox((prev) => (prev ? { ...prev, index } : null))}
      />

      <Footer />
    </div>
  );
}

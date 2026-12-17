"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Globe, MessageSquare, Video, Camera, Megaphone, ArrowRight, X, Sparkles, ZoomIn
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useModalFocus } from "../components/useModalFocus";
import { serviceFeatureIcons } from "@/lib/service-icons";
import type { ServiceCardData } from "@/lib/content-types";
import WeddingsFeature from "../components/services/WeddingsFeature";
import FitImage from "../components/FitImage";
import ImageLightbox, { deduplicateLightboxItems, type LightboxItem } from "../components/ImageLightbox";

const primaryButton = "mms-button group";

const addOns = [
  { icon: Camera,       label: "Drone Cinematography",  img: "/services%20images/Drone%20Services.jpg",          desc: "Discuss aerial photography and video for events, venues and promotional stories, subject to location, weather and permissions." },
  { icon: Sparkles,     label: "Cold Sparks",            img: "/mms/LCG SPITFIRE Cold Spark Machine Package (2x Spitfire w_ Case & Granules).jpg", desc: "Cold spark pyrotechnic effects for grand entrances, finales and photo moments without open flame." },
  { icon: Globe,        label: "360° Booth",             img: "/mms/WhatsApp%20Image%202026-01-12%20at%204.20.30%20PM.jpeg", desc: "Interactive 360-degree photo and video booths for guest engagement and shareable content." },
  { icon: MessageSquare,label: "Podcast Production",     img: "/mms/IMG_9198.jpeg",          desc: "On-location podcast capture with multi-track audio and professional editing." },
  { icon: Megaphone,    label: "Social Media Packages",  img: "/mms/DSC_2505.jpg",           desc: "Edited reels, clips and graphics delivered for immediate post-event publishing." },
  { icon: Video,        label: "Low-lying cloud machine", img: "/mms/DSC_3908.jpg",           desc: "Low-lying cloud effects that drift across the floor for dramatic entrances, first dances and memorable event moments." },
];

export default function ServicesView({ catalog }: { catalog: ServiceCardData[] }) {
  const services = catalog.map(service => ({ ...service, items: service.features.map(label => ({ label, icon: serviceFeatureIcons[service.slug]?.[label] ?? Camera })) }));
  const [selected, setSelected] = useState<typeof services[0] | null>(null);
  const [lightbox, setLightbox] = useState<{ items: LightboxItem[]; index: number } | null>(null);

  const modalRef = useRef<HTMLDivElement>(null);
  useModalFocus(selected !== null && lightbox === null, modalRef, () => setSelected(null));

  const open = (s: typeof services[0]) => setSelected(s);
  const close = () => setSelected(null);

  const openServiceLightbox = (s: typeof services[0], targetSrc: string) => {
    const pool = deduplicateLightboxItems([
      { src: s.image, alt: s.heroAlt || s.title, caption: s.title },
      ...s.gallery.map((img, i) => ({
        src: img,
        alt: s.galleryAlts?.[i] || `${s.title} ${i + 1}`,
        caption: `${s.title} — Photo ${i + 1}`,
      })),
    ]);
    const idx = pool.findIndex((item) => item.src === targetSrc);
    setLightbox({ items: pool, index: idx >= 0 ? idx : 0 });
  };

  const openAddonLightbox = (targetSrc: string) => {
    const pool = deduplicateLightboxItems(
      addOns.map((a) => ({ src: a.img, alt: a.label, caption: `${a.label} — ${a.desc}` }))
    );
    const idx = pool.findIndex((item) => item.src === targetSrc);
    setLightbox({ items: pool, index: idx >= 0 ? idx : 0 });
  };

  return (
    <div className="min-h-screen bg-[#e4e4e4] text-[#050507] font-sans">
      <Navbar />

      {/* Hero */}
      <section className="relative min-h-[62vh] flex items-end overflow-hidden bg-black pt-28 pb-14">
        <div className="absolute inset-0 z-0">
          <Image src="/mms/DSC_7204.jpg" alt="MMS Services" fill sizes="100vw" className="object-cover object-center" style={{ opacity: 0.55 }} preload />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-[#050507]/55 to-[#050507]/20 z-10" />
        <div className="relative z-20 max-w-[1400px] mx-auto mms-gutter w-full">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="max-w-2xl space-y-5">
            <span className="text-base tracking-[0.4em] text-brand-accent uppercase font-bold block font-heading">What We Offer</span>
            <h1 className="text-5xl sm:text-6xl md:text-7xl font-semibold text-white font-heading leading-tight">Our Services</h1>
            <p className="text-lg md:text-xl text-brand-foreground/75 font-light leading-relaxed">
              End-to-end multimedia production crafted with creativity and precision — from conference AV to cinematic films and brand campaigns.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Services — alternating layout, each with 3-image gallery strip */}
      <section className="py-16 md:py-24 max-w-[1400px] mx-auto mms-gutter">
        <div className="space-y-14 sm:space-y-20 md:space-y-36">
          {services.map((service, idx) => (
            <motion.div
              key={service.title}
              initial={false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="space-y-6 lg:space-y-8 pt-10 border-t border-[#050507]/10 first:pt-0 first:border-t-0 lg:pt-0 lg:border-t-0"
            >
              <div
                className="group cursor-pointer"
                onClick={() => open(service)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault();
                    open(service);
                  }
                }}
                aria-label={`View details for ${service.title}`}
              >
              {/* Main grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12 lg:gap-20 items-center">
                 {/* Primary image (after text on mobile, alternating on desktop) */}
                <div className={`relative rounded-3xl overflow-hidden border border-[#050507]/10 aspect-[4/3] group bg-[#efefef] order-2 ${idx % 2 === 1 ? "lg:order-2" : "lg:order-1"}`}>
                  <FitImage
                    src={service.image}
                    alt={service.heroAlt || service.title}
                    sizes="(max-width:1023px) 100vw, 50vw"
                    className="transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute bottom-4 left-4 z-20">
                    <span className="text-xs uppercase tracking-[0.25em] bg-white/95 text-[#7f141f] border border-[#050507]/10 font-semibold shadow-sm px-3 py-1.5 rounded-full">
                      {service.tag}
                    </span>
                  </div>
                </div>

                {/* Text (first on mobile, alternating on desktop) */}
                <div className={`space-y-6 order-1 ${idx % 2 === 1 ? "lg:order-1" : "lg:order-2"}`}>
                  <h2 className="text-3xl md:text-5xl font-semibold text-[#050507] font-heading">{service.title}</h2>
                  <p className="text-lg text-[#050507]/85 leading-relaxed font-normal">{service.desc}</p>
                  <div data-stagger className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-5 gap-3 pt-2">
                    {service.items.map((item) => (
                      <div key={item.label} className="bg-[#efefef] flex flex-col items-center justify-center gap-2.5 min-h-[90px] rounded-2xl border border-[#050507]/12 hover:border-[#7f141f]/40 shadow-sm transition-all duration-300 text-center px-3">
                        <item.icon className="w-5 h-5 text-[#7f141f]" />
                        <span className="text-sm text-[#050507] font-semibold leading-tight">{item.label}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <Link href={`/services/${service.slug}`} onClick={(event) => event.stopPropagation()} className={`${primaryButton} px-7 py-3.5 text-xs uppercase tracking-[0.18em] inline-flex`}>
                      <span className="relative z-10">View service</span>
                      <ArrowRight className="relative z-10 ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </Link>
                    <Link href={service.href} onClick={(event) => event.stopPropagation()} className="inline-flex items-center px-7 py-3.5 rounded-full border border-[#7f141f]/35 text-[#050507] text-xs uppercase tracking-[0.18em] font-semibold hover:border-[#7f141f] hover:bg-[#7f141f] hover:text-white transition-all duration-300">
                      {service.cta}
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Service gallery thumbnail strip */}
            <div className={`grid gap-3 ${service.gallery.length === 4 ? "grid-cols-2 md:grid-cols-4" : "grid-cols-3"}`}>
              {service.gallery.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => openServiceLightbox(service, img)}
                  aria-label={`View ${service.galleryAlts?.[i] || `${service.title} ${i + 1}`}`}
                  className="relative aspect-[16/9] rounded-2xl overflow-hidden border border-[#050507]/12 group bg-[#efefef] flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#981b28] focus-visible:outline-offset-2"
                >
                  <FitImage src={img} alt={service.galleryAlts?.[i] || `${service.title} ${i + 1}`} sizes={service.gallery.length === 4 ? "(max-width:767px) 50vw, 25vw" : "33vw"} className="transition-transform duration-500 group-hover:scale-105" />
                  <div className="pointer-events-none absolute inset-0 bg-[#050507]/5 group-hover:bg-[#050507]/20 transition-colors duration-300 flex items-end justify-end p-2.5 z-20">
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/90 text-[#050507] shadow">
                      <ZoomIn className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </section>

    {/* Service detail modal */}
    <AnimatePresence>
      {selected && (
        <motion.div
          key="service-detail"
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
              onClick={() => openServiceLightbox(selected, selected.image)}
              aria-label={`View ${selected.heroAlt || selected.title} full screen`}
              className="group relative block w-full aspect-[16/9] overflow-hidden rounded-t-3xl bg-[#050507] text-left cursor-pointer"
            >
              <FitImage src={selected.image} alt={selected.heroAlt || selected.title} sizes="(max-width:960px) 100vw, 896px" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050507]/70 via-transparent to-transparent" />
              <div className="pointer-events-none absolute bottom-4 left-4 z-20">
                <span className="text-xs uppercase tracking-[0.25em] bg-brand-accent/20 text-brand-accent border border-brand-accent/30 px-3 py-1.5 rounded-full">
                  {selected.tag}
                </span>
              </div>
              <span className="pointer-events-none absolute bottom-4 right-4 z-20 opacity-80 group-hover:opacity-100 inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/90 text-[#050507] shadow">
                <ZoomIn className="w-4 h-4" aria-hidden="true" />
              </span>
            </button>

            <div className="p-5 sm:p-9 space-y-6">
              <h2 className="text-2xl sm:text-3xl font-semibold text-white font-heading">{selected.title}</h2>
              <p className="text-sm text-brand-foreground/70 leading-relaxed font-light">{selected.desc}</p>

              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-5 gap-3">
                {selected.items.map((item) => (
                  <div key={item.label} className="bg-[#050507] flex flex-col items-center justify-center gap-2.5 min-h-[90px] rounded-2xl border border-brand-accent/10 text-center px-3">
                    <item.icon className="w-5 h-5 text-brand-accent" />
                    <span className="text-sm text-white font-medium leading-tight">{item.label}</span>
                  </div>
                ))}
              </div>

              <div className={`grid gap-3 pt-2 ${selected.gallery.length === 4 ? "grid-cols-2 md:grid-cols-4" : "grid-cols-3"}`}>
                {selected.gallery.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => openServiceLightbox(selected, img)}
                    aria-label={`View ${selected.galleryAlts?.[i] || `${selected.title} ${i + 1}`}`}
                    className="group relative aspect-[16/9] overflow-hidden rounded-xl border border-brand-accent/10 bg-[#050507] cursor-pointer focus-visible:outline-2 focus-visible:outline-brand-accent"
                  >
                    <FitImage src={img} alt={selected.galleryAlts?.[i] || `${selected.title} ${i + 1}`} sizes="(max-width:960px) 33vw, 299px" className="transition-transform duration-500 group-hover:scale-105" />
                    <div className="pointer-events-none absolute inset-0 bg-[#050507]/15 group-hover:bg-[#050507]/30 transition-colors flex items-end justify-end p-2 z-20">
                      <span className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center justify-center w-7 h-7 rounded-full bg-white/90 text-[#050507] shadow">
                        <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-3">
                <Link href={`/services/${selected.slug}`} className="px-6 py-3 rounded-full border border-brand-accent/30 text-brand-foreground/80 text-[11px] uppercase tracking-[0.18em] hover:border-brand-accent hover:text-white transition-all duration-300">
                  Full details
                </Link>
                <Link href={selected.href} className={`${primaryButton} px-6 py-3 text-[11px] uppercase tracking-[0.18em] inline-flex items-center`}>
                  <span className="relative z-10">{selected.cta}</span>
                  <ArrowRight className="relative z-10 ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
                <button
                  type="button"
                  onClick={close}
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

    <div className="max-w-[1400px] mx-auto mms-gutter pb-20"><WeddingsFeature /></div>

    {/* Add-Ons — cards with image thumbnails */}
      <section className="py-20 bg-[#e4e4e4] border-t border-[#050507]/12">
        <div className="max-w-[1400px] mx-auto mms-gutter">
          <div data-reveal className="text-center mb-14">
            <span className="text-base tracking-[0.4em] text-[#7f141f] uppercase font-semibold block mb-3 font-heading">Optional Add-Ons</span>
            <h2 className="text-4xl md:text-5xl font-semibold text-[#050507] font-heading">Enhance Your Production</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {addOns.map((addon, idx) => (
              <motion.div
                key={addon.label}
                initial={false}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
                className="bg-[#efefef] rounded-2xl border border-[#050507]/12 shadow-sm overflow-hidden hover:border-[#7f141f]/40 transition-all duration-300 group"
              >
                {addon.label === "Drone Cinematography" ? <Link href="/services/drone" className="block rounded-2xl" aria-label="Explore Drone Services">
                  <div className="relative h-40 overflow-hidden bg-[#e4e4e4]"><FitImage src={addon.img} alt="Illustrative image of a drone" sizes="(max-width:639px) 100vw, 33vw" /></div>
                  <div className="p-5"><h3 className="text-lg font-semibold text-[#050507] mb-1.5">{addon.label}</h3><p className="text-base text-[#050507]/85 leading-relaxed">{addon.desc}</p><span className="inline-flex items-center gap-2 mt-4 text-[#7f141f] font-semibold text-sm">Explore Drone Services <ArrowRight size={16} aria-hidden="true" /></span></div>
                </Link> : <>
                <button
                  type="button"
                  onClick={() => openAddonLightbox(addon.img)}
                  aria-label={`View ${addon.label} image`}
                  className="relative block w-full h-40 overflow-hidden bg-[#e4e4e4] text-left cursor-pointer"
                >
                  <FitImage src={addon.img} alt={addon.label} sizes="(max-width:639px) 100vw, (max-width:1023px) 50vw, 33vw" className="transition-transform duration-500 group-hover:scale-105" />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050507] via-[#050507]/30 to-transparent" />
                  <div className="pointer-events-none absolute bottom-3 left-4">
                    <div className="w-10 h-10 rounded-full bg-brand-accent/20 flex items-center justify-center border border-brand-accent/25">
                      <addon.icon className="w-5 h-5 text-brand-accent" />
                    </div>
                  </div>
                  <span className="pointer-events-none absolute bottom-3 right-3 z-20 opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/90 text-[#050507] shadow">
                    <ZoomIn className="w-4 h-4" aria-hidden="true" />
                  </span>
                </button>
                <div className="p-5">
                  <h3 className="text-lg font-semibold text-[#050507] mb-1.5">{addon.label}</h3>
                  <p className="text-base text-[#050507]/85 leading-relaxed font-normal">{addon.desc}</p>
                </div>
                </>}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA — full-bleed image background */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image src="/mms/Zambia-Zimbabwe-Victoria-Falls-Impressive-View-1.jpg" alt="" fill sizes="100vw" className="object-cover object-center opacity-35" />
          <div className="absolute inset-0 bg-[#050507]/75" />
        </div>
        <div data-reveal="scale" className="relative z-10 max-w-[700px] mx-auto px-6 text-center space-y-6">
            <span className="text-base tracking-[0.4em] text-brand-accent uppercase font-semibold block font-heading">Get Started</span>
            <h2 className="text-4xl md:text-5xl font-semibold text-white font-heading">Ready to create something memorable?</h2>
          <p className="text-lg text-brand-foreground/60 font-light leading-relaxed">Tell us about your project and we&apos;ll respond within 24 hours with a tailored proposal.</p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link data-lead-cta href="/contact" className={`${primaryButton} px-8 py-3.5 text-sm uppercase tracking-[0.18em]`}>
              <span className="relative z-10">Start a Project</span>
              <ArrowRight className="relative z-10 ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <Link href="/conference-production#enquiry" className="inline-flex items-center px-8 py-3.5 rounded-full border border-brand-accent/20 text-brand-foreground/80 text-sm uppercase tracking-[0.18em] hover:border-brand-accent hover:text-white transition-all duration-300">
              Conference Enquiry
            </Link>
          </div>
        </div>
      </section>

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

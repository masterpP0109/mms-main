import { fireEvent, render, screen } from "@testing-library/react";
import ServicesView from "@/app/services/ServicesView";
import { InteractiveGalleryGrid } from "@/app/components/ImageLightbox";
import type { ServiceCardData } from "@/lib/content-types";

jest.unmock("lucide-react");
jest.mock("next/navigation", () => ({ usePathname: () => "/services" }));
jest.mock("@/app/components/Navbar", () => ({ __esModule: true, default: () => null }));
jest.mock("@/app/components/Footer", () => ({ __esModule: true, default: () => null }));

const mockServices: ServiceCardData[] = [
  {
    slug: "led-screen-rental",
    title: "LED Screen Rental",
    tag: "Visual Display",
    desc: "High-brightness LED screens and video walls.",
    image: "/services%20images/LED%20Screen%20Rental.jpg",
    heroAlt: "Main LED screen stage",
    gallery: [
      "/mms/ledScreens/vlcsnap-2026-10-03-10h06m32s158.png",
      "/mms/ledScreens/istockphoto-2170871481-612x612.jpg.jpeg",
      "/mms/ledScreens/images (63).jpg (1).jpeg",
    ],
    galleryAlts: ["LED gallery 1", "LED gallery 2", "LED gallery 3"],
    features: ["LED Screens", "Video Walls"],
    cta: "Build Your Event",
    href: "/contact",
  },
];

describe("ImageLightbox across Services and Galleries", () => {
  it("opens lightbox when clicking a service gallery thumbnail and steps next/previous without nested controls", () => {
    const { container } = render(<ServicesView catalog={mockServices} />);
    expect(container.querySelector("a a, a button, button a")).toBeNull();

    // Click first gallery thumbnail (index 1 in deduplicated [hero, ...gallery])
    fireEvent.click(screen.getByRole("button", { name: "View LED gallery 1" }));

    expect(screen.getByRole("dialog", { name: "Image gallery viewer" })).toBeInTheDocument();
    expect(screen.getByText("2 / 4")).toBeInTheDocument();
    expect(screen.getByText("LED Screen Rental — Photo 1")).toBeInTheDocument();

    // Click Next button
    fireEvent.click(screen.getByRole("button", { name: "Next image" }));
    expect(screen.getByText("3 / 4")).toBeInTheDocument();
    expect(screen.getByText("LED Screen Rental — Photo 2")).toBeInTheDocument();

    // Keyboard ArrowRight -> 4 / 4, then wrap around -> 1 / 4
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(screen.getByText("4 / 4")).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(screen.getByText("1 / 4")).toBeInTheDocument();

    // Keyboard ArrowLeft -> wraps back to 4 / 4
    fireEvent.keyDown(window, { key: "ArrowLeft" });
    expect(screen.getByText("4 / 4")).toBeInTheDocument();

    // Close viewer
    fireEvent.click(screen.getByRole("button", { name: "Close image viewer" }));
    expect(screen.queryByRole("dialog", { name: "Image gallery viewer" })).not.toBeInTheDocument();
  });

  it("supports InteractiveGalleryGrid on detail pages with next/previous navigation", () => {
    render(
      <InteractiveGalleryGrid
        items={[
          { src: "/img-1.jpg", alt: "First photo", caption: "First caption" },
          { src: "/img-2.jpg", alt: "Second photo", caption: "Second caption" },
        ]}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "View First photo" }));
    expect(screen.getByText("1 / 2")).toBeInTheDocument();
    expect(screen.getByText("First caption")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Previous image" }));
    expect(screen.getByText("2 / 2")).toBeInTheDocument();
    expect(screen.getByText("Second caption")).toBeInTheDocument();
  });
});

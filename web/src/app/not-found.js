import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Home, Search } from "lucide-react";

export default async function NotFound() {
  return (
    // The site header is fixed and transparent over each page's opening
    // photograph. This page has no photograph, so it clears the header's own
    // height instead — otherwise the 404 collides with the navigation.
    <div className="min-h-[70vh] flex items-center justify-center px-4 pb-16 pt-32 lg:pt-[245px]">
      <div className="text-center max-w-lg">
        {/* Large 404 number */}
        <div className="relative mb-6">
          <span className="text-[150px] md:text-[200px] font-bold text-brand-sand leading-none select-none">
            404
          </span>
          <div className="absolute inset-0 flex items-center justify-center">
            <Search className="w-16 h-16 md:w-24 md:h-24 text-brand-primary opacity-80" />
          </div>
        </div>

        {/* Heading */}
        <h1 className="text-2xl md:text-3xl font-bold text-brand-text mb-4 font-heading">
          Page Not Found
        </h1>

        {/* Description */}
        <p className="text-brand-text mb-8 text-lg">
          Sorry, the page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/">
            <Button variant="outline-orange" className="gap-2">
              <Home className="w-4 h-4" />
              Back to Home
            </Button>
          </Link>
          <Link href="/contact">
            <Button variant="outline-light" className="gap-2 border-brand-grey text-brand-text hover:bg-brand-primary-dark hover:text-white">
              Contact Us
            </Button>
          </Link>
        </div>

        {/* Decorative element */}
        <div className="mt-12 flex justify-center gap-2">
          <span className="w-2 h-2 rounded-full bg-brand-primary"></span>
          <span className="w-2 h-2 rounded-full bg-brand-primary-light"></span>
          <span className="w-2 h-2 rounded-full bg-brand-sand"></span>
        </div>
      </div>
    </div>
  );
}

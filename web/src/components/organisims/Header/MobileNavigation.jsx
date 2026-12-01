import { Hamburger } from "@/components/atoms/Icons/Hamburger";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { ChevronDownIcon } from "@radix-ui/react-icons";
import Link from "next/link";
import React, { useState, useEffect } from "react";

const MobileNavigation = ({ nav }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);
  const [openGroups, setOpenGroups] = useState({});

  const toggleGroup = (id) => {
    setOpenGroups((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const renderChildren = (children, ml = 4) => {
    return children.map((child) => {
      if (child.children?.length) {
        return (
          <div key={`mobile-child-group-${child.id}`}>
            <div
              className={`ml-${ml} font-bold cursor-pointer flex justify-between mb-1`}
            >
              <Link
                onClick={() => setIsOpen(false)}
                href={child.slug.current}
                className="w-fit whitespace-nowrap uppercase font-heading font-medium text-white"
              >
                {child.title}
              </Link>
              <span onClick={() => toggleGroup(child.id)} className="w-full">
                <ChevronDownIcon className="ml-auto h-4 w-4 shrink-0 text-white/60 transition-transform duration-200" />
              </span>
            </div>

            {openGroups[child.id] && (
              <div className="ml-0">
                {renderChildren(child.children, ml + 4)}
              </div>
            )}
          </div>
        );
      }
      return (
        <div
          className={`ml-${ml} font-heading mb-2 hover:underline`}
          key={`mobile-link-wrapper-${child.id}`}
        >
          <Link
            onClick={() => setIsOpen(false)}
            href={child.slug.current}
            className="uppercase font-heading font-medium text-white"
          >
            {child.title}
          </Link>
        </div>
      );
    });
  };

  if (!isMounted) {
    return (
      <div className="lg:hidden">
        <button className="z-50 relative w-9 h-9 flex items-center justify-center">
          <Hamburger className="cursor-pointer text-white" />
        </button>
      </div>
    );
  }

  return (
    <div className="lg:hidden">
      <Drawer open={isOpen} onOpenChange={setIsOpen}>
        <DrawerTrigger className="z-50 relative w-9 h-9 flex items-center justify-center">
          <Hamburger className="cursor-pointer text-white" />
        </DrawerTrigger>
        <DrawerContent className="bg-brand-primary-dark font-heading text-white px-4">
          <div className="hidden">
            <DrawerTitle>Menu</DrawerTitle>
            <DrawerDescription>
              Navigate to a page within the app.
            </DrawerDescription>
          </div>
          <Accordion
            type="single"
            collapsible
            className="w-full grid wrapper mx-auto py-12 relative z-10"
          >
            {(nav?.parent || []).map((item) =>
              item.children?.length ? (
                <AccordionItem
                  value={item.id}
                  key={`mobile-accordion-${item.id}`}
                >
                  <AccordionTrigger className="font-bold text-[17px] uppercase font-heading text-white">
                    {item.title}
                  </AccordionTrigger>
                  <AccordionContent>
                    {renderChildren(item.children)}
                  </AccordionContent>
                </AccordionItem>
              ) : (
                <div
                  key={`nav-item-${item.id}`}
                  className="[&:not(:last-child)]:border-b border-white/20 py-4 font-bold text-[17px] hover:underline"
                >
                  <Link
                    onClick={() => setIsOpen(false)}
                    href={item.slug.current}
                    className="uppercase font-heading font-medium text-white"
                  >
                    {item.title}
                  </Link>
                </div>
              )
            )}
          </Accordion>
        </DrawerContent>
      </Drawer>
    </div>
  );
};

export default MobileNavigation;

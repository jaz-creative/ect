// Flattens a navigation document (mainNavQuery / footerNavQuery shape) into
// {id, title, href}. A nav entry links to a page (slug) or carries its own
// href for mailto, off-site and anchor links.
export const toItem = (n) =>
  n && {
    id: n.id,
    title: n.title,
    href: n.href || n.slug?.current || "#",
  };

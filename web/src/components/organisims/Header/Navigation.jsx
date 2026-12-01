"use client";

import DesktopNavigation from "./DesktopNavigation";
import MobileNavigation from "./MobileNavigation";

const Navigation = ({ nav }) => {
  return (
    <>
      <DesktopNavigation nav={nav} />
      <MobileNavigation nav={nav} />
    </>
  );
};

export default Navigation;

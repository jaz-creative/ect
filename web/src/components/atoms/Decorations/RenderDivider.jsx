import React from "react";
import { Divider, DividerMobile } from "./Divider";

const RenderDivider = ({ dividers }) => {
  return (
    <>
      <div className="divider top-divider hidden lg:block py-2">
        <Divider fill={dividers?.color?.hex} />
      </div>
      <div className="divider top-divider lg:hidden py-2">
        <DividerMobile fill={dividers?.color?.hex} />
      </div>
    </>
  );
};

export default RenderDivider;

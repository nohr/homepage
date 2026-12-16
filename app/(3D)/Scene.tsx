import { Suspense } from "react";
import { Scan } from "./Scan";
// import { Perf } from "r3f-perf";

// Scan switches the canvas between always and demand redraws as projects
// open and close.
function Scene() {
  return (
    <Suspense fallback={null}>
      <Scan />

      {/* {process.env.NODE_ENV === "development" ? ( */}
      {/*   <Perf className="!absolute !bottom-2 !left-auto !right-2 !top-auto z-[99] !hidden  md:!block" /> */}
      {/* ) : null} */}
    </Suspense>
  );
}

export default Scene;

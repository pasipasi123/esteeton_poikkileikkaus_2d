// Lengths and elevations use metres throughout the calculation.
globalThis.StreetGeometry = (() => {
  const rampLimit = 0.05;
  const epsilon = 1e-8;
  const curbs = {
    bevel: { rise: 0.04, run: 0.15 },
    flush: { rise: 0, run: 0 },
  };

  function analyseSide(side, curb) {
    const availableRun = Math.max(0, side.separator - curb.run);
    const riseAfterCurb = side.height - curb.rise;
    const availableRise = availableRun * rampLimit;
    return {
      ...side,
      availableRun,
      currentRequired: curb.run + Math.abs(riseAfterCurb) / rampLimit,
      curbFits: side.separator + epsilon >= curb.run,
      minRoad: riseAfterCurb - availableRise,
      maxRoad: riseAfterCurb + availableRise,
    };
  }

  function slope(side, curb, roadHeight) {
    const rise = side.height - roadHeight - curb.rise;
    if (Math.abs(rise) < epsilon) return 0;
    if (side.availableRun < epsilon) return null;
    return rise / side.availableRun;
  }

  function hasCrossingRoute(side, crossing) {
    if (crossing === "bike") return side.bike >= epsilon;
    return side.walk >= epsilon || (side.shared && side.bike >= epsilon);
  }

  function solve(street) {
    const curb = curbs[street.curb];
    const sides = street.sides.map((side) => analyseSide(side, curb));
    const allocatedWidth = sides.reduce(
      (width, side) => width + side.walk + side.bike + side.separator,
      street.road,
    );
    const remainingWidth = street.width - allocatedWidth;
    const commonMin = Math.max(0, ...sides.map((side) => side.minRoad));
    const commonMax = Math.min(...sides.map((side) => side.maxRoad));
    const missingRoute = sides.find((side) => !hasCrossingRoute(side, street.crossing));
    const narrowCurb = sides.find((side) => !side.curbFits);
    let issue = null;
    if (remainingWidth < -epsilon) issue = { kind: "width" };
    else if (missingRoute) issue = { kind: "route", side: missingRoute.name };
    else if (narrowCurb) issue = { kind: "curb", side: narrowCurb.name };
    else if (commonMin > commonMax + epsilon) issue = { kind: "height" };

    return {
      curb, sides, allocatedWidth, remainingWidth, issue,
      lift: issue ? null : commonMin,
    };
  }

  function bufferProfile(side, roadHeight, width, roadReveal) {
    const top = roadHeight + roadReveal;
    const pathReveal = top - side.height;
    return {
      roadReveal,
      pathReveal,
      fitsWidth: width <= side.separator + epsilon,
      risesAbovePath: pathReveal > epsilon,
    };
  }

  return { curbs, epsilon, rampLimit, slope, solve, bufferProfile };
})();

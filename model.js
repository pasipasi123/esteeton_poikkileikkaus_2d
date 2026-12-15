// Lengths and elevations use metres throughout the calculation.
globalThis.StreetGeometry = (() => {
  const rampLimit = 0.05;
  const separatorReveal = 0.12;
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

  function widthWithoutSeparators(street) {
    return street.sides.reduce((width, side) => width + side.walk + side.bike, street.road);
  }

  function fitSeparators(street, maxWidth) {
    const available = street.width - widthWithoutSeparators(street);
    if (available < -epsilon) return null;

    // Round down to the centimetre so the new widths fit inside the street.
    const availableCm = Math.floor((Math.min(available, 2 * maxWidth) + epsilon) * 100);
    const leftCm = Math.floor(availableCm / 2);
    return [leftCm / 100, (availableCm - leftCm) / 100];
  }

  function solve(street) {
    const curb = curbs[street.curb];
    const sides = street.sides.map((side) => analyseSide(side, curb));
    const allocatedWidth = sides.reduce(
      (width, side) => width + side.separator,
      widthWithoutSeparators(street),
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

  function raisedSeparator(side, roadHeight) {
    const top = roadHeight + separatorReveal;
    if (side.separator <= epsilon || top <= side.height + epsilon) return null;
    return { top, pathReveal: top - side.height };
  }

  return { curbs, epsilon, fitSeparators, raisedSeparator, rampLimit, separatorReveal, slope, solve };
})();

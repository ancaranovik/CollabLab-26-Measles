(() => {
  "use strict";
  const t = text => window.MeaslesI18n?.t(text) ?? text;

  // Scientific values and definitions verified against the canonical paper:
  // definitions p. 3, study frame pp. 1 and 4, comparison Table 2 p. 9.
  const STUDY = Object.freeze({
    vaccinated: Object.freeze({
      label: "Vaccinated",
      definition: "at least one dose",
      percentage: "17.1%",
      proportion: 0.171
    }),
    unvaccinated: Object.freeze({
      label: "Unvaccinated",
      definition: "no measles vaccine doses",
      percentage: "40.6%",
      proportion: 0.406
    }),
    normalization: "Each vaccination subgroup is shown as 100% for percentage comparison.",
    figureNote: "Human figures are used to visualize proportions. Exact study values are shown numerically."
  });

  const COMPARISONS = Object.freeze({
    vaccine: { labels: ["Vaccinated", "Unvaccinated"], definitions: ["At least 1 dose", "No measles vaccine doses"], badges: ["≥1", "0"], percentages: ["17.1%", "40.6%"] },
    coverage: { labels: ["No chronic disease", "Chronic disease"], definitions: ["All ages", "All ages"], badges: ["−", "+"], percentages: ["10.8%", "5.6%"], metric: "coverage" },
    older: { labels: ["No chronic disease", "Chronic disease"], definitions: ["Over 18 months", "Over 18 months"], badges: ["−", "+"], percentages: ["32.4%", "9.4%"], metric: "coverage" },
    chronic: { labels: ["No chronic disease", "Chronic disease"], definitions: ["None recorded", "Recorded in medical records"], badges: ["−", "+"], percentages: ["34.1%", "64.4%"] }
  });

  const STORY_STATES = Object.freeze({
    NEUTRAL: Object.freeze({
      layout: "neutral",
      groups: [1, 1],
      source: [0, 0],
      values: [0, 0],
      fields: 0,
      normalization: 0,
      legend: 0,
      summary: "One shared study population of 2,064 children hospitalized with confirmed measles."
    }),
    VACCINE_QUESTION: Object.freeze({
      layout: "question",
      groups: [0.68, 0.68],
      source: [0, 0],
      values: [0, 0],
      fields: 0,
      normalization: 0,
      legend: 0,
      summary: "Does vaccination status appear associated with where infection was acquired?"
    }),
    VACCINE_NORMALIZATION: Object.freeze({
      layout: "groups",
      groups: [1, 1],
      source: [0, 0],
      values: [0, 0],
      fields: 1,
      normalization: 1,
      legend: 0,
      summary: STUDY.normalization + " Equal visual size does not represent observed subgroup size."
    }),
    VACCINATED_FOCUS: Object.freeze({
      layout: "groups",
      groups: [1, 0.2],
      source: [STUDY.vaccinated.proportion, 0],
      values: [1, 0],
      fields: 1,
      normalization: 1,
      legend: 1,
      summary: "Vaccinated means at least one dose. The hospital-related source proportion was 17.1%."
    }),
    UNVACCINATED_FOCUS: Object.freeze({
      layout: "groups",
      groups: [0.2, 1],
      source: [STUDY.vaccinated.proportion, STUDY.unvaccinated.proportion],
      values: [0.28, 1],
      fields: 1,
      normalization: 1,
      legend: 1,
      summary: "Unvaccinated means no measles vaccine doses. The hospital-related source proportion was 40.6%."
    }),
    VACCINE_COMPARE: Object.freeze({
      layout: "groups",
      groups: [1, 1],
      source: [STUDY.vaccinated.proportion, STUDY.unvaccinated.proportion],
      values: [1, 1],
      fields: 1,
      normalization: 1,
      legend: 1,
      summary: "The hospital-related share was higher in the unvaccinated subgroup. This is an association, not a causal or vaccine-effectiveness estimate."
    }),
    CHRONIC_NORMALIZATION: Object.freeze({
      comparison: "chronic", layout: "groups", groups: [1, 1], source: [0, 0], values: [0, 0], fields: 1, normalization: 1, legend: 0,
      summary: "A new aggregate comparison: each chronic-disease subgroup is shown as 100%. Equal visual size does not represent observed subgroup size."
    }),
    NO_CHRONIC_FOCUS: Object.freeze({
      comparison: "chronic", layout: "groups", groups: [1, 0.2], source: [0.341, 0], values: [1, 0], fields: 1, normalization: 1, legend: 1,
      summary: "Among children without chronic disease, 34.1% had a hospital-related source. Table 2 (original paper, PDF p. 9)."
    }),
    CHRONIC_FOCUS: Object.freeze({
      comparison: "chronic", layout: "groups", groups: [0.2, 1], source: [0.341, 0.644], values: [0.28, 1], fields: 1, normalization: 1, legend: 1,
      summary: "Among children with chronic disease, 64.4% had a hospital-related source. Table 2 (original paper, PDF p. 9)."
    }),
    CHRONIC_COMPARE: Object.freeze({
      comparison: "chronic", layout: "groups", groups: [1, 1], source: [0.341, 0.644], values: [1, 1], fields: 1, normalization: 1, legend: 1,
      summary: "Hospital-related source: 34.1% without chronic disease versus 64.4% with chronic disease, among hospitalized measles cases."
    }),
    COVERAGE_NORMALIZATION: Object.freeze({comparison: "coverage", layout: "groups", groups: [1,1], source: [0,0], values: [0,0], fields: 1, normalization: 1, legend: 0, summary: "Vaccination with at least one dose among hospitalized measles cases: 10.8% without chronic disease and 5.6% with chronic disease."}),
    COVERAGE_NO_CHRONIC: Object.freeze({comparison: "coverage", layout: "groups", groups: [1,0.2], source: [0.108,0], values: [1,0], fields: 1, normalization: 1, legend: 1, summary: "Vaccination with at least one dose among hospitalized measles cases: 10.8% without chronic disease and 5.6% with chronic disease."}),
    COVERAGE_CHRONIC: Object.freeze({comparison: "coverage", layout: "groups", groups: [0.2,1], source: [0.108,0.056], values: [0.28,1], fields: 1, normalization: 1, legend: 1, summary: "Vaccination with at least one dose among hospitalized measles cases: 10.8% without chronic disease and 5.6% with chronic disease."}),
    COVERAGE_COMPARE: Object.freeze({comparison: "coverage", layout: "groups", groups: [1,1], source: [0.108,0.056], values: [1,1], fields: 1, normalization: 1, legend: 1, summary: "Vaccination with at least one dose among hospitalized measles cases: 10.8% without chronic disease and 5.6% with chronic disease."}),
    COVERAGE_OLDER: Object.freeze({comparison: "older", layout: "groups", groups: [1,1], source: [0.324,0.094], values: [1,1], fields: 1, normalization: 1, legend: 1, summary: "Over 18 months: 32.4% without chronic disease and 9.4% with chronic disease had at least one dose, as reported in the abstract. Main text reports 32.3% for the first value."}),
    STUDY_CONTEXT: Object.freeze({
      layout: "neutral", groups: [0.3, 0.3], source: [0, 0], values: [0, 0], fields: 0, normalization: 0, legend: 0,
      summary: "Study context and limitations. The following charts describe admissions to one referral hospital, not community-wide infection risk."
    })
  });

  const STATE_ORDER = Object.keys(STORY_STATES);
  // Representative visual marks only; density is independent of study counts.
  const FIGURE_COUNT = 480;
  const GROUP_SIZE = FIGURE_COUNT / 2;
  const CHILD_ASSETS = Object.freeze([
    "1.svg", "1.2.svg", "2.svg", "2.2.svg", "3.svg", "3.2.svg",
    "5.svg", "5.2.svg", "6.svg", "6.2.svg", "7.svg", "7.2.svg"
  ]);

  // Nontransparent bounds measured from the supplied 640 ? 960 SVG canvases.
  // Desktop alignment uses visible artwork, not each file's transparent margins.
  const CHILD_BOUNDS = Object.freeze({
    "1.svg": { x: 207, y: 460, width: 227, height: 427 },
    "1.2.svg": { x: 207, y: 460, width: 227, height: 427 },
    "2.svg": { x: 183, y: 455, width: 274, height: 469 },
    "2.2.svg": { x: 183, y: 524, width: 274, height: 400 },
    "3.svg": { x: 113, y: 465, width: 413, height: 431 },
    "3.2.svg": { x: 113, y: 483, width: 413, height: 413 },
    "5.svg": { x: 141, y: 267, width: 360, height: 621 },
    "5.2.svg": { x: 141, y: 255, width: 360, height: 633 },
    "6.svg": { x: 93, y: 197, width: 452, height: 708 },
    "6.2.svg": { x: 108, y: 197, width: 424, height: 708 },
    "7.svg": { x: 82, y: 74, width: 478, height: 814 },
    "7.2.svg": { x: 82, y: 85, width: 478, height: 803 }
  });

  const root = document.querySelector("#measles-story");
  const analysis = root.querySelector("#analysis");
  const stageShell = root.querySelector(".stage-shell");
  const stage = root.querySelector("#stage");
  const storyRail = root.querySelector("#story-rail");
  let storySteps = [...root.querySelectorAll("[data-visual-state]")];
  let storyCards = [...root.querySelectorAll("[data-story-card]")];
  const population = root.querySelector("#population");
  const fields = [...root.querySelectorAll(".group-field")];
  const labels = [...root.querySelectorAll(".group-label")];
  const masks = [...root.querySelectorAll(".source-mask")];
  const boundaries = [...root.querySelectorAll(".source-boundary")];
  const values = [...root.querySelectorAll(".group-value")];
  const legend = root.querySelector("#legend");
  const announcement = root.querySelector("#state-announcement");

  const people = [];
  const peopleBatches = [];
  const childSprites = new Map();
  const sizedSprites = new Map();
  const populationCanvas = document.createElement("canvas");
  const populationContext = populationCanvas.getContext("2d");
  const SPRITE_WIDTH = 96;
  const DETAIL_STEPS = 8;
  const populationDetail = { softness: 0 };
  let populationFrame = 0;
  let targetCache = new Map();
  const POPULATION_MOTION = Object.freeze({ duration: 1.2, stagger: 0.2, batchSize: 20 });
  const cardAnimations = [];
  const stateTriggers = [];
  const editorialCharts = new Map();
  let lateTimeline = null;
  let lateCharts = null;
  let languageChanging = false;
  let layout = null;
  let activeIndex = 0;
  let masterTimeline = null;
  let pinTrigger = null;
  let resizeTimer = null;
  let viewportRefreshPending = false;
  let touchActive = false;
  const viewportSnapshot = () => ({
    width: innerWidth, height: innerHeight,
    orientation: screen.orientation?.angle ?? window.orientation ?? 0,
    compact: matchMedia('(max-width: 960px) and (max-height: 520px)').matches
  });
  let measuredViewport = viewportSnapshot();
  let reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let initialized = false;

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function createPeople() {
    if (!populationContext) return;
    populationCanvas.setAttribute("aria-hidden", "true");
    population.append(populationCanvas);
    // Rasterize each original illustration once. All 480 children share these
    // twelve small transparent bitmaps, including while the group is moving.
    CHILD_ASSETS.forEach(asset => {
      const image = new Image();
      image.onload = () => {
        const sprite = document.createElement("canvas");
        sprite.width = SPRITE_WIDTH;
        sprite.height = SPRITE_WIDTH * 1.5;
        const context = sprite.getContext("2d");
        context.drawImage(image, 0, 0, sprite.width, sprite.height);
        childSprites.set(asset, sprite);
        sizeChildSprite(asset);
        requestPopulationRender();
      };
      image.src = `assets/people/${asset}`;
    });
    for (let index = 0; index < FIGURE_COUNT; index += 1) {
      // Assign once per visual person; scroll and layout refreshes reuse this image.
      people.push({
        asset: CHILD_ASSETS[Math.floor(Math.random() * CHILD_ASSETS.length)],
        x: 0, y: 0, opacity: 1,
        reveal: { x: 0, y: 0, opacity: 1 },
        artwork: null
      });
    }
    for (let start = 0; start < people.length; start += POPULATION_MOTION.batchSize) {
      peopleBatches.push({ start, elements: people.slice(start, start + POPULATION_MOTION.batchSize) });
    }
  }

  function sizeChildSprite(asset) {
    const source = childSprites.get(asset);
    const artwork = people.find(person => person.asset === asset)?.artwork;
    if (!layout || !source || !artwork) return;
    const sprite = document.createElement("canvas");
    sprite.width = Math.max(1, Math.round(artwork.width * populationCanvas.width / layout.width));
    sprite.height = Math.max(1, Math.round(artwork.height * populationCanvas.height / layout.height));
    const context = sprite.getContext("2d");
    context.imageSmoothingQuality = "high";
    context.drawImage(source, 0, 0, sprite.width, sprite.height);
    // Prepare a gently softened version at the same display size, then cache
    // intermediate levels. Drawing a child still costs one unscaled image.
    const small = document.createElement("canvas");
    small.width = Math.max(1, Math.round(sprite.width * 0.75));
    small.height = Math.max(1, Math.round(sprite.height * 0.75));
    const smallContext = small.getContext("2d");
    smallContext.imageSmoothingQuality = "high";
    smallContext.drawImage(sprite, 0, 0, small.width, small.height);
    const soft = document.createElement("canvas");
    soft.width = sprite.width;
    soft.height = sprite.height;
    soft.getContext("2d").drawImage(small, 0, 0, soft.width, soft.height);
    const levels = [sprite];
    for (let level = 1; level < DETAIL_STEPS; level += 1) {
      const blend = document.createElement("canvas");
      blend.width = sprite.width;
      blend.height = sprite.height;
      const blendContext = blend.getContext("2d");
      const amount = level / DETAIL_STEPS;
      blendContext.globalAlpha = 1 - amount;
      blendContext.drawImage(sprite, 0, 0);
      // Interpolate premultiplied alpha so transparent edges do not flash.
      blendContext.globalCompositeOperation = "lighter";
      blendContext.globalAlpha = amount;
      blendContext.drawImage(soft, 0, 0);
      levels.push(blend);
    }
    levels.push(soft);
    sizedSprites.set(asset, levels);
  }

  function renderPopulation() {
    populationFrame = 0;
    if (!layout || !populationContext) return;
    const context = populationContext;
    const ratioX = populationCanvas.width / layout.width;
    const ratioY = populationCanvas.height / layout.height;
    const detailLevel = Math.round(clamp(populationDetail.softness, 0, 1) * DETAIL_STEPS);
    context.clearRect(0, 0, populationCanvas.width, populationCanvas.height);
    for (const person of people) {
      const sprite = sizedSprites.get(person.asset)?.[detailLevel];
      const alpha = person.opacity * person.reveal.opacity;
      if (!sprite || !person.artwork || alpha <= 0) continue;
      const { x, y } = person.artwork;
      context.globalAlpha = alpha;
      context.drawImage(sprite,
        Math.round((person.x + person.reveal.x + x) * ratioX),
        Math.round((person.y + person.reveal.y + y) * ratioY));
    }
    context.globalAlpha = 1;
  }

  function requestPopulationRender() {
    if (!populationFrame) populationFrame = requestAnimationFrame(renderPopulation);
  }

  function crowdOffset(index, salt) {
    const hash = Math.imul(index + 1, salt) >>> 0;
    return (hash % 1009) / 504 - 1;
  }

  function gridPoints(rect, count, columns, personWidth, personHeight, desktopSpacing = null, indexOffset = 0) {
    const rows = Math.ceil(count / columns);
    const paddingX = Math.max(4, rect.width * 0.015);
    const paddingY = Math.max(5, rect.height * 0.055);
    const usableWidth = rect.width - paddingX * 2;
    const usableHeight = rect.height - paddingY * 2;
    const cellWidth = usableWidth / columns;
    const cellHeight = usableHeight / rows;
    const points = [];

    for (let index = 0; index < count; index += 1) {
      const column = index % columns;
      const row = Math.floor(index / columns);
      const offset = row % 2 ? cellWidth * 0.08 : -cellWidth * 0.04;
      const point = {
        x: rect.x + paddingX + column * cellWidth + (cellWidth - personWidth) / 2 + offset,
        y: rect.y + paddingY + row * cellHeight + (cellHeight - personHeight) / 2
      };
      if (desktopSpacing) {
        const { gap, jitterX, jitterY } = desktopSpacing;
        const personIndex = index + indexOffset;
        point.x += crowdOffset(personIndex, 73856093) * jitterX;
        point.y = rect.y + paddingY + (row + 1) * cellHeight
          - gap / 2 - jitterY - personHeight
          + crowdOffset(personIndex, 19349663) * jitterY;
      }
      points.push(point);
    }

    return points;
  }

  function navigationHeight() {
    return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-height'));
  }

  function calculateLayout() {
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const mobile = width <= 760;
    const personWidth = mobile
      ? clamp(width / 58, 5, 9)
      : clamp(width / 110, 7, 16);
    const personHeight = personWidth * 1.5;

    const neutralRect = mobile
      ? { x: width * 0.03, y: height * 0.24, width: width * 0.94, height: height * 0.54 }
      : { x: width * 0.025, y: height * 0.22, width: width * 0.95, height: height * 0.55 };
    const questionRect = mobile
      ? { x: width * 0.03, y: height * 0.35, width: width * 0.94, height: height * 0.48 }
      : { x: width * 0.025, y: height * 0.22, width: width * 0.95, height: height * 0.55 };
    const groupRects = mobile
      ? [
          { x: width * 0.03, y: height * 0.31, width: width * 0.94, height: height * 0.205 },
          { x: width * 0.03, y: height * 0.62, width: width * 0.94, height: height * 0.205 }
        ]
      : [
          { x: width * 0.025, y: height * 0.34, width: width * 0.455, height: height * 0.4 },
          { x: width * 0.52, y: height * 0.34, width: width * 0.455, height: height * 0.4 }
        ];
    // Fit artwork against the tightest cell so state changes never resize a child.
    const cellSizes = [
      [neutralRect, FIGURE_COUNT, mobile ? 24 : 40],
      [questionRect, FIGURE_COUNT, mobile ? 24 : 40],
      ...groupRects.map(rect => [rect, GROUP_SIZE, mobile ? 24 : 20])
    ].map(([rect, count, columns]) => ({
      width: (rect.width - 2 * Math.max(4, rect.width * 0.015)) / columns,
      height: (rect.height - 2 * Math.max(5, rect.height * 0.055)) / Math.ceil(count / columns)
    }));
    const cellWidth = Math.min(...cellSizes.map(cell => cell.width));
    const cellHeight = Math.min(...cellSizes.map(cell => cell.height));
    const artworkScale = mobile
      ? Math.min(cellWidth * 0.82 / personWidth, cellHeight * 0.9 / personHeight)
      : Math.min(1.85, cellWidth * 0.86 / personWidth);

    // Reserve a gap plus both neighbors' offset budgets before fitting artwork.
    const desktopSpacing = mobile ? null : {
      gap: Math.max(2, cellWidth * 0.08),
      jitterX: cellWidth * 0.04,
      jitterY: cellHeight * 0.025,
      maxWidth: 0,
      maxHeight: 0
    };
    if (desktopSpacing) {
      desktopSpacing.maxWidth = cellWidth - desktopSpacing.gap - 2 * desktopSpacing.jitterX;
      desktopSpacing.maxHeight = cellHeight - desktopSpacing.gap - 2 * desktopSpacing.jitterY;
    }

    const labelTops = mobile
      ? [height * 0.245, height * 0.555]
      : [height * 0.245, height * 0.245];

    const neutral = gridPoints(neutralRect, FIGURE_COUNT, mobile ? 24 : 40, personWidth, personHeight, desktopSpacing);
    const question = gridPoints(questionRect, FIGURE_COUNT, mobile ? 24 : 40, personWidth, personHeight, desktopSpacing);
    const groupColumns = mobile ? 24 : 20;
    const vaccinated = gridPoints(groupRects[0], GROUP_SIZE, groupColumns, personWidth, personHeight, desktopSpacing);
    const unvaccinated = gridPoints(groupRects[1], GROUP_SIZE, groupColumns, personWidth, personHeight, desktopSpacing, GROUP_SIZE);

    return {
      width,
      height,
      mobile,
      personWidth,
      personHeight,
      artworkScale,
      desktopSpacing,
      points: {
        neutral,
        question,
        groups: vaccinated.concat(unvaccinated)
      },
      groupRects,
      labelTops
    };
  }

  function setStaticLayout() {
    layout = calculateLayout();
    populationDetail.softness = 0;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    populationCanvas.width = Math.round(layout.width * ratio);
    populationCanvas.height = Math.round(layout.height * ratio);
    targetCache = new Map();
    people.forEach((person) => {
      let scale = layout.artworkScale;
      let x = layout.personWidth * (1 - scale) / 2;
      let y = layout.personHeight * (1 - scale) / 2;
      if (!layout.mobile) {
        const bounds = CHILD_BOUNDS[person.asset];
        const unit = layout.personWidth / 640;
        scale = Math.min(layout.artworkScale,
          layout.desktopSpacing.maxWidth / (bounds.width * unit),
          layout.desktopSpacing.maxHeight / (bounds.height * unit));
        x = layout.personWidth / 2 - (bounds.x + bounds.width / 2) * unit * scale;
        y = layout.personHeight - (bounds.y + bounds.height) * unit * scale;
      }
      person.artwork = { x, y, width: layout.personWidth * scale, height: layout.personHeight * scale };
    });
    sizedSprites.clear();
    CHILD_ASSETS.forEach(sizeChildSprite);

    fields.forEach((field, index) => {
      const rect = layout.groupRects[index];
      gsap.set(field, { x: rect.x, y: rect.y, width: rect.width, height: rect.height });
    });

    labels.forEach((label, index) => {
      const rect = layout.groupRects[index];
      label.style.setProperty("--field-height", `${rect.height}px`);
      gsap.set(label, { x: rect.x, y: layout.labelTops[index], width: rect.width });
    });
  }

  function stateTargets(state) {
    if (targetCache.has(state)) return targetCache.get(state);
    const positions = layout.points[state.layout];
    const targets = people.map((person, index) => ({
      x: positions[index].x,
      y: positions[index].y,
      opacity: state.groups[index < GROUP_SIZE ? 0 : 1]
    }));
    targetCache.set(state, targets);
    return targets;
  }

  function setStateMetadata(index, progress = 0, announce = true) {
    const stateKey = STATE_ORDER[index];
    const state = STORY_STATES[stateKey];
    const changed = activeIndex !== index;
    activeIndex = index;
    stage.dataset.state = stateKey;
    const comparison = COMPARISONS[state.comparison || "vaccine"];
    const coverage = comparison.metric === "coverage";
    stage.dataset.metric = coverage ? "coverage" : "source";
    legend.querySelector(".legend-title").textContent = t(coverage ? "Vaccinated: at least one dose" : "Hospital-related source");
    legend.querySelector(".legend-explanation").textContent = t(coverage ? "Unpatterned: no doses" : "Unpatterned: community source");
    labels.forEach((label, groupIndex) => {
      label.querySelector("h3").textContent = t(comparison.labels[groupIndex]);
      label.querySelector(".group-definition").textContent = t(comparison.definitions[groupIndex]);
      label.querySelector(".group-badge").textContent = comparison.badges[groupIndex];
      const percentage = label.querySelector(".percentage");
      percentage.textContent = comparison.percentages[groupIndex];
      percentage.setAttribute("aria-label", `${comparison.percentages[groupIndex]} ${t(coverage ? "vaccinated with at least one dose" : "hospital-related source")}`);
    });
    masks.forEach((mask, groupIndex) => {
      mask.dataset.proportion = String(state.source[groupIndex]);
    });
    if (announce && changed) announcement.textContent = t(state.summary);
  }

  function setVisualState(index) {
    const stateKey = STATE_ORDER[index];
    const state = STORY_STATES[stateKey];
    const targets = stateTargets(state);

    people.forEach((person, personIndex) => {
      Object.assign(person, targets[personIndex]);
    });
    populationDetail.softness = 0;
    requestPopulationRender();
    fields.forEach((field, groupIndex) => {
      gsap.set(field, { autoAlpha: state.fields ? state.groups[groupIndex] : 0 });
    });
    masks.forEach((mask, groupIndex) => {
      const proportion = state.source[groupIndex];
      mask.dataset.proportion = String(proportion);
      gsap.set(mask, { scaleX: proportion, opacity: proportion ? Math.max(0.48, state.groups[groupIndex]) : 0 });
    });
    boundaries.forEach((boundary, groupIndex) => {
      const proportion = state.source[groupIndex];
      gsap.set(boundary, {
        x: layout.groupRects[groupIndex].width * proportion,
        autoAlpha: proportion ? Math.max(0.48, state.groups[groupIndex]) : 0
      });
    });
    labels.forEach((label, groupIndex) => {
      gsap.set(label, { autoAlpha: state.fields ? Math.max(0.32, state.groups[groupIndex]) : 0 });
    });
    values.forEach((value, groupIndex) => {
      gsap.set(value, { autoAlpha: state.values[groupIndex], y: state.values[groupIndex] ? 0 : 8 });
    });
    gsap.set(legend, { autoAlpha: state.legend, y: state.legend ? 0 : 8 });
    setStateMetadata(index, pinTrigger?.progress || 0, false);
    stage.dataset.settled = "true";
  }

  function addVisualTween(timeline, stateKey, position, duration) {
    const state = STORY_STATES[stateKey];
    const targets = stateTargets(state);
    // Ease into the softer artwork, then recover detail before the last
    // child settles. Interrupted transitions start at the current softness.
    timeline.to(populationDetail, {
      softness: 1, duration: 0.24, ease: "sine.inOut"
    }, position);
    timeline.to(populationDetail, {
      softness: 0, duration: 0.42, ease: "sine.inOut"
    }, position + duration + POPULATION_MOTION.stagger - 0.42);
    // Interpolate each batch with one GSAP progress value. No per-child DOM
    // property writes or individual GSAP property tweens are needed.
    peopleBatches.forEach((batch, index) => {
      const starts = batch.elements.map(person => ({
        x: person.x, y: person.y, opacity: person.opacity
      }));
      const progress = { value: 0 };
      timeline.to(progress, {
        value: 1,
        duration,
        ease: 'power1.inOut',
        onUpdate: () => {
          const amount = progress.value;
          batch.elements.forEach((person, i) => {
            const start = starts[i];
            const target = targets[batch.start + i];
            person.x = start.x + (target.x - start.x) * amount;
            person.y = start.y + (target.y - start.y) * amount;
            person.opacity = start.opacity + (target.opacity - start.opacity) * amount;
          });
        }
      }, position + index / (peopleBatches.length - 1) * POPULATION_MOTION.stagger);
    });

    fields.forEach((field, groupIndex) => {
      timeline.to(field, {
        autoAlpha: state.fields ? state.groups[groupIndex] : 0,
        duration: duration * 0.78
      }, position + duration * 0.08);
    });

    labels.forEach((label, groupIndex) => {
      timeline.to(label, {
        autoAlpha: state.fields ? Math.max(0.32, state.groups[groupIndex]) : 0,
        duration: duration * 0.66
      }, position + duration * 0.12);
    });

    masks.forEach((mask, groupIndex) => {
      const proportion = state.source[groupIndex];
      timeline.to(mask, {
        scaleX: proportion,
        opacity: proportion ? Math.max(0.48, state.groups[groupIndex]) : 0,
        duration: duration * 0.9
      }, position + duration * 0.05);
    });

    boundaries.forEach((boundary, groupIndex) => {
      const proportion = state.source[groupIndex];
      timeline.to(boundary, {
        x: layout.groupRects[groupIndex].width * proportion,
        autoAlpha: proportion ? Math.max(0.48, state.groups[groupIndex]) : 0,
        duration: duration * 0.9
      }, position + duration * 0.05);
    });


    values.forEach((value, groupIndex) => {
      timeline.to(value, {
        autoAlpha: state.values[groupIndex],
        y: state.values[groupIndex] ? 0 : 8,
        duration: duration * 0.58
      }, position + duration * 0.3);
    });

    timeline.to(legend, {
      autoAlpha: state.legend,
      y: state.legend ? 0 : 8,
      duration: duration * 0.55
    }, position + duration * 0.28);
  }

  // Background transitions run on wall-clock time, never on a scroll playhead.
  function animateVisualState(index) {
    if (index === activeIndex) return;
    masterTimeline?.pause().clear();
    setStateMetadata(index, pinTrigger?.progress || 0);
    stage.dataset.settled = "false";
    if (reducedMotion) {
      setVisualState(index);
      return;
    }
    if (!masterTimeline) {
      masterTimeline = gsap.timeline({
        paused: true,
        defaults: { ease: "power1.inOut", overwrite: "auto" },
        onUpdate: requestPopulationRender,
        onComplete: () => {
          populationDetail.softness = 0;
          requestPopulationRender();
          stage.dataset.settled = "true";
        }
      });
    }
    addVisualTween(masterTimeline, STATE_ORDER[index], 0, POPULATION_MOTION.duration);
    masterTimeline.play(0);
  }

  function createCardAnimations() {
    cardAnimations.splice(0).forEach((animation) => {
      animation.scrollTrigger?.kill();
      animation.kill();
    });
    storyCards.forEach((card) => {
      gsap.set(card, { clearProps: 'clipPath' });
      if (card.closest('.quiz-step')) {
        gsap.set(card, { clearProps: 'transform,opacity,visibility' });
        return;
      }
      // The rail supplies natural upward travel; the scrub adds continuous drift.
      const animation = gsap.timeline({
        scrollTrigger: {
          trigger: card.closest(".story-step"),
          start: "top bottom",
          end: "bottom top",
          scrub: true,
          invalidateOnRefresh: true
        }
      });
      // Full-bleed bands stay opaque. Their vertical edge extensions blend into
      // the scene; fading the whole panel would expose the chart through its text.
      if (card.classList.contains("story-band")) {
        const travel = reducedMotion ? 0 : 30;
        animation.fromTo(card,
          { y: travel, autoAlpha: 1 },
          { y: -travel, autoAlpha: 1, duration: 1, ease: "none" });
        if (card.classList.contains("opening-transition")) {
          // Half the heading's travel keeps the illustration between both texts.
          animation.fromTo(root.querySelector(".story-guide"),
            { "--guide-drift": `${travel / 2}px` },
            { "--guide-drift": `${-travel / 2}px`, duration: 1, ease: "none" }, 0);
        }
        cardAnimations.push(animation);
        return;
      }
      animation.fromTo(card,
        { autoAlpha: 0, y: reducedMotion ? 0 : 30 },
        { autoAlpha: 1, y: reducedMotion ? 0 : 12, duration: 0.25, ease: "none" })
        .to(card, { y: reducedMotion ? 0 : -12, duration: 0.45, ease: "none" })
        .to(card, { autoAlpha: 0, y: reducedMotion ? 0 : -30, duration: 0.3, ease: "none" });
      cardAnimations.push(animation);
    });
  }

  function prepareLateStory() {
    const passages = [...root.querySelectorAll('[data-late-view]')];
    if (!passages.length) return;
    const layer = document.createElement('div');
    layer.className = 'late-visuals';
    const annual = passages[0].querySelector('.annual-chart');
    const diagnosis = passages[1].querySelector('.diagnosis-chart');
    // Move the original nodes: exact values, translations and captions stay attached.
    layer.append(annual, diagnosis);
    stage.append(layer);
    analysis.classList.add('late-connected');
    lateCharts = { passages, annual, diagnosis, layer };
  }

  function setupLateStory() {
    lateTimeline?.scrollTrigger?.kill();
    lateTimeline?.kill();
    if (!lateCharts || lateCharts.passages[0].closest('[hidden]')) return;
    const { passages, annual, diagnosis } = lateCharts;
    const populationLayer = root.querySelector('.population-layer');
    const origin = passages[0].getBoundingClientRect().top + window.scrollY - innerHeight;
    const positions = passages.map(step => step.getBoundingClientRect().top + window.scrollY - innerHeight - origin);
    const heights = passages.map(step => step.offsetHeight);
    const total = positions[3] + heights[3] + innerHeight;
    const mobileTiming = innerWidth <= 760 || (innerWidth <= 960 && innerHeight <= 520);
    // Finish before the text reaches center; sample geometry only on setup/refresh.
    const fillWindows = passages.slice(0, 2).map((step, index) => {
      const card = step.querySelector('[data-story-card]');
      const text = card.querySelector('.story-band-inner');
      const textTop = text.getBoundingClientRect().top + scrollY - Number(gsap.getProperty(card, 'y'));
      return Math.max(1, textTop - innerHeight * 0.55 - 30 - origin - positions[index]);
    });
    if (innerWidth <= 760) {
      // Reserve the pinned chart's reading area as foreground text scrolls past.
      // Geometry is sampled during setup/refresh, never on animation frames.
      [annual, diagnosis].forEach((chart, index) => {
        const card = passages[index].querySelector('[data-story-card]');
        const chartBottom = chart.getBoundingClientRect().bottom - stage.getBoundingClientRect().top + navigationHeight() + 12;
        const clip = gsap.fromTo(card, { clipPath: 'inset(0% 0% 0% 0%)' }, {
          clipPath: 'inset(100% 0% 0% 0%)', ease: 'none',
          scrollTrigger: { id: `late-foreground-clip-${index}`, trigger: card,
            start: `top top+=${chartBottom}`, end: `bottom top+=${chartBottom}`, scrub: true }
        });
        cardAnimations.push(clip);
      });
    }
    const travel = reducedMotion ? 0 : 18;
    // Only the already-supported admission chart, diagnosis chart and neutral
    // population are connected here. No new analytical relationships are added.
    lateTimeline = gsap.timeline({ scrollTrigger: {
      id: 'late-story-continuity', trigger: passages[0], start: 'top bottom',
      endTrigger: passages[3], end: 'bottom top', scrub: reducedMotion ? true : 0.3
    }, defaults: { ease: 'none' } });
    gsap.set([annual, diagnosis], { autoAlpha: 0, y: travel });
    gsap.set([annual, diagnosis].flatMap(chart => [...chart.querySelectorAll('figcaption, .chart-axis, .simple-axis, .chart-row > span, .chart-row > strong, .chart-number')]), { opacity: 1, y: 0 });
    const annualFills = [...annual.querySelectorAll('.chart-track i')];
    const diagnosisFill = diagnosis.querySelector('.diagnosis-track i');
    gsap.set([...annualFills, diagnosisFill], { scaleX: reducedMotion ? 1 : 0, transformOrigin: 'left center' });
    lateTimeline.to({}, { duration: total }, 0)
      .fromTo(populationLayer, { opacity: 1, y: 0 }, { opacity: 0.12, duration: heights[0] * 0.2 }, 0)
      .to(annual, { autoAlpha: 1, y: 0, duration: mobileTiming ? fillWindows[0] * 0.2 : heights[0] * 0.2 }, 0);
    if (!reducedMotion) annualFills.forEach((fill, index) => {
      lateTimeline.to(fill, { scaleX: 1, duration: mobileTiming ? fillWindows[0] * 0.3 : heights[0] * 0.22 }, mobileTiming ? fillWindows[0] * (0.05 + index * 0.3) : heights[0] * (0.15 + index * 0.2));
    });
    const crossfade = mobileTiming ? fillWindows[1] * 0.2 : heights[1] * 0.22;
    lateTimeline.to(annual, { autoAlpha: 0, y: -travel, duration: crossfade }, positions[1])
      .to(diagnosis, { autoAlpha: 1, y: 0, duration: crossfade }, positions[1]);
    if (!reducedMotion) lateTimeline.to(diagnosisFill, { scaleX: 1, duration: mobileTiming ? fillWindows[1] * 0.85 : heights[1] * 0.6 }, positions[1] + crossfade * 0.5);
    lateTimeline.to(diagnosis, { autoAlpha: 0, y: -travel, duration: heights[2] * 0.55 }, positions[2])
      .to(populationLayer, { opacity: 1, duration: heights[2] * 0.6 }, positions[2])
      .to(populationLayer, { y: -travel, duration: heights[3] }, positions[3]);
    lateTimeline.eventCallback('onUpdate', () => {
      const time = lateTimeline.time();
      stage.dataset.lateScene = time <= 0 ? '' : passages[positions.reduce((active, position, index) => time >= position ? index : active, 0)].dataset.lateView;
    });
  }

  function setupScroll() {
    storySteps = [...root.querySelectorAll("[data-visual-state]")].filter((step) => !step.closest("[hidden]"));
    storyCards = storySteps.flatMap((step) => [...step.querySelectorAll("[data-story-card]")]);
    pinTrigger?.kill(true);
    stateTriggers.splice(0).forEach((trigger) => trigger.kill());
    pinTrigger = ScrollTrigger.create({
      id: "measles-analysis",
      trigger: analysis,
      pin: stageShell,
      pinSpacing: false,
      start: () => document.documentElement.classList.contains('has-story-progress') ? 'top top+=' + navigationHeight() : 'top top',
      end: "bottom bottom",
      anticipatePin: 1
    });
    createCardAnimations();
    setupEditorialCharts();
    setupLateStory();
    setupCrowdReveal();
    storySteps.slice(0, -1).forEach((step, index) => {
      const current = STATE_ORDER.indexOf(step.dataset.visualState);
      const next = STATE_ORDER.indexOf(storySteps[index + 1].dataset.visualState);
      if (current === next) return;
      stateTriggers.push(ScrollTrigger.create({
        id: `background-exit-${index}`,
        nextState: next,
        trigger: step,
        // Use the actual panel placement, including responsive editorial offsets.
        start: () => {
          const card = step.querySelector("[data-story-card]");
          return step.getBoundingClientRect().top + window.scrollY
            + card.offsetTop + card.offsetHeight;
        },
        end: "+=1",
        onEnter: () => animateVisualState(next),
        onLeaveBack: () => animateVisualState(current)
      }));
    });
  }
  let crowdReveal = null;
  function setupEditorialCharts() {
    // Wait until quiz gates are applied; restored scroll positions must not
    // start charts during the initial, ungated layout pass.
    if (!initialized) return;
    storyCards.forEach(card => card.querySelectorAll('.editorial-chart').forEach(chart => {
      const existing = editorialCharts.get(chart);
      if (existing) {
        if (reducedMotion && chart.dataset.chartState !== 'complete') {
          existing.trigger?.kill();
          existing.timeline.progress(1);
        }
        return;
      }
      const fills = chart.querySelectorAll('.chart-track i, .diagnosis-track i');
      const labels = chart.querySelectorAll('figcaption, .chart-axis, .simple-axis, .chart-row > span, .chart-row > strong, .chart-number');
      const entry = { timeline: null, trigger: null, start: null };
      editorialCharts.set(chart, entry);
      // CSS supplies this empty state before first paint. Keep one timeline per
      // chart across layout rebuilds so neither pending nor finished charts reset.
      gsap.set(fills, { scaleX: 0, transformOrigin: 'left center' });
      gsap.set(labels, { opacity: 0 });
      chart.dataset.chartState = 'pending';
      const timeline = entry.timeline = gsap.timeline({
        paused: true,
        defaults: { ease: 'power2.out', duration: 0.45 },
        onComplete: () => { chart.dataset.chartState = 'complete'; }
      });
      timeline.to(chart.querySelectorAll('figcaption, .chart-axis, .simple-axis'),
        { opacity: 1, stagger: 0.06 }, 0);
      const rows = [...chart.querySelectorAll('.chart-row')];
      if (rows.length) {
        rows.forEach((row, index) => {
          const position = 0.25 + index * 0.48;
          timeline.fromTo(row.querySelector('span'), { y: 4 }, { opacity: 1, y: 0 }, position)
            .to(row.querySelector('i'), { scaleX: 1, duration: 0.75 }, position + 0.12)
            .fromTo(row.querySelector('strong'), { y: 5 }, { opacity: 1, y: 0 }, position + 0.55);
        });
      } else {
        timeline.to(fills, { scaleX: 1, duration: 0.9 }, 0.25)
          .fromTo(chart.querySelector('.chart-number'), { y: 6 }, { opacity: 1, y: 0, duration: 0.55 }, 0.9);
      }
      entry.start = () => {
        if (languageChanging || chart.dataset.chartState !== 'pending' || chart.closest('[hidden]')) return;
        if (chart.getBoundingClientRect().top > innerHeight * 0.82) return;
        chart.dataset.chartState = 'running';
        entry.trigger?.kill();
        timeline.play();
      };
      if (reducedMotion) {
        timeline.progress(1);
      } else {
        entry.trigger = ScrollTrigger.create({
          id: `editorial-chart-${editorialCharts.size}`, trigger: chart, start: 'top 82%',
          onEnter: entry.start, onRefresh: entry.start
        });
        if (chart.dataset.chartState !== 'pending') entry.trigger.kill();
      }
    }));
  }

  function setupCrowdReveal() {
    crowdReveal?.scrollTrigger?.kill();
    crowdReveal?.kill();
    const firstCard = storySteps[0].querySelector('[data-story-card]');
    // Reveal is scoped to analysis and reverses when returning to the introduction.
    crowdReveal = gsap.timeline({ onUpdate: requestPopulationRender, scrollTrigger: {
      id: 'crowd-reveal', trigger: firstCard, start: 'bottom 90%', end: 'bottom top', scrub: reducedMotion ? true : 0.45
    }});
    gsap.set(population, { autoAlpha: 0 });
    crowdReveal.fromTo(population, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1, ease: 'none' });
    peopleBatches.forEach((batch, batchIndex) => {
      crowdReveal.fromTo(batch.elements.map(person => person.reveal), {
        x: i => reducedMotion ? 0 : ((i + batch.start) % 2 ? 1 : -1) * layout.width * (0.12 + ((i + batch.start) % 7) / 30),
        y: i => reducedMotion ? 0 : ((i + batch.start) % 3 ? 1 : -1) * layout.height * (0.1 + ((i + batch.start) % 11) / 35),
        opacity: 0
      }, { x: 0, y: 0, opacity: 1, duration: 0.8, ease: 'power1.inOut' }, batchIndex / (peopleBatches.length - 1) * 0.2);
    });
  }

  function setupIntroAnimations() {
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      // The opening character entrance is coordinated by loader.js.
      gsap.from('.age-lineup img', {
        y: 28, opacity: 0, stagger: 0.1, duration: 0.65,
        scrollTrigger: { trigger: '.age-scene', start: 'top 85%', toggleActions: 'play none none reverse' }
      });
      const records = gsap.timeline({ scrollTrigger: {
        id: 'records-sequence', trigger: '.intro-scene-1', start: 'top 65%', end: 'bottom 50%', scrub: true
      }});
      records.fromTo('.records-visual img', { opacity: 0.5, y: 16 }, { opacity: 1, y: 0, duration: 0.4 });
      records.to({}, { duration: 0.85 }); // Retain the original image reveal timing.
      // Existing methods and study-question emphasis provide short visual bridges.
      for (const [scene, selector] of [
        ['.intro-scene-2', '.technical-term'],
        ['.intro-scene-3', '.accent-neutral, .technical-term']
      ]) {
        gsap.fromTo(root.querySelector(scene).querySelectorAll(selector),
          { backgroundSize: '0% 100%' }, { backgroundSize: '100% 100%', stagger: 0.3, ease: 'none',
            scrollTrigger: { trigger: scene, start: 'top 65%', end: 'bottom 65%', scrub: true } });
      }
    });
  }

  function alignStoryGuide() {
    const guide = root.querySelector(".story-guide");
    const step = guide.closest(".story-step");
    const paper = root.querySelector(".intro-scene-3 .intro-copy");
    const card = root.querySelector(".opening-transition");
    const heading = card.querySelector("h2");
    // Measure the actual text boundaries after layout changes, independent of
    // the current scrub position. The card timeline handles movement on scroll.
    const guideBounds = guide.getBoundingClientRect();
    const guideTranslation = new DOMMatrixReadOnly(getComputedStyle(guide).transform).m42;
    const guideCenter = (guideBounds.top + guideBounds.bottom) / 2 - guideTranslation;
    const headingTop = heading.getBoundingClientRect().top - gsap.getProperty(card, "y");
    const textCenter = (paper.getBoundingClientRect().bottom + headingTop) / 2;
    step.style.setProperty("--guide-offset", `${textCenter - guideCenter}px`);
  }
  function firstRailStepForState(index) {
    const stateKey = STATE_ORDER[clamp(index, 0, STATE_ORDER.length - 1)];
    const stepIndex = storySteps.findIndex((step) => step.dataset.visualState === stateKey);
    return stepIndex < 0 ? 0 : stepIndex;
  }

  function goToState(index) {
    const targetIndex = clamp(index, 0, STATE_ORDER.length - 1);
    if (!pinTrigger) {
      setVisualState(targetIndex);
      return;
    }
    const stepIndex = firstRailStepForState(targetIndex);
    const step = storySteps[stepIndex];
    const scrollTarget = step.getBoundingClientRect().top + window.scrollY
      + step.offsetHeight / 2 - window.innerHeight / 2;
    if (window.StoryScroll) StoryScroll.to(scrollTarget);
    else window.scrollTo({
      top: scrollTarget,
      behavior: reducedMotion ? "auto" : "smooth"
    });
  }

  function transitionTo(index) {
    goToState(typeof index === "string" ? STATE_ORDER.indexOf(index) : index);
  }

  const QUIZ_EXPLANATIONS = Object.freeze({
    1: "The hospital-related share was 40.6% in the unvaccinated group and 17.1% in the vaccinated group. These are associations among hospitalized measles cases, not absolute infection risks or vaccine-effectiveness estimates.",
    2: "Hospital-related source accounted for 64.4% of cases with chronic disease and 34.1% without. Frequent hospital care may create exposure opportunities, but this comparison does not establish causation.",
    3: "These are proportions with at least one dose among hospitalized cases over 18 months: 9.4% with chronic disease and 32.4% without in the abstract (32.3% in the main text). They describe neither complete two-dose vaccination nor national coverage."
  });

  function setupQuiz() {
    const chapters = [...root.querySelectorAll('[data-chapter]')];
    const tail = [...analysis.parentElement.children].filter(element =>
      element !== analysis && (analysis.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING));
    const updateGate = () => {
      const pending = [...root.querySelectorAll('[data-quiz]')].some(quiz => quiz.dataset.completed !== 'true');
      tail.forEach(element => { element.hidden = pending; });
    };
    root.querySelectorAll("[data-quiz]").forEach((quiz) => {
      const options = [...quiz.querySelectorAll(".quiz-option")];
      // Shuffle once per page load; move the buttons so correctness and keyboard
      // reading order stay attached to the same choices.
      for (let index = options.length - 1; index > 0; index -= 1) {
        const swapIndex = Math.floor(Math.random() * (index + 1));
        [options[index], options[swapIndex]] = [options[swapIndex], options[index]];
      }
      // Avoid an apparently unchanged answer position on consecutive reloads.
      const orderKey = `measles-quiz-position-v2:${quiz.dataset.quiz}`;
      let previousPosition = 0;
      try {
        const saved = sessionStorage.getItem(orderKey);
        if (saved !== null) previousPosition = Number(saved);
      } catch { /* Shuffling still works when browser storage is unavailable. */ }
      if (options.findIndex(option => option.dataset.correct === 'true') === previousPosition) {
        const offset = 1 + Math.floor(Math.random() * (options.length - 1));
        options.push(...options.splice(0, offset));
      }
      try {
        sessionStorage.setItem(orderKey, String(options.findIndex(option => option.dataset.correct === 'true')));
      } catch { /* Storage is optional. */ }
      quiz.querySelector('.quiz-options').append(...options);
      const explanation = quiz.querySelector(".quiz-explanation");
      const next = quiz.querySelector(".quiz-continue");
      const feedback = document.createElement('div');
      feedback.className = 'quiz-feedback';
      next.before(feedback);
      feedback.append(explanation, next);
      let answerTimeline = null;
      const finishAnswer = () => {
        gsap.set(feedback, { clearProps: 'height,overflow' });
        gsap.set([explanation, next], { clearProps: 'opacity,transform' });
        next.disabled = false;
        quiz.dataset.completed = 'true';
        const chapter = document.getElementById(quiz.dataset.next);
        const wasHidden = chapter.hidden;
        chapter.hidden = false;
        updateGate();
        if (initialized && wasHidden) refreshLayout();
        else ScrollTrigger.refresh();
      };
      quiz.addEventListener("submit", (event) => event.preventDefault());
      options.forEach((option) => option.addEventListener("click", () => {
        answerTimeline?.kill();
        const firstReveal = explanation.hidden;
        const startHeight = feedback.getBoundingClientRect().height;
        options.forEach((candidate) => candidate.setAttribute("aria-pressed", String(candidate === option)));
        explanation.hidden = false;
        explanation.textContent = t(option.dataset.correct === "true" ? "Correct." : "Not quite.") + " " + t(QUIZ_EXPLANATIONS[quiz.dataset.quiz]);
        next.hidden = false;
        if (reducedMotion) {
          finishAnswer();
          return;
        }
        next.disabled = true;
        gsap.set(feedback, { height: 'auto', overflow: 'hidden' });
        const targetHeight = feedback.getBoundingClientRect().height;
        gsap.set(feedback, { height: startHeight });
        answerTimeline = gsap.timeline({ defaults: { ease: 'power2.out' }, onComplete: finishAnswer });
        answerTimeline.to(feedback, { height: targetHeight, duration: 0.55 }, 0)
          .fromTo(explanation, { opacity: 0, y: firstReveal ? 8 : 0 },
            { opacity: 1, y: 0, duration: 0.4 }, 0.13)
          .fromTo(next, { opacity: firstReveal ? 0 : 1, y: firstReveal ? 5 : 0 },
            { opacity: 1, y: 0, duration: 0.3 }, 0.34);
      }));
      next.addEventListener("click", () => {
        const chapter = document.getElementById(quiz.dataset.next);
        if (chapter.hidden) {
          chapter.hidden = false;
          refreshLayout();
        }
        const step = chapter.querySelector(".story-step");
        const target = step.querySelector("[data-story-card]");
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
        const top = step.getBoundingClientRect().top + window.scrollY + step.offsetHeight / 2 - window.innerHeight / 2;
        if (window.StoryScroll) StoryScroll.to(top);
        else window.scrollTo({ top, behavior: reducedMotion ? "auto" : "smooth" });
      });
    });
    chapters.slice(1).forEach(chapter => { chapter.hidden = true; });
    updateGate();
    // The text-equivalent link deliberately bypasses the optional interaction.
    root.querySelector('.skip-link').addEventListener('click', () => {
      chapters.forEach(chapter => { chapter.hidden = false; });
      root.querySelectorAll('[data-quiz]').forEach(quiz => { quiz.dataset.completed = 'true'; });
      updateGate();
      if (initialized) refreshLayout();
    });
  }

  function flushViewportRefresh() {
    if (!viewportRefreshPending || touchActive || ScrollTrigger.isScrolling()) return;
    viewportRefreshPending = false;
    refreshLayout();
  }

  function scheduleViewportRefresh(force = false) {
    const next = viewportSnapshot();
    const sameLayout = next.width === measuredViewport.width
      && next.orientation === measuredViewport.orientation
      && next.compact === measuredViewport.compact;
    const chromeResize = matchMedia('(hover: none) and (pointer: coarse)').matches
      && Math.abs(next.height - measuredViewport.height) < measuredViewport.height * 0.25;
    if (!force && sameLayout && (next.height === measuredViewport.height || chromeResize)) return;
    viewportRefreshPending = true;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(flushViewportRefresh, 220);
  }

  function refreshLayout() {
    measuredViewport = viewportSnapshot();
    masterTimeline?.kill();
    masterTimeline = null;
    reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    ScrollTrigger.getAll()
      .filter((trigger) => !String(trigger.vars.id || "").startsWith("editorial-chart-")
        && (trigger.vars.trigger?.closest?.("#analysis") || trigger.vars.trigger === analysis))
      .forEach((trigger) => trigger.kill(true));
    pinTrigger = null;
    setStaticLayout();
    setVisualState(activeIndex);

    setupScroll();
    ScrollTrigger.refresh();
    // Resolve restored scroll positions and responsive geometry without replaying
    // the removed scrubbed background timeline.
    const crossed = stateTriggers.filter((trigger) => window.scrollY >= trigger.start).at(-1)?.vars.nextState ?? 0;
    masterTimeline?.kill();
    masterTimeline = null;
    setVisualState(crossed);
  }

  function initialize() {
    createPeople();

    if (!window.gsap || !window.ScrollTrigger || !populationContext) {
      document.documentElement.classList.remove("chart-motion");
      stage.dataset.ready = "fallback";
      storyRail.classList.add("story-rail-fallback");
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    // One resize owner: toolbar resizes must not refresh/revert a live Safari pin.
    // Real viewport changes are rebuilt below after touch and momentum settle.
    ScrollTrigger.config({ ignoreMobileResize: true,
      autoRefreshEvents: 'visibilitychange,DOMContentLoaded,load' });
    prepareLateStory();
    gsap.defaults({ ease: "power2.inOut" });
    setStaticLayout();
    setVisualState(0);
    stage.dataset.railStep = "0";

    setupScroll();
    setupIntroAnimations();
    ScrollTrigger.addEventListener("refresh", alignStoryGuide);

    window.addEventListener('resize', () => scheduleViewportRefresh(), { passive: true });
    window.addEventListener('orientationchange', () => scheduleViewportRefresh(true), { passive: true });
    window.addEventListener('touchstart', () => { touchActive = true; }, { passive: true });
    const endTouch = event => {
      touchActive = event.touches.length > 0;
      if (viewportRefreshPending) {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(flushViewportRefresh, 220);
      }
    };
    window.addEventListener('touchend', endTouch, { passive: true });
    window.addEventListener('touchcancel', endTouch, { passive: true });
    ScrollTrigger.addEventListener('scrollEnd', flushViewportRefresh);
    window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", refreshLayout);
    window.addEventListener('story:viewportchange', refreshLayout);
    window.addEventListener('story:languagechange', () => {
      languageChanging = true;
      setStateMetadata(activeIndex, pinTrigger?.progress || 0, false);
      announcement.textContent = t(STORY_STATES[STATE_ORDER[activeIndex]].summary);
      root.querySelectorAll('[data-quiz]').forEach(quiz => {
        const selected = quiz.querySelector('.quiz-option[aria-pressed="true"]');
        if (selected) quiz.querySelector('.quiz-explanation').textContent =
          t(selected.dataset.correct === 'true' ? 'Correct.' : 'Not quite.') + ' ' + t(QUIZ_EXPLANATIONS[quiz.dataset.quiz]);
      });
    });
    window.addEventListener('story:languagepositioned', () => {
      languageChanging = false;
      editorialCharts.forEach(entry => entry.start?.());
    });
    document.fonts.ready.then(() => ScrollTrigger.refresh(true));

    initialized = true;
    setupQuiz();
    refreshLayout();
    stage.dataset.ready = "true";
    window.__MEASLES_STORY__ = Object.freeze({
      states: STATE_ORDER.slice(),
      railStates: storySteps.map((step) => step.dataset.visualState),
      goToState,
      transitionTo,
      getState: () => ({
        index: activeIndex,
        key: STATE_ORDER[activeIndex],
        settled: stage.dataset.settled === "true",
        buttonMode: false,
        pin: pinTrigger,
        populationCount: people.length,
        populationAssets: people.map(person => person.asset),
        initialized
      })
    });
  }

  initialize();
})();

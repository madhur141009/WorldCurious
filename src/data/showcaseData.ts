/** Real-world topics, natural materials, and field observations for the interactive journal. */
export interface StudioChapter {
  id: string;
  code: string;
  label: string;
  effectTag: string;
  fieldLens: string;
}

export const STUDIO_CHAPTERS: StudioChapter[] = [
  { id: "gravity-hero", code: "01", label: "Tides & Inertia", effectTag: "Rigid-body physics", fieldLens: "Moon, ocean & gravity" },
  { id: "portal-zoom", code: "02", label: "Weather Systems", effectTag: "Typography portal", fieldLens: "Clouds & atmosphere" },
  { id: "exploded-hardware", code: "03", label: "A Volcano Within", effectTag: "Exploded geology model", fieldLens: "Crust, magma & eruption" },
  { id: "saas-bento", code: "04", label: "Ocean Currents", effectTag: "Connected-system models", fieldLens: "Water, heat & circulation" },
  { id: "particle-morph", code: "05", label: "Living Patterns", effectTag: "GPU point-cloud morph", fieldLens: "Cells, shells & symmetry" },
  { id: "spatial-gallery", code: "06", label: "Worlds in Detail", effectTag: "Liquid warp + spatial canvas", fieldLens: "Field photographs & geology" },
  { id: "holo-passes", code: "07", label: "Minerals & Light", effectTag: "Crystal optics + 3D tilt", fieldLens: "Crystal structure & colour" },
];

export interface PhysicsPillDef {
  label: string;
  accent: "amber" | "cyan" | "ivory" | "emerald" | "rose";
}

export const GRAVITY_PILLS: PhysicsPillDef[] = [
  { label: "Lunar Tides", accent: "cyan" },
  { label: "Coriolis Effect", accent: "amber" },
  { label: "Ocean Gyres", accent: "cyan" },
  { label: "Monsoon Winds", accent: "emerald" },
  { label: "Tectonic Plates", accent: "ivory" },
  { label: "Aurora Borealis", accent: "emerald" },
  { label: "Bird Migration", accent: "rose" },
  { label: "Water Cycle", accent: "cyan" },
  { label: "Lunar Orbit", accent: "ivory" },
  { label: "Volcanic Ash", accent: "amber" },
  { label: "Seed Dispersal", accent: "emerald" },
  { label: "Cloud Formation", accent: "ivory" },
  { label: "Dune Drift", accent: "amber" },
  { label: "Bioluminescence", accent: "cyan" },
];

/** Surface palettes for the interactive volcano model. */
export interface HardwareFinish {
  id: string;
  name: string;
  bodyHex: string;
  ringHex: string;
  accentHex: string;
  swatch: string;
}

export const HARDWARE_FINISHES: HardwareFinish[] = [
  { id: "basalt", name: "Basalt & Moss", bodyHex: "#29333a", ringHex: "#526153", accentHex: "#b9d78f", swatch: "#71845f" },
  { id: "cinder", name: "Cinder Cone", bodyHex: "#29211f", ringHex: "#744331", accentHex: "#ed8d52", swatch: "#9d573b" },
  { id: "snowcap", name: "Alpine Snowcap", bodyHex: "#39464c", ringHex: "#c5d5dc", accentHex: "#b9eeff", swatch: "#c5d5dc" },
  { id: "sulphur", name: "Sulphur Crystals", bodyHex: "#40361d", ringHex: "#a88b30", accentHex: "#f4df75", swatch: "#cfb646" },
];

export interface HardwareLayerSpec {
  index: string;
  name: string;
  material: string;
  tolerance: string;
  detail: string;
}

export const HARDWARE_LAYERS: HardwareLayerSpec[] = [
  { index: "L1", name: "Crater lake & ash cloud", material: "Condensed steam and volcanic ash", tolerance: "ERUPTION PHASE", detail: "Fine tephra can travel far downwind; a crater lake forms when water collects in the vent." },
  { index: "L2", name: "Crater rim", material: "Layered volcanic rock", tolerance: "VENT EDGE", detail: "The summit rim marks the opening above the central conduit." },
  { index: "L3", name: "Lava flow", material: "Basaltic andesite", tolerance: "SURFACE FLOW", detail: "Molten rock cools as it reaches the surface, leaving new layers across the volcanic slope." },
  { index: "L4", name: "Conduit & dikes", material: "Solidified magma pathways", tolerance: "UPWARD ROUTE", detail: "Magma rises through fractures and the main conduit toward the surface vent." },
  { index: "L5", name: "Magma chamber", material: "Melt and suspended crystals", tolerance: "SUBSURFACE", detail: "Magma accumulates beneath the volcano; its composition and gas content influence eruption style." },
  { index: "L6", name: "Older basement rock", material: "Compacted crustal layers", tolerance: "FOUNDATION", detail: "The volcano is built on the older rocks and tectonic setting of the surrounding crust." },
];

export interface ParticleMorphStage {
  id: string;
  code: string;
  title: string;
  fieldContext: string;
  description: string;
  accent: string;
}

export const PARTICLE_STAGES: ParticleMorphStage[] = [
  { id: "sphere", code: "01 / GYRE", title: "Ocean Gyre", fieldContext: "Coriolis + prevailing winds", description: "A rotating current system emerges at the meeting of prevailing winds, Earth's rotation, and the shape of ocean basins.", accent: "#38bdf8" },
  { id: "torus", code: "02 / CYCLONE", title: "Cyclone Spiral", fieldContext: "Rotation + pressure gradients", description: "A spiral storm gathers shape as warm air rises around a low-pressure centre. The Coriolis effect bends the larger circulation.", accent: "#f59e0b" },
  { id: "helix", code: "03 / DOUBLE HELIX", title: "DNA Structure", fieldContext: "Two nucleotide strands", description: "Two complementary strands coil into the familiar double helix, storing biological instructions in a sequence of chemical bases.", accent: "#34d399" },
  { id: "diamond", code: "04 / CRYSTAL", title: "Crystal Lattice", fieldContext: "Repeating atomic arrangement", description: "A repeating structure of particles grows into a mineral crystal. Changes in arrangement alter symmetry, cleavage, and the way light travels through it.", accent: "#c084fc" },
];

export interface WorldStudy {
  id: string;
  code: string;
  title: string;
  category: string;
  location: string;
  image: string;
  imageAlt: string;
  revealNote: string;
  summary: string;
  observations: string[];
  boardX: number;
  boardY: number;
}

const atlas = (name: string) => `/images/atlas/${name}.jpg`;

export const WORLD_STUDIES: WorldStudy[] = [
  { id: "world-ocean", code: "OBS / 01", title: "Light Below the Surface", category: "Oceanography", location: "Open ocean", image: atlas("ocean"), imageAlt: "Humpback whale beneath shafts of blue ocean light", revealNote: "Light diminishes with depth; sound travels farther underwater than it does through air.", summary: "Sunlit water, a moving giant, and the narrow band of ocean in which most photosynthesis takes place.", observations: ["Ocean currents redistribute heat.", "Sound travels roughly four times faster in seawater than in air."], boardX: -325, boardY: -145 },
  { id: "world-forest", code: "OBS / 02", title: "The Forest Canopy", category: "Ecology", location: "Temperate woodland", image: atlas("forest"), imageAlt: "Moss-covered trees and fern understory in a misty rainforest", revealNote: "A forest changes from canopy to understory to floor — each layer holds its own microclimate.", summary: "An aerial canopy gives way to ferns, moss, decaying wood, and the living soil beneath.", observations: ["Canopy shade moderates temperature and humidity below.", "Fungi and decomposers return nutrients to forest soil."], boardX: 0, boardY: -160 },
  { id: "world-desert", code: "OBS / 03", title: "Wind-Drawn Dunes", category: "Geomorphology", location: "Sahara", image: atlas("desert"), imageAlt: "Golden Sahara dunes in low morning light", revealNote: "The curved crest of a dune records the direction of prevailing winds.", summary: "Sand grains lift, travel, and settle into ridges that shift as the wind changes.", observations: ["Sand travels by rolling, sliding, and saltation.", "Many desert animals shelter through the hottest hours."], boardX: 325, boardY: -145 },
  { id: "world-polar", code: "OBS / 04", title: "Ice at the Edge", category: "Cryosphere", location: "Polar coast", image: atlas("polar"), imageAlt: "Iceberg faces reveal layers of compressed snow as waves and weather reshape them.", revealNote: "Sea ice freezes from ocean water; glaciers build on land from accumulated snow.", summary: "Iceberg faces reveal layers of compressed snow as waves and weather reshape their edges.", observations: ["Snow compresses and recrystallizes into glacial ice.", "Sea ice grows and retreats with the seasons."], boardX: -320, boardY: 155 },
  { id: "world-earth", code: "OBS / 05", title: "The Blue Horizon", category: "Earth Systems", location: "Low Earth orbit", image: atlas("earth"), imageAlt: "Cloud systems and Earth's surface seen from above", revealNote: "The atmosphere is a thin, shared boundary linking weather, water, and life.", summary: "From above, ocean, cloud, ice, and land settle into one connected planetary system.", observations: ["Water circulates between ocean, air, land, and ice.", "Clouds transport heat and fresh water around the planet."], boardX: 25, boardY: 145 },
  { id: "world-prism", code: "OBS / 06", title: "How Crystals Bend Light", category: "Mineralogy", location: "Crystal structure", image: "/images/gallery-prism.jpg", imageAlt: "Optical crystal refracting quiet rose and amber light", revealNote: "A crystal's internal arrangement can split light into different wavelengths.", summary: "Facets, inclusions, and refractive index shape the colours visible within a mineral.", observations: ["Crystal symmetry follows repeating atomic structures.", "Refraction changes as light passes between materials."], boardX: 340, boardY: 160 },
];

export interface MaterialStudy {
  id: string;
  specimen: string;
  mineral: string;
  opticalProperty: string;
  description: string;
  image: string;
  accent: "amber" | "cyan" | "violet";
  formula: string;
}

export const MATERIAL_STUDIES: MaterialStudy[] = [
  { id: "mineral-quartz", specimen: "SPECIMEN 01", mineral: "Quartz", opticalProperty: "Birefringence", description: "A hexagonal crystal lattice and a broad range of colours, from clear rock crystal to smoky varieties.", image: "/images/gallery-prism.jpg", accent: "cyan", formula: "SiO₂" },
  { id: "mineral-obsidian", specimen: "SPECIMEN 02", mineral: "Obsidian", opticalProperty: "Volcanic glass", description: "Rapidly cooled lava forms a naturally smooth glass with conchoidal fracture and deep, reflective colour.", image: "/images/artifact-glass.jpg", accent: "amber", formula: "Amorphous" },
  { id: "mineral-calcite", specimen: "SPECIMEN 03", mineral: "Calcite", opticalProperty: "Double refraction", description: "Light passing through some calcite crystals splits into two paths, making objects appear doubled.", image: "/images/gallery-sphere.jpg", accent: "violet", formula: "CaCO₃" },
];

export const REAL_WORLD_TOPICS = ["Ocean currents", "Monsoon winds", "Cloud streets", "Bird migration", "Plate tectonics", "Aurora borealis", "River deltas", "Coral bleaching", "The lunar cycle", "Seed dispersal", "Volcanic ash", "The water cycle"];
export const FIELD_NOTE_TOPICS = ["Ocean circulation", "Forest microclimates", "Desert geomorphology", "Sea ice & glaciers", "Mineral optics", "Earth's atmosphere", "Volcanic systems", "Bird migration", "The water cycle"];

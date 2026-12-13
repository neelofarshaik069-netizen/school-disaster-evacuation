/**
 * Illustrative School Campus Map Configuration (NOT TO SCALE).
 * Uses Leaflet CRS.Simple local grid [y, x] from [0, 0] to [700, 1000].
 * NOTE: These are demonstration coordinates and blocks, NOT real school
 * GIS coordinates, buildings, or certified emergency routes.
 */

export const CAMPUS_MAP_METADATA = {
  campusTitle: 'Demonstration School Campus',
  systemTitle: 'Smart School Safety',
  disclaimerBanner: 'ILLUSTRATIVE SCHOOL MAP – NOT TO SCALE',
  isRealCampusLayout: false,
  coordinateMode: 'CRS_SIMPLE_ILLUSTRATIVE',
  scaleNote: '1 illustrative grid unit = 0.25 simulated meters',
  gisReadinessContract: {
    targetBoundarySource: 'Official School Campus GIS Polygon (GeoJSON / CRS)',
    buildingFootprintFormat: 'GeoJSON FeatureCollection (Polygon + floorPlanLevels[])',
    floorPlanSupport: 'Multi-level indoor graph layers ready per building ID',
    exitsAndAssemblySource: 'Surveyed exits & certified muster polygons (Pending School Survey)',
    calibrationControlPoints: [],
  },
}

export const FLOOR_LEVELS = ['All Floors', 'Ground Floor', '1st Floor', '2nd Floor']

/**
 * Validates future imported official school campus GIS/floorplan configuration payloads.
 */
export function validateCampusGisDataset(dataset) {
  const missing = []
  if (!dataset || typeof dataset !== 'object') return { valid: false, missing: ['root object'] }
  if (!Array.isArray(dataset.buildings) || dataset.buildings.length === 0) missing.push('buildings')
  if (!Array.isArray(dataset.emergencyExits) || dataset.emergencyExits.length === 0) {
    missing.push('emergencyExits')
  }
  if (!Array.isArray(dataset.assemblyPoints) || dataset.assemblyPoints.length === 0) {
    missing.push('assemblyPoints')
  }
  return { valid: missing.length === 0, missing }
}

export const CAMPUS_BOUNDS = [
  [0, 0],
  [700, 1000],
]

export const CAMPUS_CENTER = [350, 500]
export const UNIT_TO_METERS = 0.25
export const DEFAULT_WALKING_SPEED_MPS = 1.35

export const CAMPUS_GROUNDS = [
  {
    id: 'campus-perimeter',
    name: 'Demonstration School Campus – Illustrative Layout (Not to Scale)',
    bounds: [
      [15, 25],
      [685, 975],
    ],
    fillColor: '#f1f5f9',
    borderColor: '#94a3b8',
  },
  {
    id: 'central-quad',
    name: 'Central Courtyard Quad',
    bounds: [
      [290, 390],
      [445, 550],
    ],
    fillColor: '#dcfce7',
    borderColor: '#86efac',
  },
  {
    id: 'north-field',
    name: 'North Athletic Field (AP-A)',
    bounds: [
      [505, 65],
      [665, 520],
    ],
    fillColor: '#d1fae5',
    borderColor: '#34d399',
  },
  {
    id: 'east-courts',
    name: 'East Tennis Courts (AP-B)',
    bounds: [
      [270, 780],
      [455, 950],
    ],
    fillColor: '#dbeafe',
    borderColor: '#93c5fd',
  },
  {
    id: 'south-lawn',
    name: 'South Front Lawn (AP-C)',
    bounds: [
      [35, 580],
      [165, 935],
    ],
    fillColor: '#dcfce7',
    borderColor: '#86efac',
  },
  {
    id: 'north-parking',
    name: 'North Bus Loop & Emergency Access',
    bounds: [
      [525, 575],
      [660, 940],
    ],
    fillColor: '#e2e8f0',
    borderColor: '#cbd5e1',
  },
]

export const CAMPUS_WALKWAYS = [
  // West perimeter path (Gym West Exit -> North Sports Field)
  [
    [152, 48],
    [152, 70],
  ],
  [
    [152, 48],
    [585, 48],
    [585, 290],
  ],
  // North Academic Exit -> North Sports Field
  [
    [455, 215],
    [485, 215],
    [485, 290],
    [585, 290],
  ],
  // North East connector (North Field -> Science North Exit -> Tennis Courts)
  [
    [485, 290],
    [485, 665],
    [465, 665],
  ],
  [
    [485, 665],
    [485, 862],
    [360, 862],
  ],
  // Central courtyard horizontal + vertical paths
  [
    [357, 360],
    [357, 470],
    [485, 470],
  ],
  [
    [357, 470],
    [280, 470],
    [280, 370],
    [168, 370],
    [168, 390],
  ],
  // Science South Exit -> East Courts & South Front Lawn
  [
    [290, 665],
    [260, 665],
    [260, 862],
    [360, 862],
  ],
  [
    [260, 665],
    [168, 665],
    [168, 570],
  ],
  [
    [168, 665],
    [100, 665],
    [100, 755],
  ],
  // Cafeteria East Exit -> Library West Exit & South Lawn
  [
    [152, 340],
    [152, 370],
    [168, 370],
  ],
  [
    [152, 370],
    [55, 370],
    [55, 755],
    [100, 755],
  ],
]

export const BUILDINGS = [
  {
    id: 'bldg-a',
    code: 'Block A',
    name: 'Demonstration Academic Block',
    shortName: 'Demo Academic',
    floors: 2,
    floorPlans: ['1st Floor', '2nd Floor'],
    gisStatus: 'ILLUSTRATIVE_ONLY',
    occupancy: 340,
    bounds: [
      [260, 70],
      [455, 360],
    ],
    corridor: [
      [357, 78],
      [357, 360],
    ],
    labelPos: [470, 145],
    corridorName: 'Block A Central Corridor',
  },
  {
    id: 'bldg-b',
    code: 'Block B',
    name: 'Demonstration Science & Labs Block',
    shortName: 'Demo Science',
    floors: 2,
    floorPlans: ['1st Floor', '2nd Floor'],
    gisStatus: 'ILLUSTRATIVE_ONLY',
    occupancy: 210,
    bounds: [
      [290, 580],
      [465, 750],
    ],
    corridor: [
      [290, 665],
      [465, 665],
    ],
    labelPos: [479, 608],
    corridorName: 'Block B North-South Corridor',
  },
  {
    id: 'bldg-c',
    code: 'Block C',
    name: 'Demonstration Library & Admin Block',
    shortName: 'Demo Library/Admin',
    floors: 1,
    floorPlans: ['Ground Floor'],
    gisStatus: 'ILLUSTRATIVE_ONLY',
    occupancy: 145,
    bounds: [
      [145, 390],
      [265, 570],
    ],
    corridor: [
      [168, 390],
      [168, 570],
    ],
    labelPos: [279, 480],
    corridorName: 'Block C Ground Corridor',
  },
  {
    id: 'bldg-d',
    code: 'Block D',
    name: 'Demonstration Auditorium & Dining Block',
    shortName: 'Demo Auditorium',
    floors: 1,
    floorPlans: ['Ground Floor'],
    gisStatus: 'ILLUSTRATIVE_ONLY',
    occupancy: 420,
    bounds: [
      [80, 70],
      [225, 340],
    ],
    corridor: [
      [152, 70],
      [152, 340],
    ],
    labelPos: [239, 205],
    corridorName: 'Block D Main Concourse',
  },
]

export const CLASSROOMS = [
  // Building A
  {
    id: 'room-a101',
    code: 'A-101',
    name: 'Mathematics',
    buildingId: 'bldg-a',
    buildingName: 'Block A – Demonstration Academic Block',
    floor: '1st Floor',
    capacity: 32,
    bounds: [
      [374, 80],
      [448, 210],
    ],
    center: [411, 145],
    nodeId: 'node-room-a101',
  },
  {
    id: 'room-a102',
    code: 'A-102',
    name: 'English & Literature',
    buildingId: 'bldg-a',
    buildingName: 'Block A – Demonstration Academic Block',
    floor: '1st Floor',
    capacity: 30,
    bounds: [
      [374, 220],
      [448, 350],
    ],
    center: [411, 285],
    nodeId: 'node-room-a102',
  },
  {
    id: 'room-a103',
    code: 'A-103',
    name: 'History & Social Studies',
    buildingId: 'bldg-a',
    buildingName: 'Block A – Demonstration Academic Block',
    floor: '1st Floor',
    capacity: 30,
    bounds: [
      [268, 80],
      [342, 210],
    ],
    center: [305, 145],
    nodeId: 'node-room-a103',
  },
  {
    id: 'room-a104',
    code: 'A-104',
    name: 'Computer Lab',
    buildingId: 'bldg-a',
    buildingName: 'Block A – Demonstration Academic Block',
    floor: '1st Floor',
    capacity: 28,
    bounds: [
      [268, 220],
      [342, 350],
    ],
    center: [305, 285],
    nodeId: 'node-room-a104',
  },
  // Building B
  {
    id: 'room-b201',
    code: 'B-201',
    name: 'Chemistry Lab',
    buildingId: 'bldg-b',
    buildingName: 'Block B – Demonstration Science & Labs Block',
    floor: '2nd Floor',
    capacity: 26,
    bounds: [
      [384, 588],
      [457, 652],
    ],
    center: [420, 620],
    nodeId: 'node-room-b201',
  },
  {
    id: 'room-b202',
    code: 'B-202',
    name: 'Physics Lab',
    buildingId: 'bldg-b',
    buildingName: 'Block B – Demonstration Science & Labs Block',
    floor: '2nd Floor',
    capacity: 26,
    bounds: [
      [384, 678],
      [457, 742],
    ],
    center: [420, 710],
    nodeId: 'node-room-b202',
  },
  {
    id: 'room-b203',
    code: 'B-203',
    name: 'Biology Lab',
    buildingId: 'bldg-b',
    buildingName: 'Block B – Demonstration Science & Labs Block',
    floor: '1st Floor',
    capacity: 28,
    bounds: [
      [298, 588],
      [372, 652],
    ],
    center: [335, 620],
    nodeId: 'node-room-b203',
  },
  {
    id: 'room-b204',
    code: 'B-204',
    name: 'Robotics Workshop',
    buildingId: 'bldg-b',
    buildingName: 'Block B – Demonstration Science & Labs Block',
    floor: '1st Floor',
    capacity: 24,
    bounds: [
      [298, 678],
      [372, 742],
    ],
    center: [335, 710],
    nodeId: 'node-room-b204',
  },
  // Building C
  {
    id: 'room-c101',
    code: 'C-101',
    name: 'Main Library',
    buildingId: 'bldg-c',
    buildingName: 'Block C – Demonstration Library & Admin Block',
    floor: 'Ground Floor',
    capacity: 60,
    bounds: [
      [186, 398],
      [257, 468],
    ],
    center: [222, 433],
    nodeId: 'node-room-c101',
  },
  {
    id: 'room-c102',
    code: 'C-102',
    name: 'Admin & Nurse Office',
    buildingId: 'bldg-c',
    buildingName: 'Block C – Demonstration Library & Admin Block',
    floor: 'Ground Floor',
    capacity: 18,
    bounds: [
      [186, 476],
      [257, 518],
    ],
    center: [222, 497],
    nodeId: 'node-room-c102',
  },
  {
    id: 'room-c103',
    code: 'C-103',
    name: 'Art Studio',
    buildingId: 'bldg-c',
    buildingName: 'Block C – Demonstration Library & Admin Block',
    floor: 'Ground Floor',
    capacity: 26,
    bounds: [
      [186, 526],
      [257, 562],
    ],
    center: [222, 544],
    nodeId: 'node-room-c103',
  },
  // Building D
  {
    id: 'room-d101',
    code: 'D-101',
    name: 'Main Gymnasium',
    buildingId: 'bldg-d',
    buildingName: 'Block D – Demonstration Auditorium & Dining Block',
    floor: 'Ground Floor',
    capacity: 220,
    bounds: [
      [88, 78],
      [140, 175],
    ],
    center: [114, 126],
    nodeId: 'node-room-d101',
  },
  {
    id: 'room-d102',
    code: 'D-102',
    name: 'Campus Dining Hall',
    buildingId: 'bldg-d',
    buildingName: 'Block D – Demonstration Auditorium & Dining Block',
    floor: 'Ground Floor',
    capacity: 120,
    bounds: [
      [166, 185],
      [217, 260],
    ],
    center: [191, 222],
    nodeId: 'node-room-d102',
  },
  {
    id: 'room-d103',
    code: 'D-103',
    name: 'Auditorium Hall',
    buildingId: 'bldg-d',
    buildingName: 'Block D – Demonstration Auditorium & Dining Block',
    floor: 'Ground Floor',
    capacity: 150,
    bounds: [
      [166, 268],
      [217, 332],
    ],
    center: [191, 300],
    nodeId: 'node-room-d103',
  },
]

export const EMERGENCY_EXITS = [
  {
    id: 'exit-e1',
    code: 'E1',
    name: 'North Academic Exit',
    buildingId: 'bldg-a',
    buildingName: 'Block A – Demonstration Academic Block',
    position: [455, 215],
    nodeId: 'node-exit-e1',
    widthMeters: 2.4,
    accessible: true,
  },
  {
    id: 'exit-e2',
    code: 'E2',
    name: 'Courtyard East Exit',
    buildingId: 'bldg-a',
    buildingName: 'Block A – Demonstration Academic Block',
    position: [357, 360],
    nodeId: 'node-exit-e2',
    widthMeters: 2.2,
    accessible: true,
  },
  {
    id: 'exit-e3',
    code: 'E3',
    name: 'Science North Exit',
    buildingId: 'bldg-b',
    buildingName: 'Block B – Demonstration Science & Labs Block',
    position: [465, 665],
    nodeId: 'node-exit-e3',
    widthMeters: 2.0,
    accessible: true,
  },
  {
    id: 'exit-e4',
    code: 'E4',
    name: 'Science South Exit',
    buildingId: 'bldg-b',
    buildingName: 'Block B – Demonstration Science & Labs Block',
    position: [290, 665],
    nodeId: 'node-exit-e4',
    widthMeters: 2.0,
    accessible: true,
  },
  {
    id: 'exit-e5',
    code: 'E5',
    name: 'Library West Exit',
    buildingId: 'bldg-c',
    buildingName: 'Block C – Demonstration Library & Admin Block',
    position: [168, 390],
    nodeId: 'node-exit-e5',
    widthMeters: 2.4,
    accessible: true,
  },
  {
    id: 'exit-e6',
    code: 'E6',
    name: 'Admin East Exit',
    buildingId: 'bldg-c',
    buildingName: 'Block C – Demonstration Library & Admin Block',
    position: [168, 570],
    nodeId: 'node-exit-e6',
    widthMeters: 2.4,
    accessible: true,
  },
  {
    id: 'exit-e7',
    code: 'E7',
    name: 'Gym West Perimeter Exit',
    buildingId: 'bldg-d',
    buildingName: 'Block D – Demonstration Auditorium & Dining Block',
    position: [152, 70],
    nodeId: 'node-exit-e7',
    widthMeters: 3.0,
    accessible: true,
  },
  {
    id: 'exit-e8',
    code: 'E8',
    name: 'Cafeteria East Exit',
    buildingId: 'bldg-d',
    buildingName: 'Block D – Demonstration Auditorium & Dining Block',
    position: [152, 340],
    nodeId: 'node-exit-e8',
    widthMeters: 2.6,
    accessible: true,
  },
]

export const ASSEMBLY_POINTS = [
  {
    id: 'assembly-a',
    code: 'AP-A',
    name: 'North Sports Field',
    locationDesc: 'Open athletic turf north of Building A & D',
    capacity: 600,
    simulatedOccupancy: 145,
    position: [585, 290],
    radius: 58,
    nodeId: 'node-ap-a',
    primaryFor: 'Blocks A & D (West)',
  },
  {
    id: 'assembly-b',
    code: 'AP-B',
    name: 'East Tennis Courts',
    locationDesc: 'Fenced paved courts east of Science Block',
    capacity: 350,
    simulatedOccupancy: 92,
    position: [360, 862],
    radius: 48,
    nodeId: 'node-ap-b',
    primaryFor: 'Block B (Science)',
  },
  {
    id: 'assembly-c',
    code: 'AP-C',
    name: 'South Front Lawn',
    locationDesc: 'Open grass plaza near main campus entrance',
    capacity: 450,
    simulatedOccupancy: 118,
    position: [100, 755],
    radius: 52,
    nodeId: 'node-ap-c',
    primaryFor: 'Blocks C & D (East)',
  },
]

/**
 * Full catalog of campus hazards activated by scenarios or manually toggled.
 */
export const HAZARD_CATALOG = [
  {
    id: 'hazard-fire-bldg-a',
    title: 'Active Fire & High Heat',
    location: 'Block A East Wing / Courtyard Exit (E2)',
    affectedBuildingIds: ['bldg-a'],
    severity: 'critical',
    position: [357, 360],
    radius: 28,
    description: 'Fire alarm triggered near Block A East stairwell; Exit E2 is blocked by flames and heat.',
  },
  {
    id: 'hazard-chem-spill',
    title: 'Chemical Spill & Toxic Fumes',
    location: 'Block B North Exit (E3)',
    affectedBuildingIds: ['bldg-b'],
    severity: 'critical',
    position: [466, 665],
    radius: 26,
    description: 'Hazardous chemical spill blocking Science North Exit (E3). Evacuate south via Exit E4.',
  },
  {
    id: 'hazard-earthquake-debris',
    title: 'Structural Debris & Fallen Masonry',
    location: 'Central Courtyard & Admin East Walkway',
    affectedBuildingIds: ['bldg-a', 'bldg-c'],
    severity: 'critical',
    position: [357, 420],
    radius: 30,
    description: 'Earthquake debris obstructing Courtyard East Exit (E2) and central plaza walkway.',
  },
  {
    id: 'hazard-powerline-admin',
    title: 'Downed Electrical Line',
    location: 'Admin East Exit (E6) Walkway',
    affectedBuildingIds: ['bldg-c'],
    severity: 'critical',
    position: [168, 588],
    radius: 26,
    description: 'Live downed utility line blocking Admin East Exit (E6) toward South Front Lawn.',
  },
  {
    id: 'hazard-heavy-smoke',
    title: 'Dense Smoke Plume',
    location: 'Cafeteria East Exit (E8) & Library West Path',
    affectedBuildingIds: ['bldg-d', 'bldg-c'],
    severity: 'warning',
    position: [152, 348],
    radius: 28,
    description: 'Heavy smoke reducing visibility at Cafeteria East Exit (E8); exit marked UNSAFE.',
  },
  {
    id: 'hazard-flood-south',
    title: 'Flash Flooding & Standing Water',
    location: 'South Front Lawn (AP-C) & South Walkway',
    affectedBuildingIds: ['bldg-c', 'bldg-d'],
    severity: 'critical',
    position: [100, 755],
    radius: 68,
    description: 'Floodwater submerging South Front Lawn (AP-C) and South Perimeter path. Reroute to AP-A or AP-B.',
  },
  {
    id: 'hazard-blocked-north',
    title: 'Jammed Fire Door Obstruction',
    location: 'North Academic Exit (E1)',
    affectedBuildingIds: ['bldg-a'],
    severity: 'critical',
    position: [455, 215],
    radius: 22,
    description: 'North Academic Exit (E1) mechanically jammed. Use Courtyard East Exit (E2).',
  },
  {
    id: 'hazard-power-outage-b',
    title: 'Emergency Lighting Failure',
    location: 'Block B South Exit (E4) & Corridor',
    affectedBuildingIds: ['bldg-b'],
    severity: 'warning',
    position: [290, 665],
    radius: 22,
    description: 'Backup lighting outage at Science South Exit (E4); exit marked UNSAFE during darkness.',
  },
  {
    id: 'hazard-cyclone-wind',
    title: 'Severe Cyclone Wind & Fallen Trees',
    location: 'North Sports Field (AP-A) & West Perimeter',
    affectedBuildingIds: ['bldg-a', 'bldg-d'],
    severity: 'critical',
    position: [585, 290],
    radius: 64,
    description: 'High cyclone winds and downed trees make North Sports Field (AP-A) unsafe. Redirect to sheltered AP-B or AP-C.',
  },
]

/**
 * 8 Selectable Emergency Scenarios matching system requirements.
 */
export const EMERGENCY_SCENARIOS = [
  {
    id: 'chemical-spill',
    label: 'Science Laboratory Chemical Spill',
    shortLabel: 'Chemical Spill',
    severity: 'critical',
    isEmergency: true,
    activeHazardIds: ['hazard-chem-spill'],
    manualUnsafeExits: [],
    manualBlockedExits: [],
    whatHappened: 'A simulated hazardous chemical spill with fumes has been reported.',
    where: 'Block B (Demonstration Science & Labs) near North Exit E3.',
    whatIsAffected: 'Exit E3 is blocked and the northern walkway outside Block B is unsafe.',
    recommendation:
      'Block B occupants are redirected south through verified safe Exit E4 toward AP-B or AP-C.',
    summary:
      'Chemical spill at Science North Exit (E3). Exit E3 is blocked; Block B rooms automatically reroute south through safe Exit E4.',
  },
  {
    id: 'fire-emergency',
    label: 'Fire Emergency',
    shortLabel: 'Fire Emergency',
    severity: 'critical',
    isEmergency: true,
    activeHazardIds: ['hazard-fire-bldg-a', 'hazard-heavy-smoke'],
    manualUnsafeExits: [],
    manualBlockedExits: [],
    whatHappened: 'A simulated fire alarm and dense smoke conditions are active.',
    where: 'Block A East Wing (Exit E2) and Block D East Walkway (Exit E8).',
    whatIsAffected: 'Exits E2 and E8 and the courtyard connector paths are blocked or unsafe.',
    recommendation:
      'Use verified safe Exits E1, E5, E6, and E7 away from heat and smoke toward AP-A or AP-C.',
    summary:
      'Fire emergency in Block A East Wing and smoke near Block D East. Exits E2 and E8 are avoided; routes prioritize E1, E5, E6, and E7.',
  },
  {
    id: 'earthquake',
    label: 'Earthquake',
    shortLabel: 'Earthquake',
    severity: 'critical',
    isEmergency: true,
    activeHazardIds: ['hazard-earthquake-debris', 'hazard-powerline-admin'],
    manualUnsafeExits: ['exit-e3'],
    manualBlockedExits: [],
    whatHappened: 'Simulated seismic shaking caused fallen debris and a downed electrical line.',
    where: 'Central Courtyard Plaza and Admin East Exit (E6) walkway.',
    whatIsAffected: 'Exit E6 is blocked, Courtyard paths are obstructed, and Exit E3 is flagged unsafe for structural check.',
    recommendation:
      'Evacuate via open perimeter exits E1, E4, E5, E7, and E8 to open outdoor assembly zones.',
    summary:
      'Seismic debris in Central Courtyard and downed utility line near E6. Exits E2/E6 are avoided and E3 is marked unsafe for inspection.',
  },
  {
    id: 'heavy-smoke',
    label: 'Heavy Smoke',
    shortLabel: 'Heavy Smoke',
    severity: 'warning',
    isEmergency: true,
    activeHazardIds: ['hazard-heavy-smoke', 'hazard-earthquake-debris'],
    manualUnsafeExits: [],
    manualBlockedExits: [],
    whatHappened: 'Simulated dense smoke is reducing corridor and walkway visibility.',
    where: 'Between Block D East (Exit E8) and the Central Courtyard.',
    whatIsAffected: 'Cafeteria East Exit (E8) and Central Courtyard walkways are unsafe.',
    recommendation:
      'Stay low, avoid smoky corridors, and evacuate via clear exits E1, E5, E6, or E7.',
    summary:
      'Dense smoke detected between Block D East and Block C West. Exit E8 and Courtyard paths are bypassed.',
  },
  {
    id: 'flood',
    label: 'Flood',
    shortLabel: 'Flood',
    severity: 'critical',
    isEmergency: true,
    activeHazardIds: ['hazard-flood-south'],
    manualUnsafeExits: [],
    manualBlockedExits: [],
    whatHappened: 'Simulated flash flooding has submerged the southern campus grounds.',
    where: 'South Front Lawn (AP-C) and the South Perimeter walkway.',
    whatIsAffected: 'Assembly Point AP-C is unsafe and flooded outdoor paths are closed.',
    recommendation:
      'Never assemble at AP-C. All routes automatically redirect north or east to safe AP-A and AP-B.',
    summary:
      'Flash flooding has submerged South Front Lawn (AP-C) and South Perimeter walkway. All routes automatically redirect to safe AP-A and AP-B zones.',
  },
  {
    id: 'cyclone',
    label: 'Cyclone',
    shortLabel: 'Cyclone',
    severity: 'critical',
    isEmergency: true,
    activeHazardIds: ['hazard-cyclone-wind'],
    manualUnsafeExits: ['exit-e7'],
    manualBlockedExits: [],
    whatHappened: 'A simulated severe cyclone is causing extreme gusts and fallen tree debris.',
    where: 'North Sports Field (AP-A) and the exposed West Perimeter corridor (E7).',
    whatIsAffected: 'Assembly Point AP-A is unsafe and Gym West Exit (E7) is flagged UNSAFE.',
    recommendation:
      'Avoid North Sports Field (AP-A) and Exit E7. Evacuate via sheltered East/South corridors to AP-B or AP-C.',
    summary:
      'Cyclone winds and fallen trees compromise North Sports Field (AP-A) and Exit E7. Routes redirect to AP-B and AP-C.',
  },
  {
    id: 'blocked-exit',
    label: 'Blocked Emergency Exit',
    shortLabel: 'Blocked Exit',
    severity: 'warning',
    isEmergency: true,
    activeHazardIds: ['hazard-blocked-north', 'hazard-chem-spill'],
    manualUnsafeExits: [],
    manualBlockedExits: [],
    whatHappened: 'Simulated door obstructions have blocked primary north building exits.',
    where: 'Block A North Exit (E1) and Block B Science North Exit (E3).',
    whatIsAffected: 'Exits E1 and E3 cannot be opened.',
    recommendation:
      'Block A rooms reroute east through Exit E2; Block B rooms reroute south through Exit E4.',
    summary:
      'Exits E1 (North Academic) and E3 (Science North) are obstructed. Block A reroutes via Courtyard Exit E2; Block B reroutes via Exit E4.',
  },
  {
    id: 'power-failure',
    label: 'Power Failure',
    shortLabel: 'Power Failure',
    severity: 'warning',
    isEmergency: true,
    activeHazardIds: ['hazard-power-outage-b', 'hazard-powerline-admin'],
    manualUnsafeExits: [],
    manualBlockedExits: [],
    whatHappened: 'Simulated campus power outage and emergency lighting failure.',
    where: 'Block B South Exit (E4) and Admin East Exit (E6) walkway.',
    whatIsAffected: 'Exit E4 is unlit (unsafe) and Exit E6 has a downed line hazard.',
    recommendation:
      'Use illuminated open exits E3 (Block B North) and E5 (Library West) to reach safe zones.',
    summary:
      'Campus grid outage affecting Block B South (E4) emergency lights and Admin East (E6) walkway. Routes use illuminated exits E3 and E5.',
  },
  {
    id: 'standard-drill',
    label: 'Standard Evacuation Drill',
    shortLabel: 'Normal / All Clear',
    severity: 'normal',
    isEmergency: false,
    activeHazardIds: [],
    manualUnsafeExits: [],
    manualBlockedExits: [],
    whatHappened: 'No active emergency hazards. Campus is in Normal / Standard Drill mode.',
    where: 'All illustrative campus demonstration blocks A–D and outdoor grounds.',
    whatIsAffected: 'No buildings, exits, or assembly points are obstructed.',
    recommendation:
      'Follow shortest verified evacuation routes from each classroom to the nearest assembly point.',
    summary:
      'Normal / All Clear conditions. All 8 exits are OPEN, all 3 assembly points are SAFE, and baseline evacuation paths are active.',
  },
]

/**
 * Walkable graph nodes connecting classrooms, corridors, emergency exits, walkways, and assembly points.
 */
export const NAVIGATION_NODES = {
  // Building A internal nodes
  'node-room-a101': { pos: [411, 145], label: 'Room A-101 (Mathematics)', type: 'room' },
  'node-room-a102': { pos: [411, 285], label: 'Room A-102 (English & Literature)', type: 'room' },
  'node-room-a103': { pos: [305, 145], label: 'Room A-103 (History & Social Studies)', type: 'room' },
  'node-room-a104': { pos: [305, 285], label: 'Room A-104 (Computer Lab)', type: 'room' },
  'node-cor-a-west': { pos: [357, 145], label: 'Block A western corridor', type: 'corridor' },
  'node-cor-a-mid': { pos: [357, 215], label: 'Block A central corridor', type: 'corridor' },
  'node-cor-a-east': { pos: [357, 285], label: 'Block A eastern corridor', type: 'corridor' },
  'node-exit-e1': { pos: [455, 215], label: 'Emergency Exit E1 (North Academic Exit)', type: 'exit', exitId: 'exit-e1' },
  'node-exit-e2': { pos: [357, 360], label: 'Emergency Exit E2 (Courtyard East Exit)', type: 'exit', exitId: 'exit-e2' },

  // Building B internal nodes
  'node-room-b201': { pos: [420, 620], label: 'Room B-201 (Chemistry Lab)', type: 'room' },
  'node-room-b202': { pos: [420, 710], label: 'Room B-202 (Physics Lab)', type: 'room' },
  'node-room-b203': { pos: [335, 620], label: 'Room B-203 (Biology Lab)', type: 'room' },
  'node-room-b204': { pos: [335, 710], label: 'Room B-204 (Robotics Workshop)', type: 'room' },
  'node-cor-b-north': { pos: [420, 665], label: 'Block B northern corridor', type: 'corridor' },
  'node-cor-b-south': { pos: [335, 665], label: 'Block B southern corridor', type: 'corridor' },
  'node-exit-e3': { pos: [465, 665], label: 'Emergency Exit E3 (Science North Exit)', type: 'exit', exitId: 'exit-e3' },
  'node-exit-e4': { pos: [290, 665], label: 'Emergency Exit E4 (Science South Exit)', type: 'exit', exitId: 'exit-e4' },

  // Building C internal nodes
  'node-room-c101': { pos: [222, 433], label: 'Room C-101 (Main Library)', type: 'room' },
  'node-room-c102': { pos: [222, 497], label: 'Room C-102 (Admin & Nurse Office)', type: 'room' },
  'node-room-c103': { pos: [222, 544], label: 'Room C-103 (Art Studio)', type: 'room' },
  'node-cor-c-west': { pos: [168, 433], label: 'Block C western corridor', type: 'corridor' },
  'node-cor-c-mid': { pos: [168, 497], label: 'Block C central corridor', type: 'corridor' },
  'node-cor-c-east': { pos: [168, 544], label: 'Block C eastern corridor', type: 'corridor' },
  'node-exit-e5': { pos: [168, 390], label: 'Emergency Exit E5 (Library West Exit)', type: 'exit', exitId: 'exit-e5' },
  'node-exit-e6': { pos: [168, 570], label: 'Emergency Exit E6 (Admin East Exit)', type: 'exit', exitId: 'exit-e6' },

  // Building D internal nodes
  'node-room-d101': { pos: [114, 126], label: 'Room D-101 (Main Gymnasium)', type: 'room' },
  'node-room-d102': { pos: [191, 222], label: 'Room D-102 (Campus Dining Hall)', type: 'room' },
  'node-room-d103': { pos: [191, 300], label: 'Room D-103 (Auditorium Hall)', type: 'room' },
  'node-cor-d-west': { pos: [152, 126], label: 'Gymnasium concourse', type: 'corridor' },
  'node-cor-d-mid': { pos: [152, 222], label: 'Cafeteria hallway', type: 'corridor' },
  'node-cor-d-east': { pos: [152, 300], label: 'Auditorium hallway', type: 'corridor' },
  'node-exit-e7': { pos: [152, 70], label: 'Emergency Exit E7 (Gym West Perimeter Exit)', type: 'exit', exitId: 'exit-e7' },
  'node-exit-e8': { pos: [152, 340], label: 'Emergency Exit E8 (Cafeteria East Exit)', type: 'exit', exitId: 'exit-e8' },

  // Outdoor Walkway Junctions
  'node-walk-west-s': { pos: [152, 48], label: 'West Perimeter Path (South)', type: 'walkway' },
  'node-walk-west-n': { pos: [585, 48], label: 'West Perimeter Path (North)', type: 'walkway' },
  'node-walk-north-a': { pos: [485, 215], label: 'North Academic Walkway', type: 'walkway' },
  'node-walk-north-f': { pos: [485, 290], label: 'North Field Entrance Path', type: 'walkway' },
  'node-walk-north-q': { pos: [485, 470], label: 'North Quad Walkway', type: 'walkway' },
  'node-walk-north-b': { pos: [485, 665], label: 'North Science Walkway', type: 'walkway' },
  'node-walk-ne-corner': { pos: [485, 862], label: 'North-East Courts Path', type: 'walkway' },
  'node-walk-quad': { pos: [357, 470], label: 'Central Courtyard Plaza', type: 'walkway' },
  'node-walk-quad-sw': { pos: [280, 470], label: 'Courtyard South Path', type: 'walkway' },
  'node-walk-c-west-out': { pos: [280, 370], label: 'Library North-West Path', type: 'walkway' },
  'node-walk-c-gate': { pos: [168, 370], label: 'Library Plaza Junction', type: 'walkway' },
  'node-walk-d-east-out': { pos: [152, 370], label: 'Cafeteria East Walkway', type: 'walkway' },
  'node-walk-south-sw': { pos: [55, 370], label: 'South Perimeter Path (West)', type: 'walkway' },
  'node-walk-south-se': { pos: [55, 755], label: 'South Perimeter Path (East)', type: 'walkway' },
  'node-walk-sci-south': { pos: [260, 665], label: 'Science South Junction', type: 'walkway' },
  'node-walk-courts-sw': { pos: [260, 862], label: 'Tennis Courts South Path', type: 'walkway' },
  'node-walk-admin-east': { pos: [168, 665], label: 'East Lawn Walkway', type: 'walkway' },
  'node-walk-lawn-n': { pos: [100, 665], label: 'Front Lawn West Path', type: 'walkway' },

  // Assembly Points
  'node-ap-a': { pos: [585, 290], label: 'Assembly Point AP-A (North Sports Field)', type: 'assembly', assemblyId: 'assembly-a' },
  'node-ap-b': { pos: [360, 862], label: 'Assembly Point AP-B (East Tennis Courts)', type: 'assembly', assemblyId: 'assembly-b' },
  'node-ap-c': { pos: [100, 755], label: 'Assembly Point AP-C (South Front Lawn)', type: 'assembly', assemblyId: 'assembly-c' },
}

export const NAVIGATION_EDGES = [
  // Building A indoor
  ['node-room-a101', 'node-cor-a-west'],
  ['node-room-a103', 'node-cor-a-west'],
  ['node-room-a102', 'node-cor-a-east'],
  ['node-room-a104', 'node-cor-a-east'],
  ['node-cor-a-west', 'node-cor-a-mid'],
  ['node-cor-a-mid', 'node-cor-a-east'],
  ['node-cor-a-mid', 'node-exit-e1'],
  ['node-cor-a-east', 'node-exit-e2'],

  // Building B indoor
  ['node-room-b201', 'node-cor-b-north'],
  ['node-room-b202', 'node-cor-b-north'],
  ['node-room-b203', 'node-cor-b-south'],
  ['node-room-b204', 'node-cor-b-south'],
  ['node-cor-b-north', 'node-cor-b-south'],
  ['node-cor-b-north', 'node-exit-e3'],
  ['node-cor-b-south', 'node-exit-e4'],

  // Building C indoor
  ['node-room-c101', 'node-cor-c-west'],
  ['node-room-c102', 'node-cor-c-mid'],
  ['node-room-c103', 'node-cor-c-east'],
  ['node-cor-c-west', 'node-cor-c-mid'],
  ['node-cor-c-mid', 'node-cor-c-east'],
  ['node-cor-c-west', 'node-exit-e5'],
  ['node-cor-c-east', 'node-exit-e6'],

  // Building D indoor
  ['node-room-d101', 'node-cor-d-west'],
  ['node-room-d102', 'node-cor-d-mid'],
  ['node-room-d103', 'node-cor-d-east'],
  ['node-cor-d-west', 'node-cor-d-mid'],
  ['node-cor-d-mid', 'node-cor-d-east'],
  ['node-cor-d-west', 'node-exit-e7'],
  ['node-cor-d-east', 'node-exit-e8'],

  // Outdoor walkways
  ['node-exit-e7', 'node-walk-west-s'],
  ['node-walk-west-s', 'node-walk-west-n'],
  ['node-walk-west-n', 'node-ap-a'],

  ['node-exit-e1', 'node-walk-north-a'],
  ['node-walk-north-a', 'node-walk-north-f'],
  ['node-walk-north-f', 'node-ap-a'],
  ['node-walk-north-f', 'node-walk-north-q'],
  ['node-walk-north-q', 'node-walk-north-b'],

  ['node-exit-e2', 'node-walk-quad'],
  ['node-walk-quad', 'node-walk-north-q'],
  ['node-walk-quad', 'node-walk-quad-sw'],
  ['node-walk-quad-sw', 'node-walk-c-west-out'],
  ['node-walk-c-west-out', 'node-walk-c-gate'],
  ['node-walk-c-gate', 'node-exit-e5'],

  ['node-exit-e3', 'node-walk-north-b'],
  ['node-walk-north-b', 'node-walk-ne-corner'],
  ['node-walk-ne-corner', 'node-ap-b'],

  ['node-exit-e4', 'node-walk-sci-south'],
  ['node-walk-sci-south', 'node-walk-courts-sw'],
  ['node-walk-courts-sw', 'node-ap-b'],
  ['node-walk-sci-south', 'node-walk-admin-east'],

  ['node-exit-e6', 'node-walk-admin-east'],
  ['node-walk-admin-east', 'node-walk-lawn-n'],
  ['node-walk-lawn-n', 'node-ap-c'],

  ['node-exit-e8', 'node-walk-d-east-out'],
  ['node-walk-d-east-out', 'node-walk-c-gate'],
  ['node-walk-d-east-out', 'node-walk-south-sw'],
  ['node-walk-south-sw', 'node-walk-south-se'],
  ['node-walk-south-se', 'node-ap-c'],
]

export const BASELINE_SAFE_ROUTES = [
  {
    id: 'baseline-a',
    label: 'Block A Primary Route',
    points: [
      [357, 215],
      [455, 215],
      [485, 215],
      [485, 290],
      [585, 290],
    ],
  },
  {
    id: 'baseline-b',
    label: 'Block B Primary Route',
    points: [
      [335, 665],
      [290, 665],
      [260, 665],
      [260, 862],
      [360, 862],
    ],
  },
  {
    id: 'baseline-c',
    label: 'Block C Primary Route',
    points: [
      [168, 497],
      [168, 570],
      [168, 665],
      [100, 665],
      [100, 755],
    ],
  },
  {
    id: 'baseline-d',
    label: 'Block D Primary Route',
    points: [
      [152, 126],
      [152, 70],
      [152, 48],
      [585, 48],
      [585, 290],
    ],
  },
]

/**
 * Builds a school-specific campus configuration by overriding the illustrative
 * demonstration buildings, classrooms, exits, assembly points, or path graph.
 */
export function createSchoolCampusConfig(overrides = {}) {
  return {
    metadata: { ...CAMPUS_MAP_METADATA, ...(overrides.metadata || {}) },
    bounds: overrides.bounds || CAMPUS_BOUNDS,
    buildings: overrides.buildings || BUILDINGS,
    classrooms: overrides.classrooms || CLASSROOMS,
    emergencyExits: overrides.emergencyExits || EMERGENCY_EXITS,
    assemblyPoints: overrides.assemblyPoints || ASSEMBLY_POINTS,
    navigationNodes: overrides.navigationNodes || NAVIGATION_NODES,
    navigationEdges: overrides.navigationEdges || NAVIGATION_EDGES,
  }
}

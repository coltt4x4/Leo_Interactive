/** Topic definition:
 *  id, world, nameKey, icon, ccss[], levels[lo,hi], activity, gen, explainKey, lesson?
 */
export const WORLDS = [
  { id: 'k', grade: 'K', nameKey: 'world.k', icon: '🌱', color: '#7bb661', blurbKey: 'world.k.blurb', topics: [
    { id: 'k.count',      nameKey: 'topic.k.count',      icon: '🍎', ccss: ['K.CC.B.4','K.CC.B.5'], levels: [1,2], activity: 'count',   gen: 'countObjects',   explainKey: 'ex.k.count' },
    { id: 'k.recognize',  nameKey: 'topic.k.recognize',  icon: '🔢', ccss: ['K.CC.A.1','K.CC.A.3'], levels: [1,3], activity: 'mc',      gen: 'recognizeNumber',explainKey: 'ex.k.recognize' },
    { id: 'k.match',      nameKey: 'topic.k.match',      icon: '🧩', ccss: ['K.CC.B.5'],             levels: [1,2], activity: 'match',   gen: 'matchQuantity',  explainKey: 'ex.k.match' },
    { id: 'k.compare',    nameKey: 'topic.k.compare',    icon: '⚖️', ccss: ['K.CC.C.6','K.CC.C.7'],  levels: [1,3], activity: 'mc',      gen: 'compareQty',     explainKey: 'ex.k.compare' },
    { id: 'k.sequence',   nameKey: 'topic.k.sequence',   icon: '➡️', ccss: ['K.CC.A.2'],             levels: [1,3], activity: 'entry',   gen: 'numberSequence', explainKey: 'ex.k.sequence' },
    { id: 'k.addsub',     nameKey: 'topic.k.addsub',     icon: '➕', ccss: ['K.OA.A.1','K.OA.A.2','K.OA.A.3'], levels: [1,3], activity: 'entry', gen: 'addSub10', explainKey: 'ex.k.addsub' },
    { id: 'k.shapes',     nameKey: 'topic.k.shapes',     icon: '🔺', ccss: ['K.G.A.1','K.G.A.2','K.G.B.4','K.M.A.3'], levels: [1,2], activity: 'mc', gen: 'shapeID', explainKey: 'ex.k.shapes' },
    { id: 'k.sort',       nameKey: 'topic.k.sort',       icon: '🔁', ccss: ['K.MD.A.2','K.G.3'],     levels: [1,2], activity: 'sort',    gen: 'sortPattern',    explainKey: 'ex.k.sort' },
    { id: 'k.measure',    nameKey: 'topic.k.measure',    icon: '📏', ccss: ['K.MD.A.1','K.MD.A.2'],  levels: [1,3], activity: 'mc',      gen: 'compareMeasure', explainKey: 'ex.k.measure' }
  ]},
  { id: 'g1', grade: '1', nameKey: 'world.g1', icon: '🌲', color: '#3f8f5f', blurbKey: 'world.g1.blurb', topics: [
    { id: 'g1.addsub20',   nameKey: 'topic.g1.addsub20',   icon: '➕', ccss: ['1.OA.C.6','1.OA.B.3'], levels: [1,3], activity: 'entry', gen: 'addSub20', explainKey: 'ex.g1.addsub20' },
    { id: 'g1.count120',   nameKey: 'topic.g1.count120',   icon: '🔟', ccss: ['1.NBT.A.1'],           levels: [1,3], activity: 'entry', gen: 'count120', explainKey: 'ex.g1.count120' },
    { id: 'g1.tensones',   nameKey: 'topic.g1.tensones',   icon: '🧱', ccss: ['1.NBT.B.2','1.NBT.B.3'], levels: [1,3], activity: 'entry', gen: 'tensOnes', explainKey: 'ex.g1.tensones' },
    { id: 'g1.missing',    nameKey: 'topic.g1.missing',    icon: '❓', ccss: ['1.OA.D.7'],            levels: [1,3], activity: 'entry', gen: 'missingNumber', explainKey: 'ex.g1.missing' },
    { id: 'g1.compare2',   nameKey: 'topic.g1.compare2',   icon: '⚖️', ccss: ['1.NBT.B.3'],           levels: [1,3], activity: 'mc', gen: 'compareNumbers', explainKey: 'ex.g1.compare2' },
    { id: 'g1.word',       nameKey: 'topic.g1.word',       icon: '📖', ccss: ['1.OA.A.1','1.OA.A.2'], levels: [1,3], activity: 'entry', gen: 'wordProblem', explainKey: 'ex.g1.word' },
    { id: 'g1.clock',      nameKey: 'topic.g1.clock',      icon: '🕐', ccss: ['1.MD.B.3'],            levels: [1,2], activity: 'builder', gen: 'clockTime', explainKey: 'ex.g1.clock' },
    { id: 'g1.measure',    nameKey: 'topic.g1.measure',    icon: '📐', ccss: ['1.MD.A.1','1.MD.A.2'], levels: [1,2], activity: 'mc', gen: 'measureLength', explainKey: 'ex.g1.measure' },
    { id: 'g1.shapes',     nameKey: 'topic.g1.shapes',     icon: '🔷', ccss: ['1.G.A.1','1.G.A.2','1.G.A.3'], levels: [1,3], activity: 'mc', gen: 'shapeCompose', explainKey: 'ex.g1.shapes' }
  ]},
  { id: 'g2', grade: '2', nameKey: 'world.g2', icon: '🏝️', color: '#2f8f8a', blurbKey: 'world.g2.blurb', topics: [
    { id: 'g2.addsub100',  nameKey: 'topic.g2.addsub100',  icon: '➕', ccss: ['2.NBT.B.5','2.NBT.B.6','2.OA.A.1'], levels: [1,3], activity: 'entry', gen: 'addSub100', explainKey: 'ex.g2.addsub100' },
    { id: 'g2.place3',     nameKey: 'topic.g2.place3',     icon: '🧱', ccss: ['2.NBT.A.1','2.NBT.A.2'], levels: [1,3], activity: 'entry', gen: 'placeValue3', explainKey: 'ex.g2.place3' },
    { id: 'g2.compare1000',nameKey: 'topic.g2.compare1000',icon: '⚖️', ccss: ['2.NBT.A.4','2.NBT.A.3'], levels: [1,3], activity: 'mc', gen: 'compareNumbers', explainKey: 'ex.g2.compare1000' },
    { id: 'g2.equalgroups',nameKey: 'topic.g2.equalgroups',icon: '✖️', ccss: ['2.OA.A.1','2.OA.C.4'], levels: [1,2], activity: 'array', gen: 'equalGroups', explainKey: 'ex.g2.equalgroups' },
    { id: 'g2.oddeven',    nameKey: 'topic.g2.oddeven',    icon: '🎲', ccss: ['2.OA.C.3'], levels: [1,2], activity: 'mc', gen: 'oddEven', explainKey: 'ex.g2.oddeven' },
    { id: 'g2.money',      nameKey: 'topic.g2.money',      icon: '🪙', ccss: ['2.MD.C.8'], levels: [1,3], activity: 'entry', gen: 'moneyCount', explainKey: 'ex.g2.money' },
    { id: 'g2.clock5',     nameKey: 'topic.g2.clock5',     icon: '🕒', ccss: ['2.MD.C.7'], levels: [1,3], activity: 'builder', gen: 'clockFive', explainKey: 'ex.g2.clock5' },
    { id: 'g2.units',      nameKey: 'topic.g2.units',      icon: '📏', ccss: ['2.MD.A.1','2.MD.A.2','2.MD.A.3'], levels: [1,3], activity: 'entry', gen: 'measureUnits', explainKey: 'ex.g2.units' },
    { id: 'g2.graphs',     nameKey: 'topic.g2.graphs',     icon: '📊', ccss: ['2.MD.D.10'], levels: [1,3], activity: 'entry', gen: 'barGraph', explainKey: 'ex.g2.graphs' },
    { id: 'g2.fracshapes', nameKey: 'topic.g2.fracshapes', icon: '🍕', ccss: ['2.G.A.3'], levels: [1,2], activity: 'builder', gen: 'fractionShapes', explainKey: 'ex.g2.fracshapes' }
  ]},
  { id: 'g3', grade: '3', nameKey: 'world.g3', icon: '⛰️', color: '#6a6fb5', blurbKey: 'world.g3.blurb', topics: [
    { id: 'g3.muldiv',     nameKey: 'topic.g3.muldiv',     icon: '✖️', ccss: ['3.OA.A.3','3.OA.B.6'], levels: [1,3], activity: 'entry', gen: 'mulDiv100', explainKey: 'ex.g3.muldiv' },
    { id: 'g3.tables',     nameKey: 'topic.g3.tables',     icon: '📋', ccss: ['3.OA.C.7','3.OA.A.4'], levels: [1,3], activity: 'entry', gen: 'tables', explainKey: 'ex.g3.tables' },
    { id: 'g3.multistep',  nameKey: 'topic.g3.multistep',  icon: '🪜', ccss: ['3.OA.D.8','3.NBT.A.2'], levels: [1,3], activity: 'entry', gen: 'multiStep', explainKey: 'ex.g3.multistep' },
    { id: 'g3.rounding',   nameKey: 'topic.g3.rounding',   icon: '🎯', ccss: ['3.NBT.A.1','3.NBT.A.3'], levels: [1,3], activity: 'entry', gen: 'rounding', explainKey: 'ex.g3.rounding' },
    { id: 'g3.fracline',   nameKey: 'topic.g3.fracline',   icon: '📍', ccss: ['3.NF.A.2'], levels: [1,3], activity: 'builder', gen: 'fractionLine', explainKey: 'ex.g3.fracline' },
    { id: 'g3.eqfrac',     nameKey: 'topic.g3.eqfrac',     icon: '🟰', ccss: ['3.NF.A.3'], levels: [1,3], activity: 'mc', gen: 'equivalentFractions', explainKey: 'ex.g3.eqfrac' },
    { id: 'g3.cmpfrac',    nameKey: 'topic.g3.cmpfrac',    icon: '⚖️', ccss: ['3.NF.A.3'], levels: [1,3], activity: 'mc', gen: 'compareFractions', explainKey: 'ex.g3.cmpfrac' },
    { id: 'g3.areaperim',  nameKey: 'topic.g3.areaperim',  icon: '🟦', ccss: ['3.MD.C.5','3.MD.C.6','3.MD.C.7','3.MD.D.8'], levels: [1,3], activity: 'grid', gen: 'areaPerimeter', explainKey: 'ex.g3.areaperim' },
    { id: 'g3.elapsed',    nameKey: 'topic.g3.elapsed',    icon: '⏳', ccss: ['3.MD.A.1','3.MD.B.2'], levels: [1,3], activity: 'entry', gen: 'elapsedTime', explainKey: 'ex.g3.elapsed' },
    { id: 'g3.data',       nameKey: 'topic.g3.data',       icon: '📈', ccss: ['3.MD.B.3'], levels: [1,3], activity: 'entry', gen: 'scaledGraph', explainKey: 'ex.g3.data' },
    { id: 'g3.word',       nameKey: 'topic.g3.word',       icon: '📖', ccss: ['3.OA.A.2','3.OA.A.3','3.OA.D.8'], levels: [1,3], activity: 'entry', gen: 'wordProblem', explainKey: 'ex.g3.word' }
  ]},
  { id: 'g4', grade: '4', nameKey: 'world.g4', icon: '🏰', color: '#a2603f', blurbKey: 'world.g4.blurb', topics: [
    { id: 'g4.mdaddsub',   nameKey: 'topic.g4.mdaddsub',   icon: '➕', ccss: ['4.NBT.B.4'], levels: [1,3], activity: 'entry', gen: 'multiDigitAddSub', explainKey: 'ex.g4.mdaddsub' },
    { id: 'g4.mdmul',      nameKey: 'topic.g4.mdmul',      icon: '✖️', ccss: ['4.NBT.B.5'], levels: [1,3], activity: 'entry', gen: 'multiDigitMul', explainKey: 'ex.g4.mdmul' },
    { id: 'g4.divrem',     nameKey: 'topic.g4.divrem',     icon: '➗', ccss: ['4.NBT.B.6'], levels: [1,3], activity: 'entry', gen: 'divisionRemainder', explainKey: 'ex.g4.divrem' },
    { id: 'g4.factors',    nameKey: 'topic.g4.factors',    icon: '🧮', ccss: ['4.OA.B.4'], levels: [1,3], activity: 'mc', gen: 'factorsMultiples', explainKey: 'ex.g4.factors' },
    { id: 'g4.prime',      nameKey: 'topic.g4.prime',      icon: '🔒', ccss: ['4.OA.B.4','4.OA.A.4'], levels: [1,2], activity: 'mc', gen: 'primeComposite', explainKey: 'ex.g4.prime' },
    { id: 'g4.eqfrac',     nameKey: 'topic.g4.eqfrac',     icon: '🟰', ccss: ['4.NF.A.1'], levels: [1,3], activity: 'entry', gen: 'equivalentFractions', explainKey: 'ex.g4.eqfrac' },
    { id: 'g4.cmpfrac',    nameKey: 'topic.g4.cmpfrac',    icon: '⚖️', ccss: ['4.NF.A.2'], levels: [1,3], activity: 'mc', gen: 'compareFractions', explainKey: 'ex.g4.cmpfrac' },
    { id: 'g4.likefrac',   nameKey: 'topic.g4.likefrac',   icon: '🍫', ccss: ['4.NF.B.3'], levels: [1,3], activity: 'entry', gen: 'addSubLikeFractions', explainKey: 'ex.g4.likefrac' },
    { id: 'g4.fracwhole',  nameKey: 'topic.g4.fracwhole',  icon: '🍩', ccss: ['4.NF.B.4'], levels: [1,3], activity: 'entry', gen: 'multiplyFractionWhole', explainKey: 'ex.g4.fracwhole' },
    { id: 'g4.decimals',   nameKey: 'topic.g4.decimals',   icon: '🔹', ccss: ['4.NF.C.6','4.NF.C.7'], levels: [1,3], activity: 'entry', gen: 'decimals', explainKey: 'ex.g4.decimals' },
    { id: 'g4.angles',     nameKey: 'topic.g4.angles',     icon: '📐', ccss: ['4.G.A.1','4.G.A.2','4.G.A.3','4.MD.C.5'], levels: [1,3], activity: 'angle', gen: 'anglesLines', explainKey: 'ex.g4.angles' },
    { id: 'g4.convert',    nameKey: 'topic.g4.convert',    icon: '📏', ccss: ['4.MD.A.1','4.MD.A.2'], levels: [1,3], activity: 'entry', gen: 'measureConversions', explainKey: 'ex.g4.convert' },
    { id: 'g4.word',       nameKey: 'topic.g4.word',       icon: '📖', ccss: ['4.OA.A.3'], levels: [1,3], activity: 'entry', gen: 'wordProblem', explainKey: 'ex.g4.word' }
  ]},
  { id: 'g5', grade: '5', nameKey: 'world.g5', icon: '🪐', color: '#4a4e8f', blurbKey: 'world.g5.blurb', topics: [
    { id: 'g5.mdmuldiv',   nameKey: 'topic.g5.mdmuldiv',   icon: '✖️', ccss: ['5.NBT.B.5','5.NBT.B.6'], levels: [1,3], activity: 'entry', gen: 'multiDigitMulDiv', explainKey: 'ex.g5.mdmuldiv' },
    { id: 'g5.decplace',   nameKey: 'topic.g5.decplace',   icon: '🔢', ccss: ['5.NBT.A.3','5.NBT.A.3b'], levels: [1,3], activity: 'mc', gen: 'decimalPlace', explainKey: 'ex.g5.decplace' },
    { id: 'g5.decops',     nameKey: 'topic.g5.decops',     icon: '🧮', ccss: ['5.NBT.B.7'], levels: [1,3], activity: 'entry', gen: 'decimalOps', explainKey: 'ex.g5.decops' },
    { id: 'g5.unlike',     nameKey: 'topic.g5.unlike',     icon: '🍫', ccss: ['5.NF.A.1'], levels: [1,3], activity: 'entry', gen: 'addSubUnlike', explainKey: 'ex.g5.unlike' },
    { id: 'g5.mulfrac',    nameKey: 'topic.g5.mulfrac',    icon: '✖️', ccss: ['5.NF.B.4'], levels: [1,3], activity: 'entry', gen: 'multiplyFractions', explainKey: 'ex.g5.mulfrac' },
    { id: 'g5.unitfrac',   nameKey: 'topic.g5.unitfrac',   icon: '➗', ccss: ['5.NF.B.7'], levels: [1,3], activity: 'entry', gen: 'divideUnitFractions', explainKey: 'ex.g5.unitfrac' },
    { id: 'g5.expressions',nameKey: 'topic.g5.expressions',icon: '🧩', ccss: ['5.OA.A.1','5.OA.A.2'], levels: [1,3], activity: 'entry', gen: 'expressions', explainKey: 'ex.g5.expressions' },
    { id: 'g5.coords',     nameKey: 'topic.g5.coords',     icon: '🗺️', ccss: ['5.G.A.1','5.G.A.2'], levels: [1,3], activity: 'coords', gen: 'coordinatePlane', explainKey: 'ex.g5.coords' },
    { id: 'g5.volume',     nameKey: 'topic.g5.volume',     icon: '🧊', ccss: ['5.MD.C.3','5.MD.C.4','5.MD.C.5'], levels: [1,3], activity: 'volume', gen: 'volumeCubes', explainKey: 'ex.g5.volume' },
    { id: 'g5.classify',   nameKey: 'topic.g5.classify',   icon: '🔺', ccss: ['5.G.B.3','5.G.B.4'], levels: [1,3], activity: 'mc', gen: 'classifyShapes', explainKey: 'ex.g5.classify' },
    { id: 'g5.reasoning',  nameKey: 'topic.g5.reasoning',  icon: '🧠', ccss: ['5.OA.B.3','5.NBT.A.1'], levels: [1,3], activity: 'entry', gen: 'reasoning', explainKey: 'ex.g5.reasoning' },
    { id: 'g5.realworld',  nameKey: 'topic.g5.realworld',  icon: '🌍', ccss: ['5.NBT.A.3','5.MD.B.2','5.NF.B.3'], levels: [1,3], activity: 'entry', gen: 'realWorld', explainKey: 'ex.g5.realworld' }
  ]}
];

export const TOPICS = {};
export const WORLD_BY_ID = {};
for (const w of WORLDS) { WORLD_BY_ID[w.id] = w; for (const t of w.topics) { t.world = w.id; t.grade = w.grade; TOPICS[t.id] = t; } }
export const topicsOf = worldId => (WORLD_BY_ID[worldId]?.topics || []);

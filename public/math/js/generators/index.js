import * as C from './counting.js';
import * as A from './arithmetic.js';
import * as P from './placevalue.js';
import * as F from './fractions.js';
import * as G from './geometry.js';
import * as M from './measurement.js';
import * as D from './data.js';
import * as W from './problems.js';

export const GENERATORS = {
  numberSequence:C.numberSequence, addSub100:A.addSub100, multiDigitMulDiv:A.multiDigitMulDiv,
  countObjects: C.countObjects, recognizeNumber: C.recognizeNumber, matchQuantity: C.matchQuantity,
  compareQty: C.compareQty, compareMeasure: C.compareMeasure, sortPattern: C.sortPattern,
  addSub10: A.addSub10, addSub20: A.addSub20, count120: A.count120, missingNumber: A.missingNumber,
  compareNumbers: A.compareNumbers, mulDiv100: A.mulDiv100, tables: A.tables, equalGroups: A.equalGroups,
  oddEven: A.oddEven, multiDigitAddSub: A.multiDigitAddSub, multiDigitMul: A.multiDigitMul,
  divisionRemainder: A.divisionRemainder, factorsMultiples: A.factorsMultiples, primeComposite: A.primeComposite,
  rounding: A.rounding, expressions: A.expressions, reasoning: A.reasoning,
  tensOnes: P.tensOnes, placeValue3: P.placeValue3, decimalPlace: P.decimalPlace,
  decimals: P.decimals, decimalOps: P.decimalOps,
  fractionShapes: F.fractionShapes, fractionLine: F.fractionLine, equivalentFractions: F.equivalentFractions,
  compareFractions: F.compareFractions, addSubLikeFractions: F.addSubLikeFractions, addSubUnlike: F.addSubUnlike,
  multiplyFractionWhole: F.multiplyFractionWhole, multiplyFractions: F.multiplyFractions,
  divideUnitFractions: F.divideUnitFractions,
  shapeID: G.shapeID, shapeCompose: G.shapeCompose, classifyShapes: G.classifyShapes,
  anglesLines: G.anglesLines, areaPerimeter: G.areaPerimeter, coordinatePlane: G.coordinatePlane,
  volumeCubes: G.volumeCubes,
  measureLength: M.measureLength, measureUnits: M.measureUnits, measureConversions: M.measureConversions,
  moneyCount: M.moneyCount, clockTime: M.clockTime, clockFive: M.clockFive, elapsedTime: M.elapsedTime,
  barGraph: D.barGraph, scaledGraph: D.scaledGraph,
  wordProblem: W.wordProblem, multiStep: W.multiStep, realWorld: W.realWorld
};

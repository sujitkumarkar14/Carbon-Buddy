"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildModePlan = void 0;
const buildSingleLeg_1 = require("./buildSingleLeg");
const buildModePlan = (id, routeMode, title, summary, route, originLabel, destinationLabel) => (0, buildSingleLeg_1.buildSingleLegPlan)(id, routeMode, title, summary, originLabel, destinationLabel, route, ['Live Google route'], []);
exports.buildModePlan = buildModePlan;

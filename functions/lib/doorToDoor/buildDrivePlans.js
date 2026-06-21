"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildDrivePlans = void 0;
const buildSingleLeg_1 = require("./buildSingleLeg");
const buildDrivePlans = (route, originLabel, destinationLabel) => [
    (0, buildSingleLeg_1.buildSingleLegPlan)('cab', 'cab', 'Cab door-to-door', 'Fastest door-to-door option', originLabel, destinationLabel, route, ['Live Google route', 'Fastest'], ['Cab fare estimated from distance.']),
    (0, buildSingleLeg_1.buildSingleLegPlan)('own_car', 'own_car', 'Own car', 'Drive with parking assumption', originLabel, destinationLabel, route, ['Live Google route'], ['Fuel and parking estimated.']),
    (0, buildSingleLeg_1.buildSingleLegPlan)('pooling', 'pooling', 'Ride pooling', 'Shared ride lowers per-person cost', originLabel, destinationLabel, route, ['Pooling estimate', 'Live Google route'], ['Pooling estimate based on drive route.']),
];
exports.buildDrivePlans = buildDrivePlans;

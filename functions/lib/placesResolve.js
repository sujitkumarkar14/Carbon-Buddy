"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolvePlaceById = exports.autocompletePlaceText = exports.resolvePlaceText = void 0;
const apiKeys_1 = require("./apiKeys");
const resolvePlaceText = async (text) => {
    const apiKey = (0, apiKeys_1.getPlacesKey)();
    if (!apiKey)
        return null;
    const response = await fetch('https://places.googleapis.com/v1/places:searchText', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-Goog-Api-Key': apiKey,
            'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.location',
        },
        body: JSON.stringify({
            textQuery: text,
            maxResultCount: 1,
            regionCode: 'IN',
        }),
    });
    if (!response.ok)
        return null;
    const data = (await response.json());
    const place = data.places?.[0];
    if (!place)
        return null;
    const lat = place.location?.latitude;
    const lng = place.location?.longitude;
    if (lat === undefined || lng === undefined)
        return null;
    return {
        label: place.formattedAddress ?? place.displayName?.text ?? text,
        lat,
        lng,
        placeId: place.id,
    };
};
exports.resolvePlaceText = resolvePlaceText;
const autocompletePlaceText = async (input) => {
    const trimmed = input.trim();
    if (trimmed.length < 2)
        return [];
    const apiKey = (0, apiKeys_1.getPlacesKey)();
    if (!apiKey)
        return [];
    const response = await fetch('https://places.googleapis.com/v1/places:autocomplete', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-Goog-Api-Key': apiKey,
            'X-Goog-FieldMask': 'suggestions.placePrediction.placeId,suggestions.placePrediction.text,suggestions.placePrediction.structuredFormat',
        },
        body: JSON.stringify({
            input: trimmed,
            includedRegionCodes: ['IN'],
        }),
    });
    if (!response.ok)
        return [];
    const data = (await response.json());
    return (data.suggestions ?? [])
        .map((item) => item.placePrediction)
        .filter((prediction) => Boolean(prediction?.placeId))
        .map((prediction) => ({
        placeId: prediction.placeId,
        label: prediction.text?.text ??
            [
                prediction.structuredFormat?.mainText?.text,
                prediction.structuredFormat?.secondaryText?.text,
            ]
                .filter(Boolean)
                .join(', '),
    }))
        .filter((item) => item.label.length > 0)
        .slice(0, 6);
};
exports.autocompletePlaceText = autocompletePlaceText;
const resolvePlaceById = async (placeId, fallbackLabel) => {
    const apiKey = (0, apiKeys_1.getPlacesKey)();
    if (!apiKey)
        return null;
    const response = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`, {
        method: 'GET',
        headers: {
            'X-Goog-Api-Key': apiKey,
            'X-Goog-FieldMask': 'id,displayName,formattedAddress,location',
        },
    });
    if (!response.ok)
        return (0, exports.resolvePlaceText)(fallbackLabel);
    const place = (await response.json());
    const lat = place.location?.latitude;
    const lng = place.location?.longitude;
    if (lat === undefined || lng === undefined)
        return (0, exports.resolvePlaceText)(fallbackLabel);
    return {
        label: place.formattedAddress ?? place.displayName?.text ?? fallbackLabel,
        lat,
        lng,
        placeId: place.id ?? placeId,
    };
};
exports.resolvePlaceById = resolvePlaceById;

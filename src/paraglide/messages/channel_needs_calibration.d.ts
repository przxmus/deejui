/**
* | output |
* | --- |
* | "Needs calibration" |
*
* @param {Channel_Needs_CalibrationInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const channel_needs_calibration: ((inputs?: Channel_Needs_CalibrationInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Channel_Needs_CalibrationInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Channel_Needs_CalibrationInputs = {};

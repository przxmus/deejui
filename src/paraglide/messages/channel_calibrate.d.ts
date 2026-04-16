/**
* | output |
* | --- |
* | "Calibrate channel" |
*
* @param {Channel_CalibrateInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const channel_calibrate: ((inputs?: Channel_CalibrateInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Channel_CalibrateInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Channel_CalibrateInputs = {};

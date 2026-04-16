/**
* | output |
* | --- |
* | "Calibrate" |
*
* @param {Channels_CalibrateInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const channels_calibrate: ((inputs?: Channels_CalibrateInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Channels_CalibrateInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Channels_CalibrateInputs = {};

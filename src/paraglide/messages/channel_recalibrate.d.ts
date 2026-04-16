/**
* | output |
* | --- |
* | "Recalibrate channel" |
*
* @param {Channel_RecalibrateInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const channel_recalibrate: ((inputs?: Channel_RecalibrateInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Channel_RecalibrateInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Channel_RecalibrateInputs = {};

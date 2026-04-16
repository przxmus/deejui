/**
* | output |
* | --- |
* | "Baud rate" |
*
* @param {Settings_Baud_RateInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_baud_rate: ((inputs?: Settings_Baud_RateInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Settings_Baud_RateInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Settings_Baud_RateInputs = {};

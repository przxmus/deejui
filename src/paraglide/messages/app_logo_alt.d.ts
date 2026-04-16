/**
* | output |
* | --- |
* | "Deej UI logo" |
*
* @param {App_Logo_AltInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const app_logo_alt: ((inputs?: App_Logo_AltInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<App_Logo_AltInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type App_Logo_AltInputs = {};

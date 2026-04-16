/**
* | output |
* | --- |
* | "Display" |
*
* @param {Target_DisplayInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_display: ((inputs?: Target_DisplayInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Target_DisplayInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Target_DisplayInputs = {};

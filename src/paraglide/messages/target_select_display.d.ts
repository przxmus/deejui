/**
* | output |
* | --- |
* | "Select display" |
*
* @param {Target_Select_DisplayInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_select_display: ((inputs?: Target_Select_DisplayInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Target_Select_DisplayInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Target_Select_DisplayInputs = {};

/**
* | output |
* | --- |
* | "Current window" |
*
* @param {Target_Kind_CurrentInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_kind_current: ((inputs?: Target_Kind_CurrentInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Target_Kind_CurrentInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Target_Kind_CurrentInputs = {};

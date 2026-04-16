/**
* | output |
* | --- |
* | "Remove target" |
*
* @param {Target_RemoveInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_remove: ((inputs?: Target_RemoveInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Target_RemoveInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Target_RemoveInputs = {};

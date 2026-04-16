/**
* | output |
* | --- |
* | "Unmapped apps" |
*
* @param {Target_Kind_UnmappedInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_kind_unmapped: ((inputs?: Target_Kind_UnmappedInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Target_Kind_UnmappedInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Target_Kind_UnmappedInputs = {};

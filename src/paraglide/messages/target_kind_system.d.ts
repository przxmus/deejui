/**
* | output |
* | --- |
* | "System" |
*
* @param {Target_Kind_SystemInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_kind_system: ((inputs?: Target_Kind_SystemInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Target_Kind_SystemInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Target_Kind_SystemInputs = {};

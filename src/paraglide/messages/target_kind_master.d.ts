/**
* | output |
* | --- |
* | "Master" |
*
* @param {Target_Kind_MasterInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_kind_master: ((inputs?: Target_Kind_MasterInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Target_Kind_MasterInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Target_Kind_MasterInputs = {};

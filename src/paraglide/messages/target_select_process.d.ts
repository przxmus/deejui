/**
* | output |
* | --- |
* | "Select process" |
*
* @param {Target_Select_ProcessInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_select_process: ((inputs?: Target_Select_ProcessInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Target_Select_ProcessInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Target_Select_ProcessInputs = {};

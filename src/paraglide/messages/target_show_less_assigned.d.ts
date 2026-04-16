/**
* | output |
* | --- |
* | "Show less assigned targets" |
*
* @param {Target_Show_Less_AssignedInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_show_less_assigned: ((inputs?: Target_Show_Less_AssignedInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Target_Show_Less_AssignedInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Target_Show_Less_AssignedInputs = {};

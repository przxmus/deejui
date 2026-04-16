/**
* | output |
* | --- |
* | "Show all assigned targets" |
*
* @param {Target_Show_All_AssignedInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_show_all_assigned: ((inputs?: Target_Show_All_AssignedInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Target_Show_All_AssignedInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Target_Show_All_AssignedInputs = {};

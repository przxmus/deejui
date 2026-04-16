/**
* | output |
* | --- |
* | "Assigned targets" |
*
* @param {Channel_Assigned_TargetsInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const channel_assigned_targets: ((inputs?: Channel_Assigned_TargetsInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Channel_Assigned_TargetsInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Channel_Assigned_TargetsInputs = {};

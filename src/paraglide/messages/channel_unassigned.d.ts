/**
* | output |
* | --- |
* | "Unassigned" |
*
* @param {Channel_UnassignedInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const channel_unassigned: ((inputs?: Channel_UnassignedInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Channel_UnassignedInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Channel_UnassignedInputs = {};

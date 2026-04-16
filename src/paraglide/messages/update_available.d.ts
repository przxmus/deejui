/**
* | output |
* | --- |
* | "Update available" |
*
* @param {Update_AvailableInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const update_available: ((inputs?: Update_AvailableInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Update_AvailableInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Update_AvailableInputs = {};

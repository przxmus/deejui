/**
* | output |
* | --- |
* | "Updating..." |
*
* @param {Update_UpdatingInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const update_updating: ((inputs?: Update_UpdatingInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Update_UpdatingInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Update_UpdatingInputs = {};

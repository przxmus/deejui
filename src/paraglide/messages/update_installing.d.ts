/**
* | output |
* | --- |
* | "Installing update..." |
*
* @param {Update_InstallingInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const update_installing: ((inputs?: Update_InstallingInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Update_InstallingInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Update_InstallingInputs = {};

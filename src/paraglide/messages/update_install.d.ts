/**
* | output |
* | --- |
* | "Install update" |
*
* @param {Update_InstallInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const update_install: ((inputs?: Update_InstallInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Update_InstallInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Update_InstallInputs = {};

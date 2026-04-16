/**
* | output |
* | --- |
* | "Browse .exe" |
*
* @param {Target_Browse_ExeInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_browse_exe: ((inputs?: Target_Browse_ExeInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Target_Browse_ExeInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Target_Browse_ExeInputs = {};

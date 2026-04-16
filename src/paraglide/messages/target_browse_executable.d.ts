/**
* | output |
* | --- |
* | "Browse executable file" |
*
* @param {Target_Browse_ExecutableInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_browse_executable: ((inputs?: Target_Browse_ExecutableInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Target_Browse_ExecutableInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Target_Browse_ExecutableInputs = {};

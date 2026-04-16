/**
* | output |
* | --- |
* | "Show less" |
*
* @param {Target_Show_LessInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const target_show_less: ((inputs?: Target_Show_LessInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Target_Show_LessInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Target_Show_LessInputs = {};

/**
* | output |
* | --- |
* | "Unset" |
*
* @param {Sidebar_UnsetInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const sidebar_unset: ((inputs?: Sidebar_UnsetInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Sidebar_UnsetInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Sidebar_UnsetInputs = {};

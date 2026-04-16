/**
* | output |
* | --- |
* | "Version" |
*
* @param {Sidebar_VersionInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const sidebar_version: ((inputs?: Sidebar_VersionInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Sidebar_VersionInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Sidebar_VersionInputs = {};

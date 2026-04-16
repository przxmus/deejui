/**
* | output |
* | --- |
* | "Configuration" |
*
* @param {Nav_ConfigurationInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const nav_configuration: ((inputs?: Nav_ConfigurationInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Nav_ConfigurationInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Nav_ConfigurationInputs = {};

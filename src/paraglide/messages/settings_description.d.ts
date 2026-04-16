/**
* | output |
* | --- |
* | "Manage core system behavior and serial connectivity." |
*
* @param {Settings_DescriptionInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_description: ((inputs?: Settings_DescriptionInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Settings_DescriptionInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Settings_DescriptionInputs = {};

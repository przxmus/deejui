/**
* | output |
* | --- |
* | "Polish" |
*
* @param {Settings_Language_PolishInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_language_polish: ((inputs?: Settings_Language_PolishInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Settings_Language_PolishInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Settings_Language_PolishInputs = {};

/**
* | output |
* | --- |
* | "English" |
*
* @param {Settings_Language_EnglishInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_language_english: ((inputs?: Settings_Language_EnglishInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Settings_Language_EnglishInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Settings_Language_EnglishInputs = {};

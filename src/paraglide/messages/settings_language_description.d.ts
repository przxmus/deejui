/**
* | output |
* | --- |
* | "The default language follows your system preference. Unsupported languages fall back to English." |
*
* @param {Settings_Language_DescriptionInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_language_description: ((inputs?: Settings_Language_DescriptionInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Settings_Language_DescriptionInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Settings_Language_DescriptionInputs = {};

/**
* | output |
* | --- |
* | "App language" |
*
* @param {Settings_Language_LabelInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_language_label: ((inputs?: Settings_Language_LabelInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Settings_Language_LabelInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Settings_Language_LabelInputs = {};

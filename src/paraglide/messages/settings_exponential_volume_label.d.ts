/**
* | output |
* | --- |
* | "Exponential volume curve" |
*
* @param {Settings_Exponential_Volume_LabelInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_exponential_volume_label: ((inputs?: Settings_Exponential_Volume_LabelInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Settings_Exponential_Volume_LabelInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Settings_Exponential_Volume_LabelInputs = {};

/**
* | output |
* | --- |
* | "Unmapped exclusions (one per line)" |
*
* @param {Settings_Unmapped_ExclusionsInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_unmapped_exclusions: ((inputs?: Settings_Unmapped_ExclusionsInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Settings_Unmapped_ExclusionsInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Settings_Unmapped_ExclusionsInputs = {};

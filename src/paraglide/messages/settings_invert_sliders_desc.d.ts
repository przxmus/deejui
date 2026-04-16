/**
* | output |
* | --- |
* | "Flip the read direction of incoming physical sliders." |
*
* @param {Settings_Invert_Sliders_DescInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const settings_invert_sliders_desc: ((inputs?: Settings_Invert_Sliders_DescInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Settings_Invert_Sliders_DescInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Settings_Invert_Sliders_DescInputs = {};

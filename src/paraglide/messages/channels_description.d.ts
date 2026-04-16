/**
* | output |
* | --- |
* | "Configure hardware slider mappings and calibration." |
*
* @param {Channels_DescriptionInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const channels_description: ((inputs?: Channels_DescriptionInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Channels_DescriptionInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Channels_DescriptionInputs = {};

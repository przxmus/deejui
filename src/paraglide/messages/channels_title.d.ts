/**
* | output |
* | --- |
* | "Channels" |
*
* @param {Channels_TitleInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const channels_title: ((inputs?: Channels_TitleInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Channels_TitleInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Channels_TitleInputs = {};

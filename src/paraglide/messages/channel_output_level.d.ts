/**
* | output |
* | --- |
* | "Output level" |
*
* @param {Channel_Output_LevelInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const channel_output_level: ((inputs?: Channel_Output_LevelInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Channel_Output_LevelInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Channel_Output_LevelInputs = {};

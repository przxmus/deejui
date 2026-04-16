/**
* | output |
* | --- |
* | "Channel name" |
*
* @param {Channel_Name_PlaceholderInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const channel_name_placeholder: ((inputs?: Channel_Name_PlaceholderInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Channel_Name_PlaceholderInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Channel_Name_PlaceholderInputs = {};

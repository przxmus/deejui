/**
* | output |
* | --- |
* | "Channels" |
*
* @param {Nav_ChannelsInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const nav_channels: ((inputs?: Nav_ChannelsInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Nav_ChannelsInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Nav_ChannelsInputs = {};

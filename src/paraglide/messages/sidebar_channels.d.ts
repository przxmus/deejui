/**
* | output |
* | --- |
* | "Channels" |
*
* @param {Sidebar_ChannelsInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const sidebar_channels: ((inputs?: Sidebar_ChannelsInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Sidebar_ChannelsInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Sidebar_ChannelsInputs = {};

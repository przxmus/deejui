/**
* | output |
* | --- |
* | "All channels" |
*
* @param {Calibration_All_ChannelsInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const calibration_all_channels: ((inputs?: Calibration_All_ChannelsInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Calibration_All_ChannelsInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Calibration_All_ChannelsInputs = {};

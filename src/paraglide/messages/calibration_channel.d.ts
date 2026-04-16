/**
* | output |
* | --- |
* | "Channel {number}" |
*
* @param {Calibration_ChannelInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const calibration_channel: ((inputs: Calibration_ChannelInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Calibration_ChannelInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Calibration_ChannelInputs = {
    number: NonNullable<unknown>;
};

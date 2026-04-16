/**
* | output |
* | --- |
* | "Downloading {progress}%" |
*
* @param {Update_DownloadingInputs} inputs
* @param {{ locale?: "en" | "pl" }} options
* @returns {LocalizedString}
*/
export const update_downloading: ((inputs: Update_DownloadingInputs, options?: {
    locale?: "en" | "pl";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Update_DownloadingInputs, {
    locale?: "en" | "pl";
}, {}>;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Update_DownloadingInputs = {
    progress: NonNullable<unknown>;
};

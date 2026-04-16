/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */
/** @typedef {{}} App_TitleInputs */
/** @typedef {{}} App_DescriptionInputs */
/** @typedef {{}} App_Logo_AltInputs */
/** @typedef {{}} Initializing_HardwareInputs */
/** @typedef {{}} Nav_ChannelsInputs */
/** @typedef {{}} Nav_ConfigurationInputs */
/** @typedef {{}} Sidebar_StatusInputs */
/** @typedef {{}} Sidebar_LiveInputs */
/** @typedef {{}} Sidebar_OfflineInputs */
/** @typedef {{}} Sidebar_PortInputs */
/** @typedef {{}} Sidebar_UnsetInputs */
/** @typedef {{}} Sidebar_ChannelsInputs */
/** @typedef {{ count: NonNullable<unknown> }} Sidebar_Active_CountInputs */
/** @typedef {{}} Sidebar_VersionInputs */
/** @typedef {{}} Device_DisconnectInputs */
/** @typedef {{}} Device_ConnectInputs */
/** @typedef {{}} System_AlertInputs */
/** @typedef {{}} Channels_TitleInputs */
/** @typedef {{}} Channels_DescriptionInputs */
/** @typedef {{}} Channels_CalibrateInputs */
/** @typedef {{}} Settings_TitleInputs */
/** @typedef {{}} Settings_DescriptionInputs */
/** @typedef {{}} Settings_System_BehaviorInputs */
/** @typedef {{}} Settings_Hardware_InterfaceInputs */
/** @typedef {{}} Settings_Language_SectionInputs */
/** @typedef {{}} Settings_Language_LabelInputs */
/** @typedef {{}} Settings_Language_DescriptionInputs */
/** @typedef {{}} Settings_Language_EnglishInputs */
/** @typedef {{}} Settings_Language_PolishInputs */
/** @typedef {{}} Settings_Launch_On_Boot_LabelInputs */
/** @typedef {{}} Settings_Launch_On_Boot_DescInputs */
/** @typedef {{}} Settings_Launch_Minimized_LabelInputs */
/** @typedef {{}} Settings_Launch_Minimized_DescInputs */
/** @typedef {{}} Settings_Invert_Sliders_LabelInputs */
/** @typedef {{}} Settings_Invert_Sliders_DescInputs */
/** @typedef {{}} Settings_Exponential_Volume_LabelInputs */
/** @typedef {{}} Settings_Exponential_Volume_DescInputs */
/** @typedef {{}} Settings_Communication_PortInputs */
/** @typedef {{}} Settings_ScanningInputs */
/** @typedef {{}} Settings_Select_PortInputs */
/** @typedef {{}} Settings_No_Port_SelectedInputs */
/** @typedef {{}} Settings_Baud_RateInputs */
/** @typedef {{}} Settings_Auto_Reconnect_LabelInputs */
/** @typedef {{}} Settings_Auto_Reconnect_DescInputs */
/** @typedef {{}} Settings_Unmapped_ExclusionsInputs */
/** @typedef {{}} Update_AvailableInputs */
/** @typedef {{ version: NonNullable<unknown> }} Update_VersionInputs */
/** @typedef {{}} Update_InstallingInputs */
/** @typedef {{ progress: NonNullable<unknown> }} Update_DownloadingInputs */
/** @typedef {{}} Update_UpdatingInputs */
/** @typedef {{}} Update_InstallInputs */
/** @typedef {{}} Calibration_TitleInputs */
/** @typedef {{}} Calibration_All_ChannelsInputs */
/** @typedef {{ number: NonNullable<unknown> }} Calibration_ChannelInputs */
/** @typedef {{}} Calibration_Await_MinInputs */
/** @typedef {{}} Calibration_Capture_MinInputs */
/** @typedef {{}} Calibration_Await_MaxInputs */
/** @typedef {{}} Calibration_Capture_MaxInputs */
/** @typedef {{}} Calibration_SavingInputs */
/** @typedef {{}} Calibration_CompleteInputs */
/** @typedef {{}} Calibration_Profile_SavedInputs */
/** @typedef {{}} Common_CloseInputs */
/** @typedef {{}} Common_CancelInputs */
/** @typedef {{ seconds: NonNullable<unknown> }} Calibration_Wait_SecondsInputs */
/** @typedef {{}} Calibration_Confirm_PositionInputs */
/** @typedef {{}} Channel_Name_PlaceholderInputs */
/** @typedef {{ number: NonNullable<unknown> }} Channel_Name_AriaInputs */
/** @typedef {{ number: NonNullable<unknown> }} Channel_Fallback_NameInputs */
/** @typedef {{}} Channel_Needs_CalibrationInputs */
/** @typedef {{}} Channel_RecalibrateInputs */
/** @typedef {{}} Channel_CalibrateInputs */
/** @typedef {{}} Channel_Output_LevelInputs */
/** @typedef {{}} Channel_Assigned_TargetsInputs */
/** @typedef {{}} Channel_UnassignedInputs */
/** @typedef {{}} Target_DisplayInputs */
/** @typedef {{}} Target_RemoveInputs */
/** @typedef {{ target: NonNullable<unknown> }} Target_Remove_NamedInputs */
/** @typedef {{}} Target_Show_Less_AssignedInputs */
/** @typedef {{}} Target_Show_All_AssignedInputs */
/** @typedef {{}} Target_Show_LessInputs */
/** @typedef {{}} Target_Show_AllInputs */
/** @typedef {{ count: NonNullable<unknown> }} Target_Show_All_CountInputs */
/** @typedef {{}} Target_LoadingInputs */
/** @typedef {{}} Target_Process_PlaceholderInputs */
/** @typedef {{}} Target_Select_ProcessInputs */
/** @typedef {{}} Target_Device_PlaceholderInputs */
/** @typedef {{}} Target_Select_DeviceInputs */
/** @typedef {{}} Target_Display_PlaceholderInputs */
/** @typedef {{}} Target_Select_DisplayInputs */
/** @typedef {{}} Target_Browse_ExecutableInputs */
/** @typedef {{}} Target_Browse_ExeInputs */
/** @typedef {{}} Target_Kind_ProcessInputs */
/** @typedef {{}} Target_Kind_MasterInputs */
/** @typedef {{}} Target_Kind_SystemInputs */
/** @typedef {{}} Target_Kind_CurrentInputs */
/** @typedef {{}} Target_Kind_UnmappedInputs */
/** @typedef {{}} Target_Kind_Input_DeviceInputs */
/** @typedef {{}} Target_Kind_Output_DeviceInputs */
/** @typedef {{}} Target_Kind_MonitorInputs */
/** @typedef {{}} Target_Kind_MicrophoneInputs */
export const app_title: (inputs: App_TitleInputs) => LocalizedString;
export const app_description: (inputs: App_DescriptionInputs) => LocalizedString;
export const app_logo_alt: (inputs: App_Logo_AltInputs) => LocalizedString;
export const initializing_hardware: (inputs: Initializing_HardwareInputs) => LocalizedString;
export const nav_channels: (inputs: Nav_ChannelsInputs) => LocalizedString;
export const nav_configuration: (inputs: Nav_ConfigurationInputs) => LocalizedString;
export const sidebar_status: (inputs: Sidebar_StatusInputs) => LocalizedString;
export const sidebar_live: (inputs: Sidebar_LiveInputs) => LocalizedString;
export const sidebar_offline: (inputs: Sidebar_OfflineInputs) => LocalizedString;
export const sidebar_port: (inputs: Sidebar_PortInputs) => LocalizedString;
export const sidebar_unset: (inputs: Sidebar_UnsetInputs) => LocalizedString;
export const sidebar_channels: (inputs: Sidebar_ChannelsInputs) => LocalizedString;
export const sidebar_active_count: (inputs: Sidebar_Active_CountInputs) => LocalizedString;
export const sidebar_version: (inputs: Sidebar_VersionInputs) => LocalizedString;
export const device_disconnect: (inputs: Device_DisconnectInputs) => LocalizedString;
export const device_connect: (inputs: Device_ConnectInputs) => LocalizedString;
export const system_alert: (inputs: System_AlertInputs) => LocalizedString;
export const channels_title: (inputs: Channels_TitleInputs) => LocalizedString;
export const channels_description: (inputs: Channels_DescriptionInputs) => LocalizedString;
export const channels_calibrate: (inputs: Channels_CalibrateInputs) => LocalizedString;
export const settings_title: (inputs: Settings_TitleInputs) => LocalizedString;
export const settings_description: (inputs: Settings_DescriptionInputs) => LocalizedString;
export const settings_system_behavior: (inputs: Settings_System_BehaviorInputs) => LocalizedString;
export const settings_hardware_interface: (inputs: Settings_Hardware_InterfaceInputs) => LocalizedString;
export const settings_language_section: (inputs: Settings_Language_SectionInputs) => LocalizedString;
export const settings_language_label: (inputs: Settings_Language_LabelInputs) => LocalizedString;
export const settings_language_description: (inputs: Settings_Language_DescriptionInputs) => LocalizedString;
export const settings_language_english: (inputs: Settings_Language_EnglishInputs) => LocalizedString;
export const settings_language_polish: (inputs: Settings_Language_PolishInputs) => LocalizedString;
export const settings_launch_on_boot_label: (inputs: Settings_Launch_On_Boot_LabelInputs) => LocalizedString;
export const settings_launch_on_boot_desc: (inputs: Settings_Launch_On_Boot_DescInputs) => LocalizedString;
export const settings_launch_minimized_label: (inputs: Settings_Launch_Minimized_LabelInputs) => LocalizedString;
export const settings_launch_minimized_desc: (inputs: Settings_Launch_Minimized_DescInputs) => LocalizedString;
export const settings_invert_sliders_label: (inputs: Settings_Invert_Sliders_LabelInputs) => LocalizedString;
export const settings_invert_sliders_desc: (inputs: Settings_Invert_Sliders_DescInputs) => LocalizedString;
export const settings_exponential_volume_label: (inputs: Settings_Exponential_Volume_LabelInputs) => LocalizedString;
export const settings_exponential_volume_desc: (inputs: Settings_Exponential_Volume_DescInputs) => LocalizedString;
export const settings_communication_port: (inputs: Settings_Communication_PortInputs) => LocalizedString;
export const settings_scanning: (inputs: Settings_ScanningInputs) => LocalizedString;
export const settings_select_port: (inputs: Settings_Select_PortInputs) => LocalizedString;
export const settings_no_port_selected: (inputs: Settings_No_Port_SelectedInputs) => LocalizedString;
export const settings_baud_rate: (inputs: Settings_Baud_RateInputs) => LocalizedString;
export const settings_auto_reconnect_label: (inputs: Settings_Auto_Reconnect_LabelInputs) => LocalizedString;
export const settings_auto_reconnect_desc: (inputs: Settings_Auto_Reconnect_DescInputs) => LocalizedString;
export const settings_unmapped_exclusions: (inputs: Settings_Unmapped_ExclusionsInputs) => LocalizedString;
export const update_available: (inputs: Update_AvailableInputs) => LocalizedString;
export const update_version: (inputs: Update_VersionInputs) => LocalizedString;
export const update_installing: (inputs: Update_InstallingInputs) => LocalizedString;
export const update_downloading: (inputs: Update_DownloadingInputs) => LocalizedString;
export const update_updating: (inputs: Update_UpdatingInputs) => LocalizedString;
export const update_install: (inputs: Update_InstallInputs) => LocalizedString;
export const calibration_title: (inputs: Calibration_TitleInputs) => LocalizedString;
export const calibration_all_channels: (inputs: Calibration_All_ChannelsInputs) => LocalizedString;
export const calibration_channel: (inputs: Calibration_ChannelInputs) => LocalizedString;
export const calibration_await_min: (inputs: Calibration_Await_MinInputs) => LocalizedString;
export const calibration_capture_min: (inputs: Calibration_Capture_MinInputs) => LocalizedString;
export const calibration_await_max: (inputs: Calibration_Await_MaxInputs) => LocalizedString;
export const calibration_capture_max: (inputs: Calibration_Capture_MaxInputs) => LocalizedString;
export const calibration_saving: (inputs: Calibration_SavingInputs) => LocalizedString;
export const calibration_complete: (inputs: Calibration_CompleteInputs) => LocalizedString;
export const calibration_profile_saved: (inputs: Calibration_Profile_SavedInputs) => LocalizedString;
export const common_close: (inputs: Common_CloseInputs) => LocalizedString;
export const common_cancel: (inputs: Common_CancelInputs) => LocalizedString;
export const calibration_wait_seconds: (inputs: Calibration_Wait_SecondsInputs) => LocalizedString;
export const calibration_confirm_position: (inputs: Calibration_Confirm_PositionInputs) => LocalizedString;
export const channel_name_placeholder: (inputs: Channel_Name_PlaceholderInputs) => LocalizedString;
export const channel_name_aria: (inputs: Channel_Name_AriaInputs) => LocalizedString;
export const channel_fallback_name: (inputs: Channel_Fallback_NameInputs) => LocalizedString;
export const channel_needs_calibration: (inputs: Channel_Needs_CalibrationInputs) => LocalizedString;
export const channel_recalibrate: (inputs: Channel_RecalibrateInputs) => LocalizedString;
export const channel_calibrate: (inputs: Channel_CalibrateInputs) => LocalizedString;
export const channel_output_level: (inputs: Channel_Output_LevelInputs) => LocalizedString;
export const channel_assigned_targets: (inputs: Channel_Assigned_TargetsInputs) => LocalizedString;
export const channel_unassigned: (inputs: Channel_UnassignedInputs) => LocalizedString;
export const target_display: (inputs: Target_DisplayInputs) => LocalizedString;
export const target_remove: (inputs: Target_RemoveInputs) => LocalizedString;
export const target_remove_named: (inputs: Target_Remove_NamedInputs) => LocalizedString;
export const target_show_less_assigned: (inputs: Target_Show_Less_AssignedInputs) => LocalizedString;
export const target_show_all_assigned: (inputs: Target_Show_All_AssignedInputs) => LocalizedString;
export const target_show_less: (inputs: Target_Show_LessInputs) => LocalizedString;
export const target_show_all: (inputs: Target_Show_AllInputs) => LocalizedString;
export const target_show_all_count: (inputs: Target_Show_All_CountInputs) => LocalizedString;
export const target_loading: (inputs: Target_LoadingInputs) => LocalizedString;
export const target_process_placeholder: (inputs: Target_Process_PlaceholderInputs) => LocalizedString;
export const target_select_process: (inputs: Target_Select_ProcessInputs) => LocalizedString;
export const target_device_placeholder: (inputs: Target_Device_PlaceholderInputs) => LocalizedString;
export const target_select_device: (inputs: Target_Select_DeviceInputs) => LocalizedString;
export const target_display_placeholder: (inputs: Target_Display_PlaceholderInputs) => LocalizedString;
export const target_select_display: (inputs: Target_Select_DisplayInputs) => LocalizedString;
export const target_browse_executable: (inputs: Target_Browse_ExecutableInputs) => LocalizedString;
export const target_browse_exe: (inputs: Target_Browse_ExeInputs) => LocalizedString;
export const target_kind_process: (inputs: Target_Kind_ProcessInputs) => LocalizedString;
export const target_kind_master: (inputs: Target_Kind_MasterInputs) => LocalizedString;
export const target_kind_system: (inputs: Target_Kind_SystemInputs) => LocalizedString;
export const target_kind_current: (inputs: Target_Kind_CurrentInputs) => LocalizedString;
export const target_kind_unmapped: (inputs: Target_Kind_UnmappedInputs) => LocalizedString;
export const target_kind_input_device: (inputs: Target_Kind_Input_DeviceInputs) => LocalizedString;
export const target_kind_output_device: (inputs: Target_Kind_Output_DeviceInputs) => LocalizedString;
export const target_kind_monitor: (inputs: Target_Kind_MonitorInputs) => LocalizedString;
export const target_kind_microphone: (inputs: Target_Kind_MicrophoneInputs) => LocalizedString;
export type LocalizedString = import("../runtime.js").LocalizedString;
export type App_TitleInputs = {};
export type App_DescriptionInputs = {};
export type App_Logo_AltInputs = {};
export type Initializing_HardwareInputs = {};
export type Nav_ChannelsInputs = {};
export type Nav_ConfigurationInputs = {};
export type Sidebar_StatusInputs = {};
export type Sidebar_LiveInputs = {};
export type Sidebar_OfflineInputs = {};
export type Sidebar_PortInputs = {};
export type Sidebar_UnsetInputs = {};
export type Sidebar_ChannelsInputs = {};
export type Sidebar_Active_CountInputs = {
    count: NonNullable<unknown>;
};
export type Sidebar_VersionInputs = {};
export type Device_DisconnectInputs = {};
export type Device_ConnectInputs = {};
export type System_AlertInputs = {};
export type Channels_TitleInputs = {};
export type Channels_DescriptionInputs = {};
export type Channels_CalibrateInputs = {};
export type Settings_TitleInputs = {};
export type Settings_DescriptionInputs = {};
export type Settings_System_BehaviorInputs = {};
export type Settings_Hardware_InterfaceInputs = {};
export type Settings_Language_SectionInputs = {};
export type Settings_Language_LabelInputs = {};
export type Settings_Language_DescriptionInputs = {};
export type Settings_Language_EnglishInputs = {};
export type Settings_Language_PolishInputs = {};
export type Settings_Launch_On_Boot_LabelInputs = {};
export type Settings_Launch_On_Boot_DescInputs = {};
export type Settings_Launch_Minimized_LabelInputs = {};
export type Settings_Launch_Minimized_DescInputs = {};
export type Settings_Invert_Sliders_LabelInputs = {};
export type Settings_Invert_Sliders_DescInputs = {};
export type Settings_Exponential_Volume_LabelInputs = {};
export type Settings_Exponential_Volume_DescInputs = {};
export type Settings_Communication_PortInputs = {};
export type Settings_ScanningInputs = {};
export type Settings_Select_PortInputs = {};
export type Settings_No_Port_SelectedInputs = {};
export type Settings_Baud_RateInputs = {};
export type Settings_Auto_Reconnect_LabelInputs = {};
export type Settings_Auto_Reconnect_DescInputs = {};
export type Settings_Unmapped_ExclusionsInputs = {};
export type Update_AvailableInputs = {};
export type Update_VersionInputs = {
    version: NonNullable<unknown>;
};
export type Update_InstallingInputs = {};
export type Update_DownloadingInputs = {
    progress: NonNullable<unknown>;
};
export type Update_UpdatingInputs = {};
export type Update_InstallInputs = {};
export type Calibration_TitleInputs = {};
export type Calibration_All_ChannelsInputs = {};
export type Calibration_ChannelInputs = {
    number: NonNullable<unknown>;
};
export type Calibration_Await_MinInputs = {};
export type Calibration_Capture_MinInputs = {};
export type Calibration_Await_MaxInputs = {};
export type Calibration_Capture_MaxInputs = {};
export type Calibration_SavingInputs = {};
export type Calibration_CompleteInputs = {};
export type Calibration_Profile_SavedInputs = {};
export type Common_CloseInputs = {};
export type Common_CancelInputs = {};
export type Calibration_Wait_SecondsInputs = {
    seconds: NonNullable<unknown>;
};
export type Calibration_Confirm_PositionInputs = {};
export type Channel_Name_PlaceholderInputs = {};
export type Channel_Name_AriaInputs = {
    number: NonNullable<unknown>;
};
export type Channel_Fallback_NameInputs = {
    number: NonNullable<unknown>;
};
export type Channel_Needs_CalibrationInputs = {};
export type Channel_RecalibrateInputs = {};
export type Channel_CalibrateInputs = {};
export type Channel_Output_LevelInputs = {};
export type Channel_Assigned_TargetsInputs = {};
export type Channel_UnassignedInputs = {};
export type Target_DisplayInputs = {};
export type Target_RemoveInputs = {};
export type Target_Remove_NamedInputs = {
    target: NonNullable<unknown>;
};
export type Target_Show_Less_AssignedInputs = {};
export type Target_Show_All_AssignedInputs = {};
export type Target_Show_LessInputs = {};
export type Target_Show_AllInputs = {};
export type Target_Show_All_CountInputs = {
    count: NonNullable<unknown>;
};
export type Target_LoadingInputs = {};
export type Target_Process_PlaceholderInputs = {};
export type Target_Select_ProcessInputs = {};
export type Target_Device_PlaceholderInputs = {};
export type Target_Select_DeviceInputs = {};
export type Target_Display_PlaceholderInputs = {};
export type Target_Select_DisplayInputs = {};
export type Target_Browse_ExecutableInputs = {};
export type Target_Browse_ExeInputs = {};
export type Target_Kind_ProcessInputs = {};
export type Target_Kind_MasterInputs = {};
export type Target_Kind_SystemInputs = {};
export type Target_Kind_CurrentInputs = {};
export type Target_Kind_UnmappedInputs = {};
export type Target_Kind_Input_DeviceInputs = {};
export type Target_Kind_Output_DeviceInputs = {};
export type Target_Kind_MonitorInputs = {};
export type Target_Kind_MicrophoneInputs = {};
